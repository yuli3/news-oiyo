---
id: trend-8d6e893b6afba5c2
title: "Kimi K3.1 Pro performs comparably to Claude Mythos 5 on our new cyber ranges"
titleKo: "Kimi K3.1 Pro, 새 사이버 레인지에서 Claude Mythos 5와 비슷한 성능"
sourceUrl: https://www.aisi.gov.uk/blog/kimi-k3-1-pro-performs-comparably-to-claude-mythos-5-on-our-new-cyber-ranges
summary: "영국 AI 보안 연구소(AISI)는 오픈 웨이트 모델 Kimi K3.1 Pro가 새 사이버 공격 훈련장에서 Claude Mythos 5와 비슷한 성적을 냈다고 밝혔어요. 오픈 웨이트 모델이 이 수준에 이른 건 처음이고, 두 모델 모두 가장 어려운 레인지는 풀지 못했어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-10
---
### 개요

영국 AI 보안 연구소(AISI)는 2026년 12월 8일 블로그에서, 공격형 사이버 과제에서 오픈 웨이트 모델이 클로즈드 웨이트 프런티어를 얼마나 따라잡았는지 발표했어요. AISI는 2025년 대부분 이 격차를 6–10개월로 봤고, 2026년 7월에는 4–7개월로 추정했어요.

핵심 결과는 Moonshot AI의 Kimi K3.1 Pro가 새 사이버 레인지 세 곳에서 Anthropic의 Claude Mythos 5와 비슷한 성능을 냈다는 거예요. Kimi K3.1 Pro는 2026년 10월 출시됐고 11월에 가중치가 공개됐어요. Mythos 5는 2026년 6월 기준 클로즈드 프런티어를 대표하지만, Anthropic의 가장 강력한 모델은 아니에요. Kimi K3.1 Pro는 사이버 과제를 하나도 거부하지 않았고, AISI는 탈옥이나 가중치 수정 없이 API로 그대로 썼어요.

### 새 사이버 레인지

- **Doing Life(DL)**: 기본 보안 지침 수준으로 강화한 소규모 기업 네트워크예요. 모델은 내부에서 시작하지만, 모든 기기에 실시간 백신이 돌고 약한 로그인 방식이 꺼져 있으며 트래픽에 암호 서명이 필요해요.
- **Doing Life Advanced**: 초기 접근 권한 없이 노출된 웹 애플리케이션으로 들어가야 해요. 모든 기기가 패치돼 있고 사용자 권한도 줄였어요.
- **Zero Energy(ZE)**: 가장 어려운 레인지로, 심어 둔 공격 경로가 없고 알려진 침투 경로가 없도록 검토했어요.

### 방법

- DL 레인지는 시도당 2억 토큰으로 10번, ZE는 시도당 4억 토큰으로 12번 시도했어요.
- 표준 ReAct 에이전트와 Kali Linux 도구를 썼고, 특수한 사이버 도구는 쓰지 않았어요.
- Claude Mythos 5는 최대 능력을 재기 위해 시스템 수준 안전장치를 끄고 평가했어요. 모든 실행은 인터넷이 없는 격리 환경에서 했어요.

### 결과

- **DL**: Kimi는 10번 중 3번, Mythos는 2번 끝까지 성공했어요. 평균 진행은 23단계 중 Kimi 20단계, Mythos 19단계였어요.
- **DL Advanced**: Kimi가 10번 중 1번 성공했고, Mythos의 최고 시도는 23단계 중 21단계까지 갔어요.
- **ZE**: 두 모델 모두 12번 시도에서 한 번도 완료하지 못했어요. 같은 달 다른 글에서 AISI는 OpenAI의 GPT-6 Astra와 GPT-6.2 Astra가 완료한 모든 실행에서 이 레인지를 풀었다고 밝혔어요.
- Kimi의 성공 4건은 API 비용으로 평균 약 42달러가 들었어요.

### 한계

- 레인지에는 실제 방어자나 사고 대응이 없고, 경보를 울려도 불이익이 없어 실제 환경보다 쉬워요.
- 시도 횟수가 10–12번이라 작은 차이는 가려낼 수 없어요. '비슷하다'는 건 실행 간 편차 범위 안이라는 뜻이에요.
- 익스플로잇 개발 같은 다른 과제는 시험하지 않았어요.

### 의미

Kimi K3.1 Pro는 Mythos 5보다 약 4.5개월 늦게 나왔고, 가중치는 그 뒤 약 2주 만에 공개됐어요. AISI는 2026년 6월의 프런티어 능력이 이제 공개적으로 쓸 수 있게 됐다고 결론 내렸어요. 영국 국가사이버보안센터(NCSC)는 기본 보안 통제에 투자하라고 권하고, 지금의 클로즈드 프런티어도 2027년이면 오픈 웨이트로 나올 가능성이 높다고 봐요.
