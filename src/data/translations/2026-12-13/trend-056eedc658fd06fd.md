---
id: trend-056eedc658fd06fd
title: "Bringing Health AI to the Edge with MedGemma 2"
titleKo: "MedGemma 2로 헬스 AI를 기기 위에서 돌리기"
sourceUrl: https://developers.googleblog.com/bringing-health-ai-to-the-edge-with-medgemma-2
summary: "Google이 MedGemma 2 E4B를 Google AI Edge로 온디바이스에서 돌릴 수 있게 했어요. 약 4~5GB 메모리로 오프라인 실행되고, EmbeddingGemma 2로 로컬 문서 RAG를 하는 데모와 LiteRT-LM 배포·미세조정 노트북을 함께 내놨어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

Google for Developers Blog에 2026년 12월 8일 Ander Dobo, Alice Zheng, Salil Tambe가 쓴 글을 읽고 정리했어요.

### MedGemma 2 E4B 온디바이스 지원
- Google AI Edge를 통해 MedGemma 2 E4B를 기기에서 돌릴 수 있게 됐어요. 이전 MedGemma 모델은 1,000만 회 넘게 다운로드됐고, MedGemma 2는 Gemma 4를 바탕으로 여러 단계·도구 호출 워크플로를 지원해요.
- 4/8비트 혼합 정밀도 사후 양자화(PTQ)로 활성 RAM 약 4~5GB에서 돌아가요. 8GB 이상 전용 GPU, 또는 전체 시스템 RAM 12GB 이상인 휴대폰·노트북이 필요해요.
- 시골 클리닉, 글로벌 사우스 지역 보건 활동, 연결이 끊기곤 하는 병원을 겨냥했어요.

### 로컬 문서로 지식 보강
- Google AI Edge Gallery 앱에 휴대폰·태블릿에서 100% 오프라인으로 도는 "Biosafety Docs Demo"가 들어갔어요.
- 문서는 EmbeddingGemma 2로 기기에서 인덱싱해요. 문서가 바뀌면 앱 수정이나 미세조정 없이 다시 인덱싱만 하면 돼요.
- 고정 예시 프롬프트 다섯 개와 퍼블릭 도메인 문서인 CDC/NIH의 BMBL 6판(Biosafety in Microbiological and Biomedical Laboratories)을 쓰고, 답변마다 원문 구절로 이어지는 인용을 달아요. RAG를 보여 주기 위한 데모이며 CDC/NIH가 보증한 것은 아니라고 밝혔어요.

### LiteRT-LM으로 프로토타입부터 미세조정까지
- 미리 변환한 4/8비트 `.litertlm` 번들이 Hugging Face LiteRT Community에 있어요. 가중치, 비전·오디오 인코더, 토크나이저, 채팅·도구 호출 템플릿이 들어 있어요.
- Android(Kotlin), iOS(Swift), 데스크톱(Python, C++), 웹(WASM)에서 CPU·GPU로 실행돼요.
- `pip install litert-lm` 후 `litert-lm run`으로 바로 돌리고, `litert-lm serve`로 OpenAI 호환 로컬 엔드포인트를 띄울 수 있어요. 설정은 1분이 안 걸린다고 해요. HAI-DEF 이용 약관 동의와 `hf auth login`이 필요해요.
- MedGemma GitHub에 Apache 2.0 Colab 노트북이 있어요. SCIN 피부과 데이터 멀티모달 SFT 후 `.litertlm` 내보내기, 간결한 추론을 위한 GRPO, CLI·Python·로컬 서버·웹 데모로 벤치마크하고 서빙하는 노트북이에요. 글에는 "네 개"라고 적혀 있지만 목록에는 세 개만 나와요.

### 성능과 구조
- 멀티모달 입력, 텍스트 출력, 의료 도구 호출을 지원해요.
- Pixel 11의 Google Tensor TPU가 prefill과 decode를 맡아 CPU·GPU 부하와 호스트 메모리 사용을 줄여요. Pixel 11, Galaxy S26 같은 공유 메모리 기기는 전체 RAM 12GB 이상을 권해요.
- 벤치마크는 4.69GB 번들로 1,024토큰 prefill, 256토큰 decode, 4,096토큰 컨텍스트, 5회 중앙값 기준으로 쟀어요.

### 주의 사항
- 모델은 출발점일 뿐이고, 검증·조정 없이 임상 진단·치료·환자 관리에 쓰면 안 된다고 했어요. 출력은 예비 결과라 독립적인 확인이 필요하고, 벤치마크가 의료적 안전을 뜻하지는 않아요.
