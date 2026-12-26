---
id: trend-00c8ab243f990bd9
title: "Frontier AI arrives in laptop-sized open models approximately 11 months later"
titleKo: "최전선 AI 성능, 약 11개월 뒤면 노트북용 공개 모델에서도 나와요"
sourceUrl: https://epoch.ai/data-insights/laptop-open-models-eci-gap
summary: "Epoch AI 분석에 따르면 40B 파라미터 미만 공개 가중치 모델은 최전선 모델의 성능(ECI)을 평균 11.2개월 뒤에 따라잡아요. 코딩·STEM 추론은 5~7개월 차이로 가깝지만, 사실 기억력은 약 28개월 뒤처져요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-27
---

Epoch AI가 2026년 12월 22일 낸 데이터 인사이트(작성 Avery Yen) 전체를 읽고 정리했어요.

### 핵심: 평균 11.2개월 차이

48GB 메모리 MacBook Pro에서 돌릴 수 있는 40B 파라미터 미만 공개 가중치 모델은, 2024년 1월 이후 Epoch Capabilities Index(ECI) 기준으로 최전선 모델의 성능을 평균 11.2개월 뒤에 따라잡았어요. 90% 신뢰구간은 9.8~12.2개월이에요.

### 격차는 조금씩 벌어지는 중

- 기록을 세운 소형 공개 모델의 ECI는 약 116에서 약 156으로, 한 해 13.5점쯤 올랐어요.
- 같은 기간 최전선 모델은 약 125에서 약 177로, 한 해 17.2점쯤 올랐어요.
- 그래서 격차는 넓어지고 있지만, 소형 공개 모델도 꾸준히 올라가고 있어요.
- 추세가 이어지면 노트북 크기 공개 모델이 Claude Fable 5 수준에 닿는 시점은 2027년 중반(90% 구간 5~11월)으로 봐요.

기록 경신 모델로는 phi-3-small 7.4B(116.1)부터 Gemma 2 27B, Phi-4, QwQ-32B, Qwen3 계열, Gemma 4 31B IT, Inkling 2 Mini(151.0)를 거쳐 12월 18일 나온 Meta의 Muse Glimmer 1.5(156.3)까지 이어져요. Muse Glimmer 1.5는 2026년 2월의 Claude Opus 4.6, Gemini 3.1 Pro와 비슷한 위치예요.

### 분야마다 차이가 커요

- 에이전트 코딩과 STEM 추론은 가장 가까워요. Terminal-Bench 4.1, FrontierCode 2.0, CritPt v2에서 5~7개월 정도 뒤처져요.
- 인터넷 없이 사실을 기억해 답하는 SimpleQA Verified에서는 약 28개월 뒤처져요. 가장 나은 소형 모델 Qwen4 35B-A3B가 12.9%로, 2024년 2월 최전선(Claude 3 Opus, 12.6%) 수준이고 GPT-4o(26.0%)에는 한참 못 미쳐요.
- 공개 모델 29개를 보면 SimpleQA 점수 차이의 약 73%를 파라미터 수(로그)가 설명했고, 출시 시점은 거의 설명하지 못했어요(R² 0.02). 결국 사실 기억은 모델 크기에 크게 달려 있다는 뜻이에요.

### 무엇이 발전을 이끌었나

다중 토큰 예측, SSD나 시스템 메모리에 두는 n-gram 조회 테이블, 희소·선형 어텐션(노트북에서도 25만6천 토큰 문맥을 현실적으로 만듦), 레이어 반복, 전문가 혼합(MoE), 가중치 압축 같은 기법이 꼽혀요.

### 실제 노트북 시험

M5 Pro 48GB MacBook Pro에서 OhMyPi 하네스로 1시간 분량 코딩 에이전트 과제를 돌렸어요. Muse Glimmer 1.5, Inkling 2 Mini, Qwen4 35B-A3B 모두 25만6천 토큰 이상 문맥을 유지하며 1시간 안에 코딩 부분을 끝냈어요. 속도는 Qwen4 35B QAT(서드파티)가 초당 157.4토큰, Inkling 2 Mini가 71.9토큰, Muse Glimmer 1.5 INT4가 38.3토큰이었어요. 참고로 12월 5일 기준 중간 수준 제공업체는 GPT-6.2 Astra를 초당 45토큰, Claude Fable 5.2를 75토큰으로 서비스했어요.

Qwen3.8 27B를 FP16과 4비트 양자화로 비교했을 때는 벤치마크마다 오르기도 내리기도 해서, 일관된 손해는 보이지 않았어요.

### 한계

속도 결과는 과제 하나에서 나온 것이라 일반화하기 어려워요. 일부 기간에는 최전선 모델의 FrontierCode 2.0·CritPt v2 점수가 없어 해당 격차 수치는 하한값이에요.
