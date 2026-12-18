# Ollama DeepSeek Pricing

**Español** | [English](README.md)

[![Licencia: GPL-2.0-or-later](https://img.shields.io/badge/licencia-GPL--2.0--or--later-blue)](LICENSE)

Extensión de GNOME Shell que muestra si los precios de los modelos DeepSeek de **Ollama Cloud** están ahora en **tarifa valle** o **pico**, con una cuenta atrás al siguiente cambio, un timeline de las próximas 24 horas y las tarifas oficiales por millón de tokens.

Es una extensión aparte porque el horario pico de Ollama Cloud para los modelos DeepSeek no es el mismo que el de la API de DeepSeek: Ollama cobra tarifa pico de 12:00 a 18:00 UTC entre semana, mientras que la API de DeepSeek está en pico de 01:00 a 04:00 y de 06:00 a 10:00 UTC entre semana. Si usas DeepSeek directamente, usa la extensión original [DeepSeek Pricing](https://github.com/Alarez777/gnome-extension-deepseek-pricing) (o las dos a la vez).

- Ballena propia en el panel: azul (`#3584E4`) cuando es valle, naranja (`#E66100`) cuando es pico.
- Subrayado fino que se llena a medida que avanza el tramo actual; si se muestra estado o cuenta atrás, se estira debajo del texto.
- Click para ver estado, cuenta atrás, timeline de 24 h, precios actuales/alternos y los próximos tramos con su rango (el actual marcado).
- Al pasar el cursor por el timeline aparece una línea de posición y un tooltip con el tramo horario y su estado (`Pico · 12:00–18:00`).
- Preferencias nativas (Adw) para idioma, separador decimal, modelo, modo del panel, formato de hora, terminología y barra de progreso.
- Interfaz en español o inglés. Por defecto sigue el idioma del sistema y cae a inglés si no es compatible; el cambio se aplica al instante, sin reiniciar GNOME Shell.
- Separador decimal configurable: por defecto sigue la región del sistema (México → `0.006`, España → `0,006`) y se puede forzar punto o coma.
- Horas en formato de 12 o 24 h: sigue el reloj de GNOME por defecto, con opción de forzarlo.
- Terminología configurable: **Barato/Caro** (simple, por defecto) o **Valle/Pico** (oficial).
- Se instala **junto a** la extensión de DeepSeek: su UUID, su schema de GSettings y el prefijo de clases CSS (`ollama-ds-`) son distintos, así que las dos pueden convivir.
- Sin peticiones de red automáticas, sin telemetría y sin claves API: todo se calcula localmente. El único enlace externo es el de precios, que abre el navegador cuando lo pulsas.

![Icono de la extensión](icons/whale-cheap.svg)

## Capturas

| Menú desplegado | Preferencias |
|---|---|
| ![Menú desplegado (valle, azul)](screenshots/popup.png) | ![Preferencias](screenshots/preferences.png) |

## Horario y precios

Precios de los modelos DeepSeek de Ollama Cloud:

- **Pico:** 12:00–18:00 **UTC**, de lunes a viernes.
- **Valle:** todo lo demás, incluido el fin de semana completo.
- **No hay regla de feriados.**
- El valle cuesta **50 %** del pico.

Por defecto la interfaz usa **barato** y **caro** para que se entienda de un vistazo; en Preferencias → *Terminología* se puede cambiar a **valle** y **pico**.

| USD / 1M tokens | v4.1-flash valle | v4.1-flash pico | v4-pro valle | v4-pro pico |
|---|---|---|---|---|
| Input (cache hit) | 0.003 | 0.006 | 0.022 | 0.044 |
| Input (cache miss) | 0.15 | 0.30 | 0.66 | 1.32 |
| Output | 0.60 | 1.20 | 1.98 | 3.96 |

Modelos: `deepseek-v4.1-flash` y `deepseek-v4-pro`.

Fuente: <https://ollama.com/pricing>. Verificado el 2026-11-20.

El día hábil se decide en **UTC**, no en tu hora local. Por ejemplo, en `America/Mexico_City` (UTC−6) el tramo pico cae de lunes a viernes, 06:00–12:00 local. El timeline del menú lo resuelve visualmente, y el tooltip muestra el final real de un tramo aunque quede fuera de las próximas 24 horas.

## Idioma y números

La interfaz está en español e inglés. En Preferencias → *Idioma y región*:

- **Idioma:** *Automático* sigue el idioma del sistema; si no es español ni inglés, se usa inglés. También se puede forzar *English* o *Español*. El cambio se aplica al panel, al menú y a las preferencias al instante.
- **Separador decimal:** *Automático* sigue la región del sistema (México → `0.006`, España → `0,006`); si el sistema no es español ni inglés, usa punto. También se puede forzar punto o coma.

## Requisitos

- GNOME Shell 48–51 (probado en 48.7, 49.10, 50.6 y 51.1).
- Para compilar: Node.js 20+, npm, `glib-compile-schemas` y `zip`.
- Para probar: `gjs`, `gnome-shell-test-tool`, `dbus-run-session` y `python3`; opcionalmente un shell anidado (`--nested` en 48, `--devkit --wayland` en 49+).

## Instalar

### Desde una versión publicada (recomendado)

Descarga `ollama-deepseek-pricing.zip` de la [última versión](https://github.com/e1dred/gnome-extension-ollama-deepseek-pricing/releases/latest) y ejecuta:

```sh
gnome-extensions install --force ollama-deepseek-pricing.zip
gnome-extensions enable ollama-deepseek-pricing@e1dred
```

La aplicación Extension Manager instala el mismo zip con «Instalar desde archivo». Para desinstalar: `gnome-extensions uninstall ollama-deepseek-pricing@e1dred`.

### Desde el código fuente

```sh
npm install
make pack          # crea ollama-deepseek-pricing.zip
make install       # copia a ~/.local/share/gnome-shell/extensions/
```

Luego:

```sh
gnome-extensions enable ollama-deepseek-pricing@e1dred
```

En Wayland hay que cerrar sesión y volver a entrar **cada vez que instales o actualices**: GNOME Shell no recarga el código de una extensión en ejecución. En X11 puedes reiniciar el Shell con `Alt+F2` → `r`.

Para comprobar que la copia instalada coincide con `dist/`:

```sh
make verify-install
```

Para desinstalar:

```sh
make uninstall
```

## Desarrollo

```sh
npm run typecheck  # tsc estricto sobre src + tests
npm test           # node:test sobre la lógica pura de pricing/
make build         # compila TS + copia assets + compila el schema
make test-shell    # test de humo headless con el GNOME Shell instalado

# Shell anidado para probar sin afectar la sesión:
make install
# GNOME 48:
dbus-run-session -- gnome-shell --nested --wayland
# GNOME 49+:
dbus-run-session -- gnome-shell --devkit --wayland
# en una terminal dentro de esa sesión:
gnome-extensions enable ollama-deepseek-pricing@e1dred
```

`make test-shell` empaqueta la extensión y ejecuta `tests/shell/extension.js`
en un `XDG` temporal y un keyfile de GSettings desechables. Comprueba que la
extensión carga, que existe el botón del panel, que el menú abre y cierra, y
que `disable()`/`enable()` retiran y restauran el botón.

Logs:

```sh
journalctl -f -o cat /usr/bin/gnome-shell
```

La lógica de precios y segmentos vive en `src/pricing/` y **no importa GJS**, así que los tests corren en Node. La UI (`indicator.ts`, `menu.ts`, `timeline.ts`) es GJS/St y está cubierta por el test de humo headless del Shell.

## Datos y mantenimiento

- **Precios:** `src/pricing/prices.ts` (enteros en micro-USD por 1M tokens) y `PRICES_AS_OF`. Actualízalos cuando Ollama cambie tarifas; publica una nueva versión.
- **Horario:** `src/pricing/schedule.ts` contiene la ventana pico (12:00–18:00 UTC, de lunes a viernes). No hay calendario de feriados.
- El menú muestra la fecha de los precios para que se vea su antigüedad.

## Estructura

```
src/
  extension.ts        # Extension: enable/disable
  indicator.ts        # panel, icono, progreso, timers, settings
  menu.ts             # popup: estado, timeline, precios, enlaces
  timeline.ts         # dibujo Cairo de las próximas 24 h
  prefs.ts            # ventana Adw
  colors.ts           # paleta compartida con el CSS y los SVG
  i18n/
    messages.ts       # catálogos inglés/español (tipados)
    locale.ts         # detección de idioma y separador decimal (puro)
    index.ts          # traductor para el Shell y las preferencias
  pricing/
    schedule.ts       # tier, siguiente cambio, segmentos (puro)
    prices.ts         # tarifas oficiales (puro)
    clock.ts          # 12 h / 24 h y formato de hora (puro)
    terms.ts          # terminología barato/caro o valle/pico (puro)
    format.ts         # horas locales/UTC y duraciones (GLib)
tests/                # tests unitarios de la lógica pura
  shell/extension.js  # test de humo headless de GNOME Shell
scripts/
  test-shell.sh       # ejecuta el test de humo con un XDG aislado
icons/                # ballena original, azul y naranja
schemas/              # GSettings
```

## Reglas del proyecto

- El panel indica el estado con el icono y el color; el texto del panel es opcional (preferencia "Icono y estado" o "Icono y cuenta atrás").
- La UI no reimplementa las reglas de precio: `getStatus()` devuelve los segmentos de 24 h y el próximo cambio; el menú solo pinta.
- `disable()` elimina timers, señales y actores. No se crean objetos GObject al importar los módulos.
- El proyecto no usa red.

## Limitaciones conocidas

- Probado en GNOME Shell 48.7, 49.10, 50.6 y 51.1. GNOME 52 no se anuncia hasta que se haya probado.
- GNOME 49 eliminó el modo anidado `--nested` (se usa `--devkit --wayland`) y GNOME 50 eliminó X11, así que las instrucciones de reinicio con `Alt+F2` → `r` solo aplican a 48.
- GNOME Shell 51 eliminó la propiedad obsoleta `St.BoxLayout.vertical`; esta versión usa `orientation: Clutter.Orientation.VERTICAL`, que también funciona en 48.
- GNOME 48 no expone tooltips en `St`; la información está en el popup y en el modo de texto opcional.
- Se muestran tarifas oficiales por token, no tu gasto ni tu saldo real.
- El nombre y la descripción que GNOME muestra en la lista de extensiones vienen de `metadata.json` y no cambian con la preferencia de idioma.
- Los precios están en USD; no hay conversión de moneda.
- La barra de progreso avanza dentro del tramo actual; en un fin de semana el avance es lento por diseño.

## Licencia

GPL-2.0-or-later. Ver [LICENSE](LICENSE).

Basada en [gnome-extension-deepseek-pricing](https://github.com/Alarez777/gnome-extension-deepseek-pricing) de Alarez777 (GPL-2.0-or-later), adaptada para Ollama Cloud.

Este proyecto no está afiliado a Ollama ni a DeepSeek, ni cuenta con su respaldo. "Ollama" y "DeepSeek" se usan solo para describir el servicio y los modelos cuyos precios se muestran.
