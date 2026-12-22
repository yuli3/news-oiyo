---
id: trend-fe19201faa9de37f
title: "Mistral Discovery: Frontier AI in the hands of scientists"
titleKo: "Mistral Discovery: 과학자의 손에 쥐어 주는 최첨단 AI"
sourceUrl: https://mistral.ai/news/mistral-discovery
summary: "Mistral이 과학적 발견을 위한 연구팀 Mistral Discovery를 소개했어요. 과학자 약 12명 규모로, 물리·화학·재료 시뮬레이션 도구를 만들고 CERN·ASML·Samsung·CNRS·INRIA 등과 협력하며, 방법론과 데이터셋을 공개할 계획이라고 해요. 모델 성능 수치는 Mistral 자체 주장이에요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-23
---

Mistral 공식 블로그 글(2026년 12월 22일)을 읽고 정리했어요.

### Mistral Discovery 소개
- Mistral Discovery는 Mistral AI 안에 새로 만든 과학적 발견 연구팀이에요.
- 지금은 과학자 약 12명 규모이고 앞으로 키울 계획이라고 해요.
- 두 가지 임무를 내걸었어요. Mistral 안팎의 과학자와 함께 연구하는 것, 그리고 어려운 과학 문제로 오픈 모델과 도구의 방향을 잡는 것이에요.

### 접근 방식과 도구
- 단순 자동화가 아니라 물리·화학·재료용 새 시뮬레이션 방법을 만든다고 해요.
- 쓰임새로 청정에너지, 화학공학, 신약 개발을 들었어요.
- 통계물리학 박사과정 학생이 vibe-cli로 Mistral 5 Flash를 써서 WebGPU 시각화 도구를 만든 사례도 소개했어요.

### 물리 연구와 파트너
- École Polytechnique와 함께 arXiv:2612.08449, arXiv:2612.15105 두 편의 프리프린트를 냈어요. 재료나 양자 시뮬레이터용 원자 기체의 동역학적 성질을 예측하는 신경망 구조를 다뤄요.
- CERN과는 시뮬레이션된 LHC 충돌 수십억 건으로 학습한 모델을 만들기로 의향서를 맺었어요.
- ASML 관련 연구로 재료 특성에서 압력·속도장을 예측하는 트랜스포머를 소개했어요(arXiv:2610.14687).
- 자동차 충돌 시 변형을 예측하는 물리 파운데이션 모델 Crashtral도 언급했어요. Samsung은 파트너 명단에 있어요.

### 모델 성능 주장
- Mistral 5 Flash와 Nano가 CritPt와 RiemannBench에서 오픈 웨이트 모델 중 선두이고, Claude Fable 5.1보다 앞선다고 주장해요.
- 자사 모델이 오픈 웨이트 경쟁 모델 Kimi K3.1보다 7배 작고, Nano는 노트북 한 대에서 연구 수준 수학 추론을 할 수 있다고 해요.
- Flash는 IMO 2026에서 42/42 만점을 받았고, Putnam에선 Flash와 Nano가 각각 12문제 중 11문제를 풀었다고 해요(Nano는 C2, Flash는 D3에서 작은 실수).
- Nano는 학생 노트북에서 3달러도 안 되는 비용으로 Erdős 문제 4개의 풀이를 냈다고 해요.
- 이 수치들은 모두 Mistral 자체 발표예요.

### 개방과 채용
- 방법론과 데이터셋을 공개하고, CNRS·INRIA·전 세계 수학자들과 함께 오픈 수학 데이터셋을 만들고 있다고 해요.
- 도메인 전문가, AI 연구자, 연구 인턴, 계산화학·재료과학 리드, 양자물리학자를 모집하고 있어요.
