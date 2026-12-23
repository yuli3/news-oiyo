---
id: trend-3bf8c12be00071e2
title: "You probably want to train your own decision model"
titleKo: "아마 직접 의사결정 모델을 훈련하고 싶을 거예요"
sourceUrl: https://www.gradiated.com/library/train-your-own-decision-model
summary: "OpenRouter 요청의 21%를 차지하게 된 의사결정 모델이 어떻게 출력 토큰 없이 선택지별 확률을 내는지 설명하고, Gemma 4 31B 계열인 linden-1 위에 학습 가능한 헤드를 얹어 500개 이상 라벨 데이터로 특화 모델을 만드는 법과 오픈소스 도구 grad를 소개해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-23
---

Gradiated(PostHog 소유 브랜드) 블로그 글(Charley Carriero, 2026년 12월 21일) 전문을 읽고 정리했어요.

### 의사결정 모델의 부상
- LLM 출력으로 행동하는 소프트웨어는 자유 텍스트를 파싱하기보다 구조화된 답을 원해요.
- OpenRouter에 처음 나온 의사결정 모델은 13주 전의 Jev였는데, 지금은 OpenRouter 전체 요청의 21%가 의사결정 모델 요청이라고 해요.
- 저자는 이를 새 범주라기보다 전통적 ML 분류기의 진화로 봐요. 가능한 결정과 각 결정의 확률을 구조화된 목록으로 돌려줘요.

### 베이스 모델
- 가장 많이 쓰이는 오픈 웨이트 의사결정 모델은 Qwen 3.8 27B 기반이에요.
- Gradiated의 linden-1은 Gemma 4 31B 기반이에요.

### 출력 토큰 0개의 비밀
- "개를 위한 Uber를 만들어야 할까?"라는 3지선다 질문에 Gemma 4 31B는 출력 토큰 171개를 썼어요.
- linden-1은 입력 209토큰, 출력 0토큰으로 선택지별 확률(0.115, 0.295, 0.590)과 confidence 0.162를 JSON으로 돌려줬어요.
- 텍스트 생성은 입력을 병렬 처리하는 prefill과 토큰을 하나씩 만드는 decode로 나뉘는데, 의사결정 모델은 decode를 건너뛰어요. 가중치는 그대로이고 구현만 바꾼 거예요.
- prefill 뒤 첫 출력 위치의 확률 분포(Gemma 어휘 262,144개)에서 A·B·C 토큰만 남기고 합이 1이 되게 다시 맞추면 결정 확률이 돼요.

### linden-1 학습
- Gemma를 직접 조정하지 않고, 이미 의사결정 모델인 KnowLine-31B에서 출발했어요. KnowLine-31B는 그대로도 Jev와 GPT-6 Luna보다 성능이 좋았다고 해요.
- 공개된 상업 라이선스 데이터셋으로 전체 미세조정을 해서 정확도와 보정이 조금 나아졌고, 자세한 수치는 모델 카드에 있다고 해요.

### 특화 모델 만들기
- 베이스 가중치를 고정하고 그 뒤에 학습 가능한 헤드를 붙이는 방식을 권해요. 헤드는 베이스 모델의 답을 보고 보정을 더해요.
- 작은 데이터로 전체 미세조정을 하면 과적합 위험이 큰데, 헤드는 빠르고 싸며 적은 예시로도 된다고 해요.
- 시작하려면 라벨 붙은 결정 예시가 500개 이상, 이상적으로는 수천 개 필요하다고 해요.

### grad
- grad는 MIT 라이선스의 오픈소스 post-training 플랫폼이고 공개된 지 일주일 됐어요.
- linden-1에 헤드를 학습하는 레시피가 있어 라벨 데이터만 있으면 돼요.
- Gradiated GPU나 자기 GPU로 학습하고, playground에서 시험하고, 직접 호스팅하거나 Gradiated Cloud에 배포할 수 있어요. 더 유연하게 쓰려면 Trainer API가 있어요.
