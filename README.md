<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

**English** · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator, the VIVID digital human editor of AIVERSE Studio, as an installable trusted Studio plugin.
It replaces the built-in **Human Creator** and **Human Appearance** windows with the plugin's versions. The VIVID
runtime, the MCP operations (`human_edit`) and the native editing session stay in the engine; the plugin reaches
them only through the Human Creator facade (`studio.human*`, API version 1).

## Requirements

- AIVERSE Studio `>=4.1.0 <5.0.0` (desktop app: editing runs in the native Studio session).
- Trusted plugin: Studio installs it from the AIVERSE-PACKAGES catalog, or from a local folder in Dev mode after a warning.
- Permissions: `project.read`, `project.write`.

## Install

Open **Plugins** in Studio, search for *Human Creator*, press **Install** and enable it. Disable or remove
the plugin to get the built-in windows back.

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

`engine.lock.json` pins an engine revision, the Human Creator panel sources the bundle uses and the
contract files, each with its SHA-256. The sources are not copied into this repository: the build bundles them, while
React, the UI kit, the native bridge and the shared components (viewport, asset picker) come from Studio at run time,
so the plugin carries no second copy of them. After engine changes, re-pin with
`AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`.

## License

MIT, see [LICENSE](LICENSE).
