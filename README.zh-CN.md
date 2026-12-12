<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · [Русский](README.ru.md) · **简体中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator 是 AIVERSE Studio 的 VIVID 数字人编辑器，本仓库将其作为可安装的受信任 Studio 插件提供。
插件用自己的版本替换内置的 **Human Creator** 和 **Human Appearance** 窗口。VIVID 运行时、MCP 操作（`human_edit`）
和原生编辑会话仍留在引擎中；插件只通过 Human Creator 门面（`studio.human*`，API 版本 1）访问它们。

## 要求

- AIVERSE Studio `>=4.1.0 <5.0.0`（桌面应用：编辑在原生 Studio 会话中进行）。
- 受信任插件：Studio 从 AIVERSE-PACKAGES 目录安装，或在 Dev 模式下经警告后从本地文件夹安装。
- 权限：`project.read`、`project.write`。

## 安装

在 Studio 中打开 **Plugins**，搜索 *Human Creator*，点击 **Install** 并启用。禁用或移除插件即可恢复内置窗口。

## 从源码构建

需要 Node.js 20+ 和 Python 3.10+。

```sh
npm install
npm run engine          # 下载锁定的引擎源码并校验 SHA-256
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

将 `AIVERSE_ROOT` 设为 AIVERSE 检出目录，即可直接读取其中的引擎源码而无需下载，
并在 `tests/package_check.py` 中运行 Studio 自带的插件管理器检查。

## 工作原理

`engine.lock.json` 锁定引擎修订版、打包所用的 Human Creator 面板源码以及契约文件，每个文件都带有 SHA-256。
源码不会复制到本仓库：构建时将其打包，而 React、UI 组件库、原生桥接和共享组件（视口、资源选择器）在运行时由 Studio 提供，
因此插件中没有它们的第二份副本。引擎变更后，用 `AIVERSE_ROOT=<checkout> python3 tools/engine.py lock` 重新锁定。

## 许可证

MIT，见 [LICENSE](LICENSE)。
