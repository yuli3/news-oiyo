---
id: trend-c2abffe7231f706d
title: "From better models to faster inference with Etched"
titleKo: "더 나은 모델에서 더 빠른 추론으로: OpenAI와 Etched 협업"
sourceUrl: https://openai.com/index/faster-inference-with-etched
summary: "OpenAI 모델이 학습 데이터에 없던 Etched 칩 문서만 보고 Kimi-K3 Gated MLA 커널을 만들어 28시간 만에 루프라인의 97%까지 최적화했어요. 이미 최적화된 Kimi-K3와 DeepSeek-V3.1의 prefill·decode 성능도 더 끌어올렸다고 해요."
translationStatus: full
sourceShort: true
translatedBy: "Claude"
translatedAt: 2026-12-20
---

OpenAI 발표 글(2026년 12월 18일) 전문을 읽고 정리했어요. 그래프 캡션 수치까지 포함해 원문이 짧은 편이에요.

### 무엇을 했나요
새 칩용 커널을 개발·최적화하려면 원래는 대상 하드웨어를 깊이 알고 공들여 커널을 짜야 해요. OpenAI와 Etched는 OpenAI 모델이 학습 데이터에 없던 아키텍처용 추론 소프트웨어를 몇 시간 만에 자동으로 개발·최적화할 수 있다는 걸 보여 주려고 협업했어요.

### 처음부터 루프라인 근처까지
Etched의 프로그래밍 모델과 아키텍처 문서를 주자, 모델이 수치적으로 정확한 Kimi-K3 Gated MLA 커널을 만들고 28시간 만에 루프라인의 97%까지 최적화했어요. 루프라인은 하드웨어의 연산·메모리 대역폭 한계로 본 성능 상한이에요. 출력의 코사인 유사도는 0.999를 넘었어요. OpenAI는 팀이 몇 주~몇 달 걸리던 일을 몇 시간~며칠에 해냈다고 설명해요.

### 이미 최적화된 모델도 더 빠르게
Etched의 아키텍처와 프로그래밍 환경은 모델 학습 데이터에 없었어요.
- **Kimi-K3 2.8T prefill**: 전문 커널 엔지니어와 AI 에이전트가 이미 최적화한 구현에서 출발해, 30시간 만에 칩당 prefill 처리량을 14.2% 높였어요. 출력은 원본과 거의 같아 코사인 유사도 0.999를 넘었어요. 긴 컨텍스트와 큰 프롬프트를 다루는 요즘 추론에서 prefill 성능이 중요하다고 해요.
- **DeepSeek-V3.1 671B decode**: 동시 처리 수(C)별로 C=1에서 27%, C=16에서 49%, C=256에서 116% 빨라졌어요. KL 발산은 각각 0.015 이하였어요.
- **Kimi KDA decode 커널**: 동시 처리 8에서 엔지니어 최적화 기준선보다 21.25% 개선됐어요.

### 의미
OpenAI는 모델이 학습 데이터 밖 하드웨어에도 최적화 기법을 적용하고, 측정 결과를 피드백 삼아 어떤 변경이 통하는지 찾아낸다고 봐요. 이종 컴퓨팅 플랫폼 전반에 일반화하는 능력이 중요한 새 기술이 되고 있다고 해요. OpenAI는 Etched가 1세대 시스템을 양산 규모로 키우는 동안 최고 성능을 끌어내기 위해 협업을 이어 가겠다고 밝혔어요.
