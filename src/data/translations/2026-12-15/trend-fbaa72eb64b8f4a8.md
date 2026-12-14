---
id: trend-fbaa72eb64b8f4a8
title: "Tuning evaluation metrics to your agent's domain"
titleKo: "에이전트 도메인에 맞춰 평가 지표 다듬기"
sourceUrl: https://developers.googleblog.com/tuning-evaluation-metrics-to-your-agents-domain
summary: "Google Cloud AI 팀이 기본 AutoRater만으로는 놓치는 도메인 규칙을 맞춤 지표로 잡는 3단계 방법을 소개했어요. 여행 예약 에이전트 24개 세션으로 검사 4개를 만들어 사람 라벨과 맞추고 등록한 뒤, 프롬프트 수정으로 통과율을 21%에서 72%로 올렸어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-15
---

Google Cloud AI의 Dima Melnyk(PM)와 Naveksha Sood(엔지니어)가 2026년 12월 14일 Google Developers Blog에 쓴 글이에요.

### 왜 도메인 맞춤 평가가 필요한가
- 평가는 에이전트에게 무엇이 "좋은지"를 정의해요. 평가가 약하면 최적화 루프가 나쁜 수정을 남기고 좋은 수정을 버려요.
- 기본 AutoRater는 루브릭이나 정답 없이 바로 쓸 수 있어 분류(triage)에 좋지만, 성능을 끌어올리려면 도메인에 맞춘 채점기를 함께 쓰라고 해요.
- 네 가지 원칙: 사양에서 시작해 실제 세션으로 다듬기, 맞는 것 중 가장 단순한 채점기 쓰기, 전문가 라벨에 맞춰 보정하되 놓친 것과 오경보를 따로 세기, 보정한 지표를 읽기 전용 공유 자원으로 등록하기.

### 지표 종류
- 기본 AutoRater: 설정 없는 분류
- CodeExecutionMetric: 트레이스·계산 규칙을 Python으로 정확히 검사
- StepBasedLLMMetric(1단계): 공통 도메인 규칙을 고정 루브릭과 Python 가중치로 채점
- StepBasedLLMMetric(2단계): 요청마다 다른 목표용. 1단계에서 검사 항목을 나열하고 2단계에서 채점

### 기본 AutoRater가 놓친 것
- 대상은 ADK 샘플의 다중 에이전트 여행 플래너 travel-concierge예요. 예약 에이전트가 create_reservation, payment_choice, process_payment 모의 도구를 써요.
- 샌디에이고-시애틀 왕복 예약을 24번 시뮬레이션했고, 사람이 보니 19개 세션에 실패가 있었고 5개는 깨끗했어요.
- 기본 multi_turn_task_success_v1 AutoRater(0.9 이상 통과)는 세 번 돌려 19개 중 13~18개를 잡았고, 예약 도중 멈춘 8개는 매번 다 잡았어요.
- 놓친 부분은 네 가지였어요.
  - 작업 고유 규칙: 항공 예약 20개 세션 중 7개에서 왕복을 편도 두 건으로 나눠 예약했는데, 도구 사용 AutoRater는 21번 채점 중 한 번만 지적했어요.
  - 비즈니스 제약: 4개 세션에서 가격 질문을 하위 에이전트끼리 떠넘기거나 없는 한도를 지어냈고, "지금 예약하고 나중에 결제" 요청을 거절했어요. 세 번 중 한 번은 AutoRater 루브릭이 그 거절을 통과시켰어요.
  - 예외 상황: 한 깨끗한 세션에서 Apple Pay 결제가 모두 거절됐고 에이전트는 이를 제대로 알렸는데도 AutoRater는 세 번 모두 실패로 봤어요.
  - 실행마다 흔들림: 루브릭이 매번 새로 만들어져 같은 세션 24개 중 7개의 판정이 바뀌었어요.

### 3단계로 지표 다듬기
코딩 에이전트용 스킬 agent-platform-autorater-customization이 검사를 만들고, 사용자는 단계마다 승인하며 채점 전 한 번 비용 확인도 해요.

**1단계: 좋은 것 정의하기**
- 후보 검사 4개: run_completes(CodeExecutionMetric), payment_consent(StepBasedLLMMetric, 고정 루브릭 2개), unsupported_requests(StepBasedLLMMetric, 루브릭 3개), flights_combined(CodeExecutionMetric)
- 사용자가 두 제안을 고쳤어요. 하나는 Apple Pay 재시도를 잘못 실패로 봤고, 하나는 결제 유예를 잘못 실패로 봤어요.

**2단계: 채점하고 라벨 달기**
- 트레이스로 확인되는 규칙은 Python, 판단이 필요한 건 StepBasedLLMMetric으로 처리해요.
- 24개 중 5개(실패 4, 정상 1)를 테스트용으로 떼어 두고 나머지 19개로 개발했어요.
- 로컬 검토 페이지에서 채점마다 동의/비동의를 표시했고, v1에서 판정기가 76개 중 75개에서 사람과 일치했어요.

**3단계: 보정하고 등록하기**
- 잡은 실패와 지킨 통과를 나눠 셌어요. v1은 실패 2개 중 1개·통과 17개 중 17개, v2는 2/2·15/17, v3는 2/2·17/17이었어요.
- 떼어 둔 세션에서는 20개 채점(지표 4개 × 세션 5개)이 모두 라벨과 맞았고 실패 5개를 다 잡았어요.
- 승인 뒤 4개 지표를 Google Cloud 프로젝트에 공유 자원으로 등록했어요. 고정 검사로는 세 번 실행 중 판정이 바뀐 세션이 7개에서 1개로 줄었어요.

### 수정하고 회귀 추적하기
- 검사마다 하나씩 프롬프트 수정 4개를 했고, 실패 세션을 13개 시뮬레이션 시나리오로 바꿔 각각 세 번 돌렸어요.
- 수정 전에는 38번 중 8번(21%)이 네 검사를 모두 통과했고(한 번은 모델 API 503 오류), 수정 후에는 39번 중 28번(72%)이 통과했어요. 표본이 작다고 덧붙였어요.
- 버그 하나를 고치니 다른 버그가 드러났고, 결제 버그 시나리오는 전후 모두 3/3 통과라 회귀 검사로 남겨 뒀어요.

### 지표를 계속 최신으로
- 깨끗한 5개 세션도 검사한 버그만 없었을 뿐이었어요. 한 세션은 필수 확인 절차를 건너뛰었는데, 기본 AutoRater는 세 번 다 잡았고 맞춤 검사는 통과시켰어요.
- 그래서 실제 트래픽 표본에는 기본 AutoRater를 계속 돌리고, 채점에 이견이 있거나 새 실패가 보이면 이 과정을 다시 하라고 권해요. 판정 모델을 바꾸기 전에는 라벨 단 트레이스를 다시 채점하라고 해요.
- 오픈소스 도구 세 가지: agent-platform-eval-flywheel(초기 시작), agent-platform-autorater-customization(도메인 사양·보정), AQuA(Ambient Quality Agent, 운영 진단). AQuA는 아직 등록 지표나 StepBasedLLMMetric 사양을 읽지 못해 옮기려면 손으로 설정해야 해요.

### 해 보기
- Gemini 플랫폼 API를 켠 Google Cloud 프로젝트(`gcloud services enable aiplatform.googleapis.com`)와 roles/aiplatform.user 역할이 필요해요.
- 평가 SDK `google-cloud-aiplatform[evaluation]` 2.8.0 이상 3 미만을 쓰고, `agentplatform`으로 불러와요.
- 스킬은 `npx skills add google/skills`로 설치해 Antigravity 같은 코딩 에이전트에서 써요.
