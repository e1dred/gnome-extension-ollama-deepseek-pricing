# Ollama DeepSeek Pricing

[Español](README.es.md) | **English**

[![License: GPL-2.0-or-later](https://img.shields.io/badge/license-GPL--2.0--or--later-blue)](LICENSE)

GNOME Shell extension that shows whether **Ollama Cloud's DeepSeek pricing** is currently **off-peak** or **peak**, with a countdown to the next change, a 24-hour timeline and the official prices per million tokens.

It is a separate extension because Ollama Cloud's peak hours for DeepSeek models are not the same as DeepSeek's own API: Ollama charges peak rates 12:00–18:00 UTC on weekdays, while DeepSeek's API is at peak 01:00–04:00 and 06:00–10:00 UTC on weekdays. If you call DeepSeek directly, use the original [DeepSeek Pricing](https://github.com/Alarez777/gnome-extension-deepseek-pricing) extension instead (or run both side by side).

- Custom whale in the panel: blue (`#3584E4`) when off-peak, orange (`#E66100`) when peak.
- Thin underline that fills as the current period progresses; when the status or countdown is shown, it stretches under the text.
- Click to see status, countdown, 24-hour timeline, current/alternate prices and upcoming periods with their range (the current one is highlighted).
- Hovering over the timeline shows a position line and a tooltip with the period and its state (`Peak · 12:00–18:00`).
- Native preferences (Adw) for language, decimal separator, model, panel mode, time format, terminology and progress bar.
- Spanish or English UI. By default it follows the system language and falls back to English if unsupported; changes apply instantly, without restarting GNOME Shell.
- Configurable decimal separator: by default it follows the system region (Mexico → `0.006`, Spain → `0,006`) and can be forced to a dot or a comma.
- 12- or 24-hour clock: follows the GNOME clock by default, with an option to force either.
- Configurable terminology: **Cheap/Expensive** (simple, default) or **Off-peak/Peak** (official).
- Installs **side by side** with the DeepSeek extension: its UUID, settings schema and CSS class prefix (`ollama-ds-`) are all different, so both can run at once.
- No automatic network requests, no telemetry and no API keys: everything is computed locally. The only external link is the pricing page, which opens the browser when clicked.

![Extension icon](icons/whale-cheap.svg)

## Screenshots

| Popup | Preferences |
|---|---|
| ![Popup (off-peak, blue)](screenshots/popup.png) | ![Preferences](screenshots/preferences.png) |

## Schedule and prices

Ollama Cloud's DeepSeek pricing:

- **Peak:** 12:00–18:00 **UTC**, Monday to Friday.
- **Off-peak:** everything else, including all weekend.
- There is **no holiday rule**.
- Off-peak costs **50%** of peak.

The UI uses **cheap** and **expensive** by default so it is easy to read at a glance; Preferences → *Terminology* switches to **off-peak** and **peak**.

| USD / 1M tokens | v4.1-flash off-peak | v4.1-flash peak | v4-pro off-peak | v4-pro peak |
|---|---|---|---|---|
| Input (cache hit) | 0.003 | 0.006 | 0.022 | 0.044 |
| Input (cache miss) | 0.15 | 0.30 | 0.66 | 1.32 |
| Output | 0.60 | 1.20 | 1.98 | 3.96 |

Models: `deepseek-v4.1-flash` and `deepseek-v4-pro`.

Source: <https://ollama.com/pricing>. Verified on 2026-11-20.

The working day is decided in **UTC**, not in your local time. For example, in `America/Mexico_City` (UTC−6) the peak block falls on Monday to Friday, 06:00–12:00 local time. The popup timeline makes that clear visually, and the timeline tooltip shows the real end of a period even if it falls outside the next 24 hours.

## Language and numbers

The interface is available in Spanish and English. In Preferences → *Language and region*:

- **Language:** *Automatic* follows the system language; if it is neither Spanish nor English, English is used. You can also force *English* or *Español*. Changes apply to the panel, popup and preferences instantly.
- **Decimal separator:** *Automatic* follows the system region (Mexico → `0.006`, Spain → `0,006`); if the system is neither Spanish nor English, a dot is used. You can also force a dot or a comma.

## Requirements

- GNOME Shell 48–51 (tested on 48.7, 49.10, 50.6 and 51.1).
- To build: Node.js 20+, npm, `glib-compile-schemas` and `zip`.
- To test: `gjs`, `gnome-shell-test-tool`, `dbus-run-session` and `python3`; optionally a nested shell (`--nested` on 48, `--devkit --wayland` on 49+).

## Install

### From a release (recommended)

Download `ollama-deepseek-pricing.zip` from the [latest release](https://github.com/e1dred/gnome-extension-ollama-deepseek-pricing/releases/latest), then:

```sh
gnome-extensions install --force ollama-deepseek-pricing.zip
gnome-extensions enable ollama-deepseek-pricing@e1dred
```

The Extension Manager app can install the same zip with "Install from file". To uninstall: `gnome-extensions uninstall ollama-deepseek-pricing@e1dred`.

### From source

```sh
npm install
make pack          # creates ollama-deepseek-pricing.zip
make install       # copies to ~/.local/share/gnome-shell/extensions/
```

Then:

```sh
gnome-extensions enable ollama-deepseek-pricing@e1dred
```

On Wayland you must log out and back in **every time you install or update**: GNOME Shell does not reload extension code while running. On X11 you can restart the shell with `Alt+F2` → `r`.

To check that the installed copy matches `dist/`:

```sh
make verify-install
```

To uninstall:

```sh
make uninstall
```

## Development

```sh
npm run typecheck  # strict tsc over src + tests
npm test           # node:test over the pure pricing logic
make build         # compiles TS + copies assets + compiles the schema
make test-shell    # headless smoke test with the installed GNOME Shell

# Nested shell to test without affecting your session:
make install
# GNOME 48:
dbus-run-session -- gnome-shell --nested --wayland
# GNOME 49+:
dbus-run-session -- gnome-shell --devkit --wayland
# in a terminal inside that session:
gnome-extensions enable ollama-deepseek-pricing@e1dred
```

`make test-shell` packs the extension and runs `tests/shell/extension.js` in a
throwaway XDG home and GSettings keyfile. It checks that the extension loads,
that the panel button exists, that the menu opens and closes, and that
`disable()`/`enable()` clean up and restore the button.

Logs:

```sh
journalctl -f -o cat /usr/bin/gnome-shell
```

The pricing and segment logic lives in `src/pricing/` and **does not import GJS**, so tests run on Node. The UI (`indicator.ts`, `menu.ts`, `timeline.ts`) is GJS/St and is covered by the headless shell smoke test.

## Data and maintenance

- **Prices:** `src/pricing/prices.ts` (integers in micro-USD per 1M tokens) and `PRICES_AS_OF`. Update them when Ollama changes its rates; publish a new version.
- **Schedule:** `src/pricing/schedule.ts` holds the peak window (12:00–18:00 UTC, Monday to Friday). There is no holiday calendar.
- The popup shows the price date so its age is visible.

## Structure

```
src/
  extension.ts        # Extension: enable/disable
  indicator.ts        # panel, icon, progress, timers, settings
  menu.ts             # popup: status, timeline, prices, links
  timeline.ts         # Cairo drawing of the next 24 h
  prefs.ts            # Adw window
  colors.ts           # palette shared with CSS and the SVGs
  i18n/
    messages.ts       # English/Spanish catalogs (typed)
    locale.ts         # language and decimal separator detection (pure)
    index.ts          # translator for the Shell and preferences
  pricing/
    schedule.ts       # tier, next change, segments (pure)
    prices.ts         # official rates (pure)
    clock.ts          # 12 h / 24 h and time formatting (pure)
    terms.ts          # cheap/expensive or off-peak/peak terminology (pure)
    format.ts         # local/UTC times and durations (GLib)
tests/                # unit tests for the pure logic
  shell/extension.js  # headless GNOME Shell smoke test
scripts/
  test-shell.sh       # runs the smoke test in an isolated XDG home
icons/                # original whale, blue and orange
schemas/              # GSettings
```

## Project rules

- The panel shows the state with the icon and color; the panel text is optional ("Icon and status" or "Icon and countdown" preference).
- The UI does not reimplement the pricing rules: `getStatus()` returns the 24-hour segments and the next change; the popup only paints them.
- `disable()` removes timers, signals and actors. No GObject is created when importing modules.
- The project does not use the network.

## Known limitations

- Tested on GNOME Shell 48.7, 49.10, 50.6 and 51.1. GNOME 52 is not advertised until it has been tested.
- GNOME 49 removed nested mode `--nested` (use `--devkit --wayland`) and GNOME 50 removed X11, so the `Alt+F2` → `r` restart instructions only apply to 48.
- GNOME Shell 51 removed the deprecated `St.BoxLayout.vertical` property; this version uses `orientation: Clutter.Orientation.VERTICAL`, which also works on 48.
- GNOME 48 does not expose tooltips on `St`; the information is in the popup and in the optional text mode.
- It shows official per-token rates, not your spending or actual balance.
- The name and description GNOME shows in the extension list come from `metadata.json` and do not change with the language preference.
- Prices are in USD; there is no currency conversion.
- The progress bar advances within the current period; on a weekend it moves slowly by design.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).

Based on [gnome-extension-deepseek-pricing](https://github.com/Alarez777/gnome-extension-deepseek-pricing) by Alarez777 (GPL-2.0-or-later), adapted for Ollama Cloud.

This project is not affiliated with or endorsed by Ollama or DeepSeek. "Ollama" and "DeepSeek" are used only to describe the service and models whose prices are shown.
