<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español** · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator, el editor de humanos digitales VIVID de AIVERSE Studio, como plugin de confianza instalable en Studio.
Desde Studio 4.1, las ventanas **Character Creator** y **VIVID Appearance** solo vienen en este plugin. El runtime
de VIVID, las operaciones MCP (`human_edit`) y la sesión de edición nativa siguen en el motor; el plugin solo accede
a ellos a través de la fachada de Human Creator (`studio.human*`, versión de API 1).

## Requisitos

- AIVERSE Studio `>=4.1.0 <5.1.0` (aplicación de escritorio: la edición se ejecuta en la sesión nativa de Studio).
- Plugin de confianza: Studio lo instala desde el catálogo AIVERSE-PACKAGES o desde una carpeta local en modo Dev tras una advertencia.
- Permisos: `project.read`, `project.write`.

## Instalación

Abre **Plugins** en Studio, busca *Human Creator*, pulsa **Install** y actívalo. El espacio de trabajo
**Character** mostrará entonces sus ventanas; antes de instalarlo, sus pestañas indican que el plugin no está instalado.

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

Las ventanas están en `src/web`, con la misma estructura que `apps/studio-web/src` de Studio. `engine.lock.json` fija
una revisión del motor, con SHA-256 por archivo, para los tres módulos auxiliares de Studio que incluye el bundle y para
los archivos de contrato que comprueban las pruebas (API de plugins, métodos tipados `studio.human*`, fachada nativa).
React, el kit de UI, el puente nativo y los componentes compartidos (viewport, selector de assets) los aporta Studio en
tiempo de ejecución, así que el plugin no lleva una segunda copia. Tras cambios en el motor, vuelve a fijar con
`AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`. Las comprobaciones nativas con capturas para macOS están en `tests/native`.

## Licencia

MIT, consulta [LICENSE](LICENSE).
