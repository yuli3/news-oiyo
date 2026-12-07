---
id: trend-a24eab9edd849c0c
title: "upscayl/upscayl"
titleKo: "Upscayl: 무료 오픈소스 AI 이미지 업스케일러"
sourceUrl: https://github.com/upscayl/upscayl
summary: "Upscayl은 Linux, macOS, Windows용 무료 오픈소스 AI 이미지 업스케일러로, 저해상도 이미지를 AI로 키우고 선명하게 해 줘요. Real-ESRGAN과 Vulkan을 쓰기 때문에 Vulkan 호환 GPU가 필요하고, 현재 v2.15가 나와 있어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-08
---

### Upscayl이란

Upscayl은 고급 AI 알고리즘으로 저해상도 이미지를 키우고 개선하는 무료 오픈소스 AI 이미지 업스케일러예요. "품질을 잃지 않고 이미지를 키운다, 거의 마법 같다"고 소개해요. README는 v2.15 출시를 알리고 있어요.

### 설치

> 이미지를 업스케일하려면 Vulkan 호환 GPU(그래픽카드)가 필요해요. 내장 그래픽(iGPU)은 대부분 동작하지 않지만, 시도해 봐서 손해 볼 건 없다고 해요.

- **Linux**: 대부분 배포판의 소프트웨어 목록에서 찾을 수 있고 Flathub, AppImage, AUR, Snap도 있어요. 휴대용으로 쓰려면 `upscayl-x.x.x-linux.AppImage`를 받아 실행 권한을 주고 실행하면 돼요. RPM, DEB, ZIP 형식도 제공해요.
- **macOS(12 이상)**: `upscayl-x.x.x-mac.dmg`를 받아 응용 프로그램 폴더로 끌어 놓고, 우클릭 후 '열기'로 실행해요. Homebrew로는 `brew install --cask upscayl`을 쓰면 돼요.
- **Windows(10 이상)**: `upscayl-x.x.x-win.exe`를 받아 실행해요. SmartScreen 경고가 뜨면 '추가 정보'를 누르고 '실행'을 선택해요.

### 문서와 개발

문서에는 새 모델 사용, 자체 모델 변환, 호환성 목록, 문제 해결 안내가 있어요. 개발할 때는 Volta로 Node.js를 설치하길 권하고, 저장소를 클론한 뒤 `npm install`, `npm run start`로 실행하고 `npm run dist`로 빌드해요. 로드맵은 "버그 수정"과 "전 세계가 FOSS를 쓰게 만들기(진행 중)"예요.

### 자주 묻는 질문

- **어떻게 동작하나요?** AI 모델로 세부를 추측해 이미지를 개선해요. Real-ESRGAN과 Vulkan 구조를 쓰고, 백엔드는 AGPLv3로 공개돼 있어요.
- **변화가 크지 않아요.** 저해상도·픽셀이 깨진 이미지는 개선하지만, 흐림 제거나 초점 보정은 못 해요.
- **CLI가 있나요?** upscayl-ncnn이라는 CLI가 있어요.
- **GPU가 꼭 필요한가요?** 네, Vulkan 호환 GPU가 필요하고 대부분의 iGPU나 CPU로는 안 돼요. Windows·Linux용 우회 방법이 이슈 #390에 기여돼 있어요.
- **일괄 처리를 멈췄더니 결과가 이상해요.** 모델이 지원하지 않는 작업이면 업스케일을 먼저 끝내니 완료될 때까지 기다려 달라고 해요.

### 크레딧과 라이선스

Real-ESRGAN과 여러 기여자, 그리고 HFA2k, Remacri, Ultrasharp, Ultramix Balanced 모델 제작자에게 감사를 전해요. 라이선스는 AGPL-3.0이에요.
