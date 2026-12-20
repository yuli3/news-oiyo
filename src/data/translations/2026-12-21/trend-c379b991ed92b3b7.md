---
id: trend-c379b991ed92b3b7
title: "electron/electron"
titleKo: "electron/electron: JavaScript, HTML, CSS로 크로스 플랫폼 데스크톱 앱 빌드"
sourceUrl: https://github.com/electron/electron
summary: "Electron은 JavaScript, HTML, CSS로 크로스 플랫폼 데스크톱 앱을 만들 수 있게 해주는 프레임워크예요. Node.js와 Chromium을 기반으로 하며 Visual Studio Code 등 여러 앱에서 사용돼요. 각 릴리스는 macOS, Windows, Linux용 바이너리를 제공하고, 설치에는 npm을 사용하며 개발 의존성으로 설치하는 방법이 권장돼요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-21
---

### Electron 개요

Electron 프레임워크는 JavaScript, HTML, CSS를 사용해 크로스 플랫폼 데스크톱 애플리케이션을 작성할 수 있게 해줘요. 이 프레임워크는 Node.js와 Chromium을 기반으로 하며, Visual Studio Code와 많은 다른 앱에서 사용돼요. 중요한 소식은 Twitter에서 @electronjs를 팔로우하면 확인할 수 있어요. 이 프로젝트는 Contributor Covenant 행동 강령을 따르며, 참여하면 이 코드를 지켜야 해요. 허용되지 않는 행동은 coc@electronjs.org로 신고할 수 있어요.

### 설치

미리 빌드된 Electron 바이너리를 설치하려면 npm을 사용해요. 앱에서는 Electron을 개발 의존성으로 설치하는 방법을 권장해요.

- `npm install electron --save-dev`

더 많은 설치 옵션과 문제 해결 팁은 installation 문서에서 확인할 수 있어요. 앱에서 Electron 버전을 관리하는 방법은 Electron versioning 문서에서 확인할 수 있어요.

### 플랫폼 지원

각 Electron 릴리스는 macOS, Windows, Linux용 바이너리를 제공해요.

- macOS(Ventura 이상): Electron은 macOS용 64비트 Intel과 Apple Silicon/ARM 바이너리를 제공해요.
- Windows(Windows 10 이상): Electron은 Windows용 x64(amd64)와 arm64 바이너리를 제공해요.
- Linux: Electron은 Linux용 x64(amd64)와 arm64 바이너리를 제공해요. Electron은 주요 Linux 배포판(예: Ubuntu, Fedora, Debian)을 지원하는데, 이는 유료 구독 없이 Chromium과 배포판 제작자 모두 여전히 지원하는 버전이에요. 미리 빌드된 바이너리는 Ubuntu에서 빌드돼요.

일반적으로 Electron은 플랫폼 지원에서 Chromium과 맞추려고 해요.

### Electron Fiddle

Electron Fiddle을 사용하면 작은 Electron 실험을 빌드하고 실행하며 패키징할 수 있고, 모든 Electron API의 코드 예제를 보며 다양한 Electron 버전을 시험해 볼 수 있어요. Electron 여정을 더 쉽게 시작하도록 설계됐어요.

### Electron 학습 자료

- electronjs.org/docs: Electron 문서 전체
- electron/fiddle: 작은 Electron 실험을 빌드하고 실행하며 패키징하는 도구

### 프로그램 방식 사용

대부분 사람은 명령줄에서 Electron을 사용해요. 하지만 Electron 앱이 아닌 Node 앱 안에서 electron을 요구하면 바이너리 파일 경로가 반환돼요. 이를 사용해 Node 스크립트에서 Electron을 실행할 수 있어요.

```js
const electron = require('electron')
const proc = require('node:child_process')

// will print something similar to /Users/maf/.../Electron
console.log(electron)

// spawn Electron
const child = proc.spawn(electron)
```

### 미러

중국용 미러(npmmirror)가 제공돼요. 사용자 지정 미러를 쓰는 방법은 고급 설치 지침에서 확인할 수 있어요.

### 문서 번역

Crowdin을 통해 문서 번역을 크라우드소싱해요. 현재 중국어(간체), 프랑스어, 독일어, 일본어, 포르투갈어, 러시아어, 스페인어 번역을 받아요.

### 기여

이슈 보고나 수정, 코드베이스에 직접 기여하는 데 관심이 있다면 무엇을 찾고 어떻게 시작하는지 알아보려면 CONTRIBUTING.md를 확인하면 돼요.

### 커뮤니티

버그 신고, 도움 받기, 서드파티 도구와 샘플 앱 찾기 등에 대한 정보는 Community 페이지에서 확인할 수 있어요.

### 라이선스

MIT 라이선스예요. Electron 로고를 사용할 때는 OpenJS Foundation 상표 정책을 따라야 해요.

### 저장소 정보

이 저장소는 JavaScript, HTML, CSS로 크로스 플랫폼 데스크톱 앱을 빌드하는 프로젝트예요. 관련 주제는 c-plus-plus, chrome, css, electron, html, javascript, nodejs, v8, works-with-codespaces예요. 저장소에는 README, MIT 라이선스, 행동 강령, 기여 안내, 보안 정책이 있어요.
