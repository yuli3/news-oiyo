---
id: trend-8eea2181b169af10
title: "On-device structured decisions in Google AI Edge Gallery"
titleKo: "Google AI Edge Gallery의 온디바이스 구조화 결정"
sourceUrl: https://developers.googleblog.com/on-device-structured-decisions-in-google-ai-edge-gallery
summary: "Google AI Edge Gallery에 기기 안에서 예/아니오·선택·점수 형태로 답을 내는 '구조화 결정'이 들어왔어요. Android는 Gemini Nano 기반 ML Kit GenAI Decisions API(알파), 다른 플랫폼은 MediaPipe Decision Maker로 쓰며 게임·사진 데모를 함께 소개해요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-09
---
원문 페이지를 열었지만 읽기 도구가 본문 전체를 그대로 내주지 않아 요약된 내용만 확인했어요. 그 범위 안에서 옮겼어요.

2026년 12월 8일 Google Developers Blog 글로, Google AI Edge Gallery에 온디바이스 '구조화 결정(structured decisions)'을 넣었다고 알려요. 결정 형태는 Boolean, Choice, Score 세 가지예요.

### Android: ML Kit GenAI Decisions API (알파)
- Android AICore를 통해 Gemini Nano에서 돌아가요.
- APK에 모델 가중치를 넣지 않아도 되고, NPU/TPU 가속이 자동으로 붙어요.
- 결과에는 보정된 확률과 0~1 사이 신뢰도 점수가 함께 나와요.

### 크로스플랫폼: MediaPipe Decision Maker
- iOS, macOS, Windows, Linux, Web에서 동작해요.
- EmbeddingGemma 2, Gemma 4 등 작은 .litertlm 모델을 써요.

### Decision Lab 데모
- **AI Dino Run**: 기기 안 모델이 Jump, Duck, Sprint, Wait 중 하나를 골라요.
- **Photo Check**: 평범한 영어로 쓴 사진 규칙을 기기 안에서 검사하고, 규칙을 모두 통과하면 자동으로 촬영해요.

### Video Moment Finder
Decisions API가 캐시된 EmbeddingGemma 2 영상 벡터를 대상으로 동작 검색어의 순위를 매겨요.

### 그 밖의 업데이트
- Hugging Face 링크와 QR 코드로 모델을 앱에서 바로 열 수 있어요.
- iOS에서는 Apple Neural Engine으로 백그라운드 색인이 빨라졌어요.
- Agent Skills를 '/' 명령으로 실행할 수 있어요.

### 자료
오픈소스 코드는 GitHub에 있고, MediaPipe 웹 플레이그라운드와 ML Kit GenAI 문서도 함께 안내해요.
