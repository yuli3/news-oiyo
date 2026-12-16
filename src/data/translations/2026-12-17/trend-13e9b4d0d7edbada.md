---
id: trend-13e9b4d0d7edbada
title: "Opensky – Open-source alternative to OpenAI Skydive"
titleKo: "Opensky – OpenAI Skydive를 대신할 오픈소스 데스크톱 에이전트"
sourceUrl: https://github.com/saadkamal/opensky
summary: "Opensky는 macOS·Windows·Linux에서 음성이나 텍스트로 데스크톱을 조작하는 실험적 오픈소스 앱이에요. ChatGPT(Codex), Gemini Live, OpenAI Realtime, OpenRouter, Ollama 등 여러 모델에 연결할 수 있고, 앱은 무료이며 MIT 라이선스예요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-17
---

GitHub 저장소 saadkamal/opensky의 README(버전 0.6.0 기준)를 읽고 정리했어요.

### 어떤 프로젝트인가요
Opensky는 'OpenAI Skydive의 실험적 오픈소스 대안'을 내세운 데스크톱 에이전트예요. macOS, Windows, Linux에서 음성이나 텍스트로 명령하면 화면을 보고 스크롤·클릭·입력 같은 조작을 해요. 작성자는 Codex에서 GPT-6.3 Astra로 만들었고, 공개 API만으로 어디까지 되는지 보려는 실험으로 시작했다고 밝혀요.

### 설치
- macOS(Apple Silicon): .dmg 또는 .zip을 받아 앱을 Applications로 옮겨요.
- Windows(x64): 설치용 .exe 또는 .zip을 받아요. zip은 폴더 전체를 풀고 Opensky.exe를 실행해요.
- Linux(x64): 데스크톱 도구를 설치한 뒤 tar.gz를 풀고 `./opensky`를 실행해요. Omarchy/Hyprland 지원은 실험 단계이고, X11에서는 `xdotool`을 써요.
- Mac·Windows 빌드는 서명돼 있고, Mac 앱은 Apple 공증(notarization)을 받았어요. SHA-256 체크섬도 제공돼요.
- 소스 빌드는 Node.js 24와 npm이 필요하고 `npm ci` 후 `npm start`로 실행해요.

### 시작하기
계정 없이 'Skip for now'를 고르고 `label Hello`를 입력해 바로 써 볼 수 있어요. 정식 사용은 모델 연결 선택 → 권한 확인(Mac은 손쉬운 사용·화면 기록, 음성은 마이크) → '듣기 시작' 또는 '텍스트만 사용' 순서예요. 단축키는 `Ctrl`+`Space`이고, `Esc`로 작업을 멈춰요. Gemini Live와 MiniCPM Live는 말하지 않을 때도 마이크와 주 화면을 공유한다는 경고가 있어요.

### 연결할 수 있는 모델
ChatGPT 구독(Codex), Gemini Live(AI Studio·OpenRouter), OpenAI Realtime, Vercel AI Gateway, OpenRouter API, Ollama(기본 `qwen3-vl:2b-instruct`), MonstarX Studio, MiniCPM Live(실험)를 지원해요. `scroll down`, `click`, `type Hello`, `screenshot`처럼 바에 직접 입력하는 로컬 명령은 모델을 거치지 않아요.

### 속도와 비용
README에 따르면 Gemini 4 Live는 말이 끝난 뒤 첫 동작 요청까지 중앙값 1.31초, M3 Max에서 로컬 'Scroll down'은 369ms였어요. 앱 자체는 무료이고, 로컬 모델과 내장 명령은 API 비용이 없어요. 유료 API는 시간당 30회 명령 기준으로 예를 들어 GPT-Realtime-2.1 mini가 1시간 0.22달러 정도로 추정돼 있어요. 작성자는 Skydive 전체 데스크톱 세션용 공개 API는 찾지 못했고, Gemini Live 영상은 초당 1프레임이라 화면 변화 반영이 늦을 수 있다고 적었어요.

### 라이선스
MIT 라이선스예요. 서드파티 도구·모델·호스팅 서비스는 각자의 약관을 따라요.
