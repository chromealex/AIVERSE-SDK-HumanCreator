<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

**English** · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator, the VIVID digital human editor of AIVERSE Studio, as an installable trusted Studio plugin.
Since Studio 4.1 the **Character Creator** and **VIVID Appearance** windows ship only in this plugin. The VIVID
runtime, the MCP operations (`human_edit`) and the native editing session stay in the engine; the plugin reaches
them only through the Human Creator facade (`studio.human*`, API version 1).

## Requirements

- AIVERSE Studio `>=4.1.0 <5.1.0` (desktop app: editing runs in the native Studio session).
- Trusted plugin: Studio installs it from the AIVERSE-PACKAGES catalog, or from a local folder in Dev mode after a warning.
- Permissions: `project.read`, `project.write`.

## Install

Open **Plugins** in Studio, search for *Human Creator*, press **Install** and enable it. The **Character**
workspace then shows its windows; before that, their tabs say the plugin is not installed.

## Build from source

Node.js 20+ and Python 3.10+.

```sh
npm install
npm run engine          # fetch the pinned engine sources, checking SHA-256
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

Set `AIVERSE_ROOT` to an AIVERSE checkout to read the engine sources from it instead of downloading them,
and to run Studio's own plugin manager check in `tests/package_check.py`.

## How it works

The windows live in `src/web`, laid out like Studio's `apps/studio-web/src`. `engine.lock.json` pins one engine
revision, with SHA-256 per file, for the three Studio helpers the bundle includes and for the contract files the tests
check (plugin API, typed `studio.human*` methods, native facade). React, the UI kit, the native bridge and the shared
components (viewport, asset picker) come from Studio at run time, so the plugin carries no second copy of them. After
engine changes, re-pin with `AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`. Native capture checks for macOS
are in `tests/native`.

## License

MIT, see [LICENSE](LICENSE).
