<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/on-dark.svg">
  <img src="docs/brand/on-light.svg" width="540" alt="Human Creator for AIVERSE ENGINE">
</picture>

# AIVERSE Human Creator

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md) · [Português do Brasil](README.pt-BR.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Human Creator는 AIVERSE Studio의 VIVID 디지털 휴먼 편집기이며, 이 저장소는 이를 설치 가능한 신뢰 Studio 플러그인으로
제공합니다. 플러그인은 내장 **Human Creator** 및 **Human Appearance** 창을 자체 버전으로 대체합니다. VIVID 런타임,
MCP 작업(`human_edit`), 네이티브 편집 세션은 엔진에 남아 있으며, 플러그인은 Human Creator 파사드(`studio.human*`,
API 버전 1)를 통해서만 이들에 접근합니다.

## 요구 사항

- AIVERSE Studio `>=4.1.0 <5.0.0` (데스크톱 앱: 편집은 네이티브 Studio 세션에서 실행됩니다).
- 신뢰 플러그인: Studio는 AIVERSE-PACKAGES 카탈로그에서, 또는 Dev 모드에서 경고 후 로컬 폴더에서 설치합니다.
- 권한: `project.read`, `project.write`.

## 설치

Studio에서 **Plugins**를 열고 *Human Creator*를 검색한 뒤 **Install**을 누르고 활성화합니다.
내장 창으로 되돌리려면 플러그인을 비활성화하거나 제거하세요.

## 소스에서 빌드

Node.js 20+와 Python 3.10+가 필요합니다.

```sh
npm install
npm run engine          # 고정된 엔진 소스를 받고 SHA-256 검증
npm run build           # build/plugin/main.js + main.css
npm test
npm run package         # dist/HumanCreator-<version>.zip
python3 tests/package_check.py
```

`AIVERSE_ROOT`를 AIVERSE 체크아웃으로 설정하면 다운로드 없이 그곳의 엔진 소스를 읽고,
`tests/package_check.py`에서 Studio 자체 플러그인 관리자 검사도 실행합니다.

## 동작 방식

`engine.lock.json`은 엔진 리비전, 번들이 사용하는 Human Creator 패널 소스, 계약 파일을 각각의 SHA-256과 함께
고정합니다. 소스는 이 저장소에 복사되지 않습니다. 빌드가 이를 번들로 묶고, React, UI 키트, 네이티브 브리지, 공유 컴포넌트
(뷰포트, 에셋 선택기)는 실행 시 Studio에서 제공되므로 플러그인에 두 번째 사본이 없습니다. 엔진이 바뀌면
`AIVERSE_ROOT=<checkout> python3 tools/engine.py lock`으로 다시 고정합니다.

## 라이선스

MIT, [LICENSE](LICENSE) 참조.
