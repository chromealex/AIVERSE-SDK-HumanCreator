<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · **Русский** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator, редактор цифровых людей VIVID из AIVERSE Studio, в виде устанавливаемого доверенного плагина Studio.
Плагин заменяет встроенные окна **Human Creator** и **Human Appearance** своими версиями. Рантайм VIVID, операции MCP
(`human_edit`) и нативная сессия редактирования остаются в движке; плагин обращается к ним только через фасад
Human Creator (`studio.human*`, версия API 1).

## Требования

- AIVERSE Studio `>=4.1.0 <5.0.0` (настольное приложение: редактирование идёт в нативной сессии Studio).
- Доверенный плагин: Studio ставит его из каталога AIVERSE-PACKAGES или из локальной папки в режиме Dev после предупреждения.
- Разрешения: `project.read`, `project.write`.

## Установка

Откройте **Plugins** в Studio, найдите *Human Creator*, нажмите **Install** и включите плагин. Чтобы вернуть
встроенные окна, отключите или удалите плагин.

## Сборка из исходников

Node.js 20+ и Python 3.10+.

```sh
npm install
npm run engine          # скачать закреплённые исходники движка с проверкой SHA-256
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

Задайте `AIVERSE_ROOT` (путь к checkout AIVERSE), чтобы брать исходники движка оттуда без скачивания
и запускать в `tests/package_check.py` проверку собственным менеджером плагинов Studio.

## Как это устроено

`engine.lock.json` закрепляет ревизию движка, исходники панелей Human Creator, которые использует бандл,
и файлы контракта, каждый со своим SHA-256. Исходники не копируются в этот репозиторий: сборка упаковывает их в бандл,
а React, UI-кит, нативный мост и общие компоненты (вьюпорт, выбор ассетов) плагин получает от Studio во время работы,
поэтому второй копии в нём нет. После изменений в движке обновите закрепление:
`AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`.

## Лицензия

MIT, см. [LICENSE](LICENSE).
