---
id: trend-8eea2181b169af10
title: "On-device structured decisions in Google AI Edge Gallery"
titleKo: "Google AI Edge Gallery의 온디바이스 구조화 결정"
sourceUrl: https://developers.googleblog.com/on-device-structured-decisions-in-google-ai-edge-gallery
summary: "Google AI Edge Gallery에 온디바이스 '구조화 결정'이 들어왔어요. 텍스트를 생성하지 않고 정해진 선택지를 한 번에 점수 매기는 방식으로, Android는 ML Kit GenAI Decisions API(알파), 그 밖의 플랫폼은 MediaPipe로 써요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

Google Developers Blog에 2026년 12월 8일 Google AI Edge 팀과 Android ML 팀이 올린 글을 읽고 정리했어요.

### 무엇이 달라졌나
- 텍스트나 JSON을 토큰 단위로 생성하는 대신, 단일 패스 결정 모델이 미리 정한 선택지(Boolean, Choice, Score)를 한 번에 점수 매겨요.
- 오프라인으로 돌고 토큰당 클라우드 비용이 들지 않아요.

### 두 가지 스택
- **Android**: ML Kit GenAI Decisions API(알파)가 Android AICore의 Gemini Nano로 멀티모달 입력을 점수 매겨요. APK에 들어가는 모델 가중치는 0MB예요.
- **iOS·macOS·Windows·Linux·웹**: MediaPipe Decision Maker 태스크가 EmbeddingGemma 2, Gemma 4 같은 .litertlm 모델로 텍스트·이미지·오디오를 평가해요.

### Decision Lab 데모
- **AI Dino Run**: 60FPS 러너 게임에서 온디바이스 모델이 한 번의 전방 패스로 Jump, Duck, Sprint, Wait 네 행동을 점수 매겨요. 장애물 샌드박스와 나란히 경주하는 모드가 있고, 텍스트 상태와 비전 프레임을 바꿔 가며 JSON 스키마와 출력을 볼 수 있어요.
- **Photo Check**: 여권 사진, 사원증 사진, 경비 영수증 같은 규칙을 한 번에 검사하고 모든 규칙을 통과하면 자동 촬영해요. 영어로 쓴 사용자 규칙은 기기에 저장돼요. 선명도·움직임 검사로 흔들리거나 눈 깜빡이는 프레임에서 촬영되지 않게 막아요.
- **Video Moment Finder**: "생일 촛불을 끄는 사람" 같은 행동 검색을 캐시된 EmbeddingGemma 2 비디오 벡터 위에서 거의 0에 가까운 지연으로 순위 매겨요. 탭 한 번으로 코사인 유사도 결과와 비교할 수 있어요.

### ML Kit (Android)
- 워밍된 단일 텍스트 결정은 대부분 기기에서 수백 밀리초 안에 끝나요. 다중 토큰 생성보다 3.8~5.5배 빠르고 에너지는 50% 넘게 덜 써요.
- BooleanQuestion, ChoiceQuestion, ScoreQuestion 여러 개를 하나의 DecisionRequest로 공유 맥락에 대해 평가하고, 출력 토큰은 하나도 디코딩하지 않아요.
- 보정된 선택지 확률, 연속 기대 점수, 0~1 신뢰도를 돌려줘요. 신뢰도가 낮으면 클라우드 Gemini Decisions API로 넘길 수 있어요.
- 모델 업그레이드는 Android AICore로 자동 배포돼 APK를 다시 낼 필요가 없어요.

### MediaPipe Tasks
- 토큰화와 온도 보정을 감춰 주고, LiteRT로 GPU·NPU 가속을 써요.
- 프리웜으로 선택지 설명을 미리 임베딩하거나 KV 접두사를 캐시해요. evaluateJson은 JSON과 OpenAI json_schema 정의를 읽어요.
- 모델: EmbeddingGemma 2(270M 텍스트, 440M 텍스트·비전, 740M 텍스트·비전·오디오), Gemma 4 E2B·E4B, 소형 크로스 인코더 Laya와 GLiNER2.5-Decide 등이에요.

### Gallery의 다른 업데이트
- Hugging Face 링크와 QR 코드로 .litertlm 모델을 바로 테스트할 수 있어요.
- iOS 27 이상에서는 Apple Neural Engine으로 백그라운드 인덱싱을 하고, 다른 AI 작업 중이거나 배터리가 적으면 멈춰요.
- 채팅 입력창에 / 를 쳐서 Agent Skills를 바로 실행할 수 있어요.
