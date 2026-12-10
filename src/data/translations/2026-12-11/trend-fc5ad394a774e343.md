---
id: trend-fc5ad394a774e343
title: "Grafana introduces open-weight models for Observability"
titleKo: "Grafana, 관측성용 오픈 웨이트 모델 공개"
sourceUrl: https://grafana.com/press/2026/12/10/grafana-labs-introduces-specialized-open-weight-and-decision-models
summary: "Grafana Labs가 자체 인프라에서 돌리는 관측성 오픈 웨이트 모델 O11y-1 Flash와, AI 에이전트가 사용자 요청을 제대로 수행했는지 판정하는 Gavel-1 모델군을 발표했어요. O11y-1 Flash는 Apache 2.0으로 Hugging Face에 공개됐어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-11
---

### 발표 배경
- Grafana Labs는 2026년 12월 10일 두 가지 특화 AI 모델을 발표했어요. 관측성용 오픈 웨이트 모델 **Grafana O11y-1 Flash**와, AI 에이전트 대화를 평가하는 판정 모델군 **Grafana Gavel-1**이에요.
- 회사의 「2026 State of Observability Report」에 따르면 응답자의 80%가 LLM 기반 기능을 만들거나 운영하며, 가장 큰 어려움은 불명확한 비용 귀속(25%)과 예측하기 어려운 출력 품질(23%)이었어요. Grafana는 한 모델은 AI를 관측성에, 다른 모델은 관측성을 AI에 적용한다고 설명해요.

### Grafana O11y-1 Flash
- Qwen3.8-27B를 11,976개의 어시스턴트 턴 예시로 미세조정했어요. 예시는 합성 데이터로 Grafana Assistant를 내부 평가 과제에 돌려 얻은 에이전트 세션에서 나왔어요.
- 자연어 요청으로 대시보드 만들기, 메트릭·로그·트레이스를 오가며 장애 조사하기, 데이터 소스 찾기와 쿼리 작성·결과 설명을 할 수 있어요.
- 팀의 자체 인프라에서 돌아가므로 민감한 텔레메트리를 제3자 모델 API로 보내지 않아도 되고, 접근 제어도 직접 적용할 수 있어요.
- Grafana의 공개 벤치마크 o11y-bench에서 세 번의 시도 모두 64개 과제 중 52개(81.3%)를 맞혔어요. 공식 o11y-bench 1.1 리더보드에서 Qwen3.8-27B의 최고 기록은 64개 중 41개(64.1%)였어요.
- 학습 데이터 생성과 후보 모델 평가에는 Fireworks의 추론 플랫폼을 썼어요.

### Grafana Gavel-1
- 오류 없이 빠르게 틀린 답을 내는 '조용한 실패'를 겨냥해, 에이전트 대화를 읽고 사용자가 요청한 일을 했는지 판정해요.
- 모델군: Gavel-1(가장 큰 모델, Decider 1.3 기반, Grafana Cloud에서 비공개 프리뷰), Gavel-1 Flash(Decider Flash 1.3 기반, 오픈 웨이트), Gavel-1 Nano(d3-nano 기반, 오픈 웨이트).
- 성공처럼 보이는 대화까지 모두 검사하고, 실패·부분 성공·통과 가능성을 매기며, 사람 검토로 넘길 신뢰도 기준을 팀이 정할 수 있어요.
- 94개 과제, 수백 개 세션의 내부 테스트(JudgeBench)에서 Gavel-1은 100점 만점에 88점으로 이전 판정 모델(66점)보다 22점 높았어요. 세션당 추정 비용은 약 4분의 1, 판정 속도는 약 1.1초로 이전 모델 API(4.5초)보다 네 배 이상 빨랐다고 해요.

### 제공 방식
- O11y-1 Flash는 BF16과 FP8 버전으로 Hugging Face에 Apache 2.0 라이선스로 공개됐고, 오픈소스 Grafana MCP 서버로 팀의 LGTM 스택에 연결돼요.
- Gavel-1 Flash와 Nano는 Hugging Face에서 받을 수 있고, Gavel-1은 Grafana Cloud 비공개 프리뷰로 계정 팀에 문의해야 해요.

### 관계자 발언(요지)
- Mat Ryer(AI 담당 시니어 디렉터): 관측성과 그 뒤의 AI를 어떻게 운영할지는 팀이 정해야 하며, 직접 소유하든 관리형을 쓰든 선택할 수 있어야 한다고 했어요.
- Sean Porter(디스팅귀시드 엔지니어): 작은 오픈 웨이트 모델이 관측성 에이전트의 일을 배우면 얼마나 유용해질지 물었고, Apache 2.0이라 텔레메트리를 외부로 보내지 않고 고쳐 쓸 수 있다고 했어요.
- Yasir Ekinci(프린시펄 엔지니어): 에이전트에게 일을 맡기긴 쉽지만 제대로 했는지 확인하긴 어렵다고 했어요.
