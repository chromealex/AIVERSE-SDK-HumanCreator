<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · **Português do Brasil** · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator, o editor de humanos digitais VIVID do AIVERSE Studio, como plugin confiável instalável no Studio.
Desde o Studio 4.1, as janelas **Character Creator** e **VIVID Appearance** vêm apenas neste plugin. O runtime do
VIVID, as operações MCP (`human_edit`) e a sessão de edição nativa continuam no motor; o plugin só os acessa pela
fachada do Human Creator (`studio.human*`, versão de API 1).

## Requisitos

- AIVERSE Studio `>=4.1.0 <5.1.0` (aplicativo desktop: a edição roda na sessão nativa do Studio).
- Plugin confiável: o Studio o instala do catálogo AIVERSE-PACKAGES ou de uma pasta local no modo Dev após um aviso.
- Permissões: `project.read`, `project.write`.

## Instalação

Abra **Plugins** no Studio, procure *Human Creator*, clique em **Install** e ative-o. O espaço de trabalho
**Character** passa a mostrar as janelas; antes da instalação, as abas avisam que o plugin não está instalado.

## Compilar a partir do código-fonte

Node.js 20+ e Python 3.10+.

```sh
npm install
npm run engine          # baixa as fontes fixadas do motor e confere SHA-256
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

Defina `AIVERSE_ROOT` com um checkout do AIVERSE para ler dele as fontes do motor sem baixá-las
e rodar em `tests/package_check.py` a verificação do próprio gerenciador de plugins do Studio.

## Como funciona

As janelas ficam em `src/web`, com a mesma estrutura de `apps/studio-web/src` do Studio. `engine.lock.json` fixa uma
revisão do motor, com SHA-256 por arquivo, para os três módulos auxiliares do Studio incluídos no bundle e para os
arquivos de contrato verificados pelos testes (API de plugins, métodos tipados `studio.human*`, fachada nativa). React,
o kit de UI, a ponte nativa e os componentes compartilhados (viewport, seletor de assets) vêm do Studio em tempo de
execução, então o plugin não carrega uma segunda cópia deles. Após mudanças no motor, fixe de novo com
`AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`. As verificações nativas com capturas para macOS ficam em `tests/native`.

## Licença

MIT, veja [LICENSE](LICENSE).
