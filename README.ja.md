<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md) · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator は AIVERSE Studio の VIVID デジタルヒューマンエディターです。このリポジトリはそれをインストール可能な
信頼済み Studio プラグインとして提供します。Studio 4.1 以降、**Character Creator** と **VIVID Appearance** ウィンドウは
このプラグインにのみ含まれます。VIVID ランタイム、MCP 操作（`human_edit`）、ネイティブ編集セッションはエンジンに残り、
プラグインは Human Creator ファサード（`studio.human*`、API バージョン 1）経由でのみそれらにアクセスします。

## 要件

- AIVERSE Studio `>=4.1.0 <5.0.0`（デスクトップアプリ：編集はネイティブ Studio セッションで実行されます）。
- 信頼済みプラグイン：Studio は AIVERSE-PACKAGES カタログから、または Dev モードで警告の後にローカルフォルダーからインストールします。
- 権限：`project.read`、`project.write`。

## インストール

Studio で **Plugins** を開き、*Human Creator* を検索して **Install** を押し、有効にします。
その後 **Character** ワークスペースにウィンドウが表示されます。インストール前は、タブにプラグイン未インストールと表示されます。

## ソースからビルド

Node.js 20+ と Python 3.10+ が必要です。

```sh
npm install
npm run engine          # 固定されたエンジンソースを取得し SHA-256 を検証
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

`AIVERSE_ROOT` に AIVERSE のチェックアウトを指定すると、ダウンロードせずにそこからエンジンソースを読み込み、
`tests/package_check.py` で Studio 自身のプラグインマネージャーによる検査も実行します。

## 仕組み

ウィンドウは `src/web` にあり、Studio の `apps/studio-web/src` と同じ構成です。`engine.lock.json` はエンジンのリビジョンを一つ固定し、
ファイルごとの SHA-256 とともに、バンドルに含まれる Studio の補助モジュール 3 つと、テストが検査する契約ファイル
（プラグイン API、型付きの `studio.human*` メソッド、ネイティブファサード）を記録します。React、UI キット、ネイティブブリッジ、
共有コンポーネント（ビューポート、アセットピッカー）は実行時に Studio から提供されるため、プラグインはそれらの複製を持ちません。
エンジン変更後は `AIVERSE_ROOT=<checkout> python3 tools/engine.py lock` で固定し直します。macOS 向けのネイティブキャプチャ検査は `tests/native` にあります。

## ライセンス

MIT。[LICENSE](LICENSE) を参照してください。
