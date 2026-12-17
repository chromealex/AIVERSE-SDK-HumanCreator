<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · **Français**

Human Creator, l'éditeur d'humains numériques VIVID d'AIVERSE Studio, sous forme de plugin de confiance installable dans Studio.
Depuis Studio 4.1, les fenêtres **Character Creator** et **VIVID Appearance** ne sont fournies que par ce plugin. Le runtime
VIVID, les opérations MCP (`human_edit`) et la session d'édition native restent dans le moteur ; le plugin n'y accède
que par la façade Human Creator (`studio.human*`, version d'API 1).

## Prérequis

- AIVERSE Studio `>=4.1.0 <5.1.0` (application de bureau : l'édition s'exécute dans la session native de Studio).
- Plugin de confiance : Studio l'installe depuis le catalogue AIVERSE-PACKAGES, ou depuis un dossier local en mode Dev après un avertissement.
- Permissions : `project.read`, `project.write`.

## Installation

Ouvrez **Plugins** dans Studio, cherchez *Human Creator*, cliquez sur **Install** et activez-le. L'espace de
travail **Character** affiche alors ses fenêtres ; avant l'installation, leurs onglets indiquent que le plugin n'est pas installé.

## Compiler depuis les sources

Node.js 20+ et Python 3.10+.

```sh
npm install
npm run engine          # télécharge les sources figées du moteur et vérifie SHA-256
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

Définissez `AIVERSE_ROOT` sur un checkout d'AIVERSE pour y lire les sources du moteur sans les télécharger
et lancer dans `tests/package_check.py` la vérification du gestionnaire de plugins de Studio lui-même.

## Fonctionnement

Les fenêtres se trouvent dans `src/web`, organisées comme `apps/studio-web/src` dans Studio. `engine.lock.json` fige
une révision du moteur, avec le SHA-256 de chaque fichier, pour les trois modules d'aide de Studio inclus dans le bundle
et pour les fichiers de contrat vérifiés par les tests (API des plugins, méthodes typées `studio.human*`, façade native).
React, le kit d'interface, le pont natif et les composants partagés (viewport, sélecteur d'assets) sont fournis par Studio
à l'exécution ; le plugin n'en embarque donc pas de seconde copie. Après une modification du moteur, figez à nouveau avec
`AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`. Les vérifications natives par capture pour macOS sont dans `tests/native`.

## Licence

MIT, voir [LICENSE](LICENSE).
