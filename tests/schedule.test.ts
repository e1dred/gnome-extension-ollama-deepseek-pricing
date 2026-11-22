// SPDX-License-Identifier: GPL-2.0-or-later

import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DAY_MS,
  buildSegments,
  getStatus,
  nextChangeAt,
  nextChanges,
  previousChangeAt,
  pricePeriodAt,
  segmentAtTime,
  tierAt,
  upcomingPeriods,
} from '../src/pricing/schedule.js';

const at = (iso: string): number => Date.parse(iso);

test('peak window uses inclusive start and exclusive end', () => {
  // Monday 2026-11-23.
  assert.deepEqual(tierAt(at('2026-11-23T11:59:00Z')), {
    tier: 'offpeak',
    reason: 'off-hours',
  });
  assert.deepEqual(tierAt(at('2026-11-23T12:00:00Z')), {
    tier: 'peak',
    reason: 'peak-hours',
  });
  assert.deepEqual(tierAt(at('2026-11-23T17:59:59Z')), {
    tier: 'peak',
    reason: 'peak-hours',
  });
  // Friday 2026-11-27: 18:00 is already off-peak.
  assert.deepEqual(tierAt(at('2026-11-27T17:59:00Z')), {
    tier: 'peak',
    reason: 'peak-hours',
  });
  assert.deepEqual(tierAt(at('2026-11-27T18:00:00Z')), {
    tier: 'offpeak',
    reason: 'off-hours',
  });
});

test('weekends are off-peak in full', () => {
  // Saturday 2026-11-28.
  assert.deepEqual(tierAt(at('2026-11-28T12:00:00Z')), {
    tier: 'offpeak',
    reason: 'weekend',
  });
  for (const iso of [
    '2026-11-28T02:00:00Z',
    '2026-11-28T17:00:00Z',
    '2026-11-29T13:00:00Z',
  ]) {
    assert.deepEqual(tierAt(at(iso)), {
      tier: 'offpeak',
      reason: 'weekend',
    });
  }
});

test('the weekly rule is the only rule', () => {
  // 2026-10-01 is an ordinary Thursday under this schedule.
  assert.deepEqual(tierAt(at('2026-10-01T13:00:00Z')), {
    tier: 'peak',
    reason: 'peak-hours',
  });
});

test('next change skips the weekend', () => {
  // Friday 18:00 is off-peak until Monday 12:00.
  assert.equal(
    nextChangeAt(at('2026-11-27T17:59:00Z')),
    at('2026-11-27T18:00:00Z'),
  );
  assert.equal(
    nextChangeAt(at('2026-11-27T18:00:00Z')),
    at('2026-11-30T12:00:00Z'),
  );
  // Saturday is off-peak until Monday noon.
  assert.equal(
    nextChangeAt(at('2026-11-28T12:00:00Z')),
    at('2026-11-30T12:00:00Z'),
  );
});

test('next changes list the following transitions with their tiers', () => {
  assert.deepEqual(nextChanges(at('2026-11-26T20:31:00Z'), 4), [
    { atMs: at('2026-11-27T12:00:00Z'), tier: 'peak' },
    { atMs: at('2026-11-27T18:00:00Z'), tier: 'offpeak' },
    { atMs: at('2026-11-30T12:00:00Z'), tier: 'peak' },
    { atMs: at('2026-11-30T18:00:00Z'), tier: 'offpeak' },
  ]);

  assert.deepEqual(nextChanges(at('2026-11-26T20:31:00Z'), 0), []);
});

test('upcoming periods include the current range and its end', () => {
  // Friday evening: the current off-peak period runs until Monday noon.
  const now = at('2026-11-27T20:31:00Z');

  assert.deepEqual(upcomingPeriods(now, 2), [
    {
      startMs: at('2026-11-27T18:00:00Z'),
      endMs: at('2026-11-30T12:00:00Z'),
      tier: 'offpeak',
      current: true,
    },
    {
      startMs: at('2026-11-30T12:00:00Z'),
      endMs: at('2026-11-30T18:00:00Z'),
      tier: 'peak',
      current: false,
    },
    {
      startMs: at('2026-11-30T18:00:00Z'),
      endMs: at('2026-12-01T12:00:00Z'),
      tier: 'offpeak',
      current: false,
    },
  ]);

  assert.deepEqual(upcomingPeriods(now, 0), [
    {
      startMs: at('2026-11-27T18:00:00Z'),
      endMs: at('2026-11-30T12:00:00Z'),
      tier: 'offpeak',
      current: true,
    },
  ]);
});

test('previous change finds the start of the current tier', () => {
  assert.equal(
    previousChangeAt(at('2026-11-23T13:30:00Z')),
    at('2026-11-23T12:00:00Z'),
  );
  assert.equal(
    previousChangeAt(at('2026-11-23T18:00:00Z')),
    at('2026-11-23T18:00:00Z'),
  );
  assert.equal(
    previousChangeAt(at('2026-11-23T17:59:00Z')),
    at('2026-11-23T12:00:00Z'),
  );
  // Friday evening, the weekend and Monday morning are one long period.
  assert.equal(
    previousChangeAt(at('2026-11-29T10:00:00Z')),
    at('2026-11-27T18:00:00Z'),
  );
});

test('segments are contiguous and cover the horizon exactly', () => {
  const now = at('2026-11-26T20:31:00Z');
  const status = getStatus(now);
  const { segments } = status;

  assert.ok(segments.length >= 2);
  assert.equal(segments[0].startMs, now);
  assert.equal(segments[segments.length - 1].endMs, now + DAY_MS);

  for (let i = 1; i < segments.length; i++)
    assert.equal(segments[i].startMs, segments[i - 1].endMs);

  for (const segment of segments)
    assert.ok(segment.endMs > segment.startMs);

  assert.equal(status.nextChangeMs, segments[1].startMs);
  assert.equal(
    segments.filter(segment => segment.tier === 'peak').length,
    1,
  );
});

test('segments do not merge different tiers', () => {
  const segments = buildSegments(at('2026-11-23T10:00:00Z'), 12 * 3_600_000);
  assert.deepEqual(
    segments.map(segment => segment.tier),
    ['offpeak', 'peak', 'offpeak'],
  );
});

test('finds the timeline segment for a hovered instant', () => {
  const status = getStatus(at('2026-11-26T20:31:00Z'));
  const first = status.segments[0];
  const peak = status.segments.find(segment => segment.tier === 'peak');
  const last = status.segments[status.segments.length - 1];

  assert.ok(peak);
  assert.equal(segmentAtTime(status.segments, first.startMs)?.tier, first.tier);
  assert.equal(
    segmentAtTime(status.segments, peak.startMs)?.startMs,
    peak.startMs,
  );
  assert.equal(segmentAtTime(status.segments, peak.endMs)?.tier, 'offpeak');
  assert.equal(segmentAtTime(status.segments, last.endMs)?.tier, last.tier);
});

test('price periods report their real bounds beyond the timeline horizon', () => {
  // Friday 18:00 UTC starts the long off-peak stretch that ends on Monday.
  const now = at('2026-11-27T18:00:00Z');

  assert.deepEqual(pricePeriodAt(now), {
    startMs: at('2026-11-27T18:00:00Z'),
    endMs: at('2026-11-30T12:00:00Z'),
    tier: 'offpeak',
  });

  // The drawn segment is clipped to the 24-hour window...
  const status = getStatus(now);
  assert.equal(status.segments[status.segments.length - 1].endMs, now + DAY_MS);

  // ...but the period keeps its real end when queried mid-period.
  assert.deepEqual(pricePeriodAt(at('2026-11-28T18:00:00Z')), {
    startMs: at('2026-11-27T18:00:00Z'),
    endMs: at('2026-11-30T12:00:00Z'),
    tier: 'offpeak',
  });
});

test('the status carries only the pricing fields', () => {
  const status = getStatus(at('2027-01-05T13:00:00Z'));
  assert.deepEqual(Object.keys(status).sort(), [
    'current',
    'currentStartMs',
    'nextChangeMs',
    'nowMs',
    'segments',
  ]);
  assert.deepEqual(status.current, {
    tier: 'peak',
    reason: 'peak-hours',
  });
});
