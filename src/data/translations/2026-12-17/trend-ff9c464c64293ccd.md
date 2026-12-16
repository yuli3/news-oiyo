---
id: trend-ff9c464c64293ccd
title: "Gemini Decision 2: A frontier decision model"
titleKo: "Gemini Decision 2: 최전선 의사결정 모델"
sourceUrl: https://deepmind.google/blog/gemini-decision-2-a-frontier-decision-model
summary: "구글이 Gemini Decision 2를 공개했어요. Artificial Analysis Decision Index에서 13점 오른 79점으로 공동 1위이고, 텍스트·이미지·오디오·비디오·PDF를 직접 받아 120~170ms 안에 점수를 내요. 가격은 입력 100만 토큰당 0.10달러이고 출력 토큰은 무료예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

구글 블로그 글(2026년 12월 15일) 전문을 읽고 정리했어요. 글쓴이는 Google DeepMind의 Felix Yu(수석 과학자)와 Sarah McCarthy(프로덕트 매니저)예요.

### Gemini Decision 2 소개
Gemini Decision 2는 Artificial Analysis Decision Index에서 13점 오른 의사결정 모델이에요. 텍스트·이미지·오디오·비디오·PDF 입력을 직접 지원하고, Gemini Decision 1보다 빠르면서 가격은 입력 100만 토큰당 0.10달러로 같아요. Google AI Studio와 Gemini for business에서 바로 쓸 수 있어요.

### 의사결정 모델이란
생성 모델과 달리, 입력과 고정된 질문을 받아 각 선택지의 확률 점수를 한 번에 돌려줘요. 하나의 입력에 대해 예/아니오, 객관식, 루브릭 채점 질문을 수백 개 던질 수 있어요. 지난달 출시된 Gemini Decisions API로 지금까지 300억 건 넘는 결정이 처리됐대요.

### 더 빠르고 정확해요
- Artificial Analysis Decision Index에서 79점으로 공동 1위예요.
- API 전체 지연 시간은 120~170ms예요.
- 여러 단계 추론, 256K 토큰 긴 문맥 평가, 루브릭 채점, 다국어 이해, 멀티모달 작업에서 개선 폭이 가장 컸어요.

### 실제로 좋아지는 것
1. 계약서·PDF·대화 기록 같은 긴 문서를 한 요청에 최대 256K 토큰까지 평가해요.
2. 화면 상태 확인이나 비디오 프레임 채점 같은 이미지·비디오 판단을 해요.
3. 지식이 많이 필요한 작업(AA-Omniscience-Decision, MMLU-Pro 언급, 점수 미공개)을 처리해요.
4. 에이전트의 라우팅과 도구 선택을 도와요.
5. 검색·RAG 파이프라인에서 후보를 문맥 안에서 순위 매겨요.

### 데모
- PDF 계약서 100건을 1초 안에 훑어 서명된 97건과 미서명 3건을 가려요.
- 고객 상담 오디오를 별도 음성 인식 없이 청구·IT·배송·영업으로 한 번에 분류해요.
- 비디오에서 빨간 차를 찾는 예/아니오 검사 10개를 병렬로 돌려 9.7초에 결정 2,330건을 채점해요.
- 멀티모달 시나리오 4개를 병렬로 돌려 후속 도구 호출을 일으켜요.
- 글에는 `google-genai`로 영상 하나에 질문 세 개(`has_fire`, `format`, `action_intensity`)를 한 번에 묻는 Python 예제도 있어요.

### 구글 안팎의 활용
YouTube는 추천의 콘텐츠 품질 신호에, Google Shopping 검색팀은 10개 넘는 품질 기준을 하나의 결정으로 묶어 믿을 만하고 가격 경쟁력 있는 상품을 고르는 데 써요. 얼리 액세스 기업들은 긴 혼합 문서 분류, 통화 품질·규정 준수 검토, 시각 검사와 심각도 평가에 쓰고 있어요.

### 가격
입력 100만 토큰당 0.10달러, 출력 토큰은 0달러예요. 공유 입력은 질문 수와 상관없이 요청당 한 번만 과금되고, 사고 토큰 요금도 없어요. AI Studio에는 시제품용 무료 등급이 있어요.

### 시작하기
AI Studio에서 API 키를 받고 Decisions API Playground에서 시험한 뒤 Python·JavaScript·REST 가이드를 참고하면 돼요. 기존 사용자는 모델 코드를 `gemini-decision-2`로 바꾸고 마이그레이션 가이드를 따르면 돼요. 기업은 Google Cloud의 Gemini for business 공개 프리뷰로 쓸 수 있어요. OpenRouter, LangChain, Vercel, LiteLLM, Pydantic AI, Pipecat, LiveKit, OpenCode 같은 서드파티 프레임워크와 google-genai SDK에서도 동작해요.
