<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português do Brasil](README.pt-BR.md) · **Deutsch** · [Français](README.fr.md)

Human Creator, der VIVID-Editor für digitale Menschen in AIVERSE Studio, als installierbares vertrauenswürdiges Studio-Plugin.
Seit Studio 4.1 gibt es die Fenster **Character Creator** und **VIVID Appearance** nur in diesem Plugin. Die
VIVID-Laufzeit, die MCP-Operationen (`human_edit`) und die native Bearbeitungssitzung bleiben in der Engine; das Plugin
erreicht sie nur über die Human-Creator-Fassade (`studio.human*`, API-Version 1).

## Voraussetzungen

- AIVERSE Studio `>=4.1.0 <5.1.0` (Desktop-App: Bearbeitung läuft in der nativen Studio-Sitzung).
- Vertrauenswürdiges Plugin: Studio installiert es aus dem AIVERSE-PACKAGES-Katalog oder im Dev-Modus nach einer Warnung aus einem lokalen Ordner.
- Berechtigungen: `project.read`, `project.write`.

## Installation

Öffnen Sie in Studio **Plugins**, suchen Sie *Human Creator*, klicken Sie auf **Install** und aktivieren Sie es.
Danach zeigt der Arbeitsbereich **Character** seine Fenster; vorher melden deren Tabs, dass das Plugin nicht installiert ist.

## Aus dem Quellcode bauen

Node.js 20+ und Python 3.10+.

```sh
npm install
npm run engine          # lädt die festgelegten Engine-Quellen und prüft SHA-256
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

Setzen Sie `AIVERSE_ROOT` auf einen AIVERSE-Checkout, um die Engine-Quellen von dort ohne Download zu lesen
und in `tests/package_check.py` die Prüfung durch Studios eigenen Plugin-Manager auszuführen.

## Funktionsweise

Die Fenster liegen in `src/web`, aufgebaut wie `apps/studio-web/src` in Studio. `engine.lock.json` legt eine
Engine-Revision mit SHA-256 je Datei fest: für die drei Studio-Hilfsmodule im Bundle und für die Vertragsdateien, die die
Tests prüfen (Plugin-API, typisierte `studio.human*`-Methoden, native Fassade). React, das UI-Kit, die native Bridge und
die gemeinsamen Komponenten (Viewport, Asset-Auswahl) kommen zur Laufzeit von Studio, sodass das Plugin keine zweite
Kopie davon enthält. Nach Engine-Änderungen neu festlegen mit `AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`.
Native Aufnahmeprüfungen für macOS liegen in `tests/native`.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
