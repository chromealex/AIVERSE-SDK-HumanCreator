<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español** · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator, el editor de humanos digitales VIVID de AIVERSE Studio, como plugin de confianza instalable en Studio.
Sustituye las ventanas integradas **Human Creator** y **Human Appearance** por las versiones del plugin. El runtime
de VIVID, las operaciones MCP (`human_edit`) y la sesión de edición nativa siguen en el motor; el plugin solo accede
a ellos a través de la fachada de Human Creator (`studio.human*`, versión de API 1).

## Requisitos

- AIVERSE Studio `>=4.1.0 <5.0.0` (aplicación de escritorio: la edición se ejecuta en la sesión nativa de Studio).
- Plugin de confianza: Studio lo instala desde el catálogo AIVERSE-PACKAGES o desde una carpeta local en modo Dev tras una advertencia.
- Permisos: `project.read`, `project.write`.

## Instalación

Abre **Plugins** en Studio, busca *Human Creator*, pulsa **Install** y actívalo. Desactiva o elimina
el plugin para recuperar las ventanas integradas.

## Compilar desde el código fuente

Node.js 20+ y Python 3.10+.

```sh
npm install
npm run engine          # descarga las fuentes fijadas del motor y comprueba SHA-256
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

Define `AIVERSE_ROOT` con un checkout de AIVERSE para leer de él las fuentes del motor sin descargarlas
y ejecutar en `tests/package_check.py` la comprobación del propio gestor de plugins de Studio.

## Cómo funciona

`engine.lock.json` fija una revisión del motor, las fuentes de los paneles de Human Creator que usa el bundle
y los archivos de contrato, cada uno con su SHA-256. Las fuentes no se copian a este repositorio: la compilación las
empaqueta, mientras que React, el kit de UI, el puente nativo y los componentes compartidos (viewport, selector de assets)
los aporta Studio en tiempo de ejecución, así que el plugin no lleva una segunda copia. Tras cambios en el motor,
vuelve a fijar con `AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`.

## Licencia

MIT, consulta [LICENSE](LICENSE).
