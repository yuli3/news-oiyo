---
id: trend-056eedc658fd06fd
title: "Bringing Health AI to the Edge with MedGemma 2"
titleKo: "MedGemma 2로 헬스 AI를 엣지 기기에서 돌리기"
sourceUrl: https://developers.googleblog.com/bringing-health-ai-to-the-edge-with-medgemma-2
summary: "Google이 Gemma 4 기반 MedGemma 2 E4B를 Google AI Edge에서 기기 안에서 돌릴 수 있게 했어요. 혼합 정밀도 양자화로 활성 RAM 약 4–5GB를 쓰고, 오프라인 RAG 데모와 LiteRT-LM 실행, 미세조정·양자화 노트북을 함께 소개해요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-09
---
원문 페이지를 열었지만 읽기 도구가 본문 전체를 그대로 내주지 않아 요약된 내용만 확인했어요. 그 범위 안에서 옮겼어요.

### 무엇을 발표했나요
Google은 Gemma 4 기반의 MedGemma 2 E4B를 Google AI Edge에서 온디바이스로 돌릴 수 있게 했어요. 여러 단계를 거치고 도구를 쓰는 헬스 AI를 기기 안에서 실행하는 게 목적이에요.

### 하드웨어 요구 사항
- 4/8비트 혼합 정밀도 PTQ(학습 후 양자화)를 적용한 .litertlm 모델은 4.69GB이고, 활성 RAM을 약 4–5GB 써요.
- 전용 GPU VRAM 8GB 이상, 또는 휴대폰·노트북에서 전체 시스템 RAM 12GB 이상을 권장해요.

### Biosafety Docs 데모
- Google AI Edge Gallery에 들어간 오프라인 데모예요.
- 공공 저작물인 CDC/NIH 생물안전 매뉴얼을 함께 넣고, 정해진 예시 질문 5개에 출처를 달아 답해요.
- 기기 안 색인에는 EmbeddingGemma 2를 써요.

### LiteRT-LM으로 실행하기
- Hugging Face LiteRT Community Hub에 미리 변환된 .litertlm 체크포인트가 있어요.
- CLI, 로컬 서버, 앱 SDK로 실행할 수 있어요.

### 직접 미세조정·변환하기
MedGemma GitHub 저장소의 Colab 노트북이 세 가지 흐름을 다뤄요(원문은 노트북이 4개라고 하지만 흐름은 3개만 소개해요).
1. **멀티모달 SFT**: 자기 이미지·텍스트 데이터(예시는 SCIN 피부과 데이터)로 미세조정하고 양자화된 .litertlm으로 내보내 로컬 추론을 확인해요.
2. **GRPO로 간결한 추론**: 기기에서 더 짧게 추론하도록 조정한 뒤 litert-torch로 묶어요.
3. **테스트와 서빙**: CLI, Python, OpenAI 호환 로컬 서버, 브라우저 WASM 데모에서 기본 모델과 미세조정 모델을 비교해요.

### 성능 벤치마크
모바일·데스크톱의 CPU, GPU, TPU 결과를 표로 보여 줘요. 조건은 1,024토큰 프리필, 256토큰 디코드, 4,096토큰 컨텍스트, 5회 실행 중앙값이에요. TPU 경로는 Google Pixel 11에서 프리필과 디코드를 맡아요. 표가 이미지라 기기별 수치는 확인하지 못했어요.

### 주의
이 모델은 출발점일 뿐이고, 검증 없이 임상에 쓰면 안 되며 출력은 따로 확인해야 한다고 밝혀요.
