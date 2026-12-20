---
id: trend-a7dc1ae796e8de0e
title: "Mistral takes aim at China’s open AI dominance with two new models"
titleKo: "Mistral, 오픈 모델 두 개로 중국의 오픈 AI 강세에 도전"
sourceUrl: https://techcrunch.com/2026/12/17/mistral-takes-aim-at-chinas-open-ai-dominance-with-two-new-models
summary: "프랑스 Mistral이 오픈 웨이트 모델 Mistral Nano와 Mistral Flash 5를 공개했어요. Flash 5는 DeepSeek V4.1 Flash와 비슷한 성능이라고 하고, Nano는 H100 한 장에서 돌아가요. 유럽 기업이 중국 오픈 모델을 쓸 이유가 없다는 게 회사 주장이에요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

TechCrunch 기사(2026년 12월 17일, Rebecca Bellan) 전문을 읽고 정리했어요.

프랑스 AI 스타트업 Mistral이 목요일 오픈 웨이트 모델 두 개, **Mistral Nano**와 **Mistral Flash 5**를 내놨어요. 과학 부문 부사장 Pierre Stock은 Flash 5가 이번 주 초 나온 DeepSeek 최신 모델과 비슷한 수준이라고 말했어요.

> "두 모델은 오픈 웨이트 모델의 최전선을 크게 끌어올립니다. 이 크기에서 이 정도 지능은 전례가 없어요."

플래그십 Mistral Flash 4를 낸 지 넉 달 만의 출시예요.

### 성능 주장

- **Nano**는 일반적인 프런티어 모델의 10분의 1 크기지만, 파라미터가 6분의 1인데도 Thinking Machines의 Inkling 2 Small을 "꽤 큰 차이로" 앞선다고 해요. 성능은 Anthropic의 Claude Haiku 5.5와 비슷하다고 했어요.
- Artificial Analysis 평가에서 **Flash 5**는 지능 지수에서 Amazon의 새 모델 Ergo보다도 높았어요.
- 중국 모델과 비교하면 Flash 5는 DeepSeek V4.1 Flash와 비슷하지만 Moonshot의 Kimi K3.1에는 아직 못 미쳐요. 다만 4,220억(422B) 파라미터로 Kimi보다 7배 작아서 기업이 갈아탈 이유가 될 수 있다고 Stock은 말해요.

### 설계와 용도

- 두 모델 모두 Nvidia와 함께 처음부터 사전학습했어요. 새로운 아키텍처 때문에 필요했다고 해요. 긴 에이전트 작업에 맞도록 어텐션 메커니즘에 공을 들였어요.
- Nano는 문서 분석처럼 토큰을 많이 쓰는 고빈도 작업에, Flash 5는 금융·에이전트형 엔지니어링·사이버 방어에 맞는다고 해요.
- Nano는 Nvidia H100 한 장에서 돌아가 작은 연구실이나 학계에 매력적이에요. Flash 5는 H100 8장, H200 4장, 또는 B200·B300 2장이 필요해요.
- Stock은 "고객 대부분은 데이터와 IP를 자기 생태계 안에 두려고 모델을 온프레미스로 돌리길 원한다"고 했어요.

### 중국 모델과의 경쟁

Stock은 효율과 성능이 모두 좋아져 유럽 기업이 중국 오픈 모델을 쓸 이유가 더는 없다고 주장했어요. "오픈소스라고 안전한 건 아니다"라며, Mistral 모델은 자사나 Nvidia 데이터로 학습하고 유럽 내 자체 인프라에서 후속 학습을 하기 때문에 계보와 추적성이 보장된다고 했어요. 내부 테스트에서 악의적 요청을 거부하는 비율도 다른 오픈소스 경쟁 모델보다 훨씬 높았다고 해요.

### 더 큰 목표

Mistral은 오픈이든 폐쇄든 세계 최고 연구소들과 겨룰 수 있다고 봐요. Stock은 "2027년까지 우리 방식으로 최전선의 속도를 정하는 게 목표"라고 했어요. 회사는 이번 주 초 프랑스 데이터센터 확장을 위해 2억 2,900만 유로(약 2억 5,000만 달러) 규모의 부채 조달을 발표했고, 2027년 컴퓨트를 공격적으로 늘릴 계획이라고 밝혔어요.
