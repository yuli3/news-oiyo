---
id: trend-c1c6ec2c4ad8ecfc
title: "CellGemma - 암 치료 연구를 위한 세포 반응 예측 모델"
sourceUrl: https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma
summary: "Google DeepMind가 후보 치료에 대한 인간 세포 반응을 예측하는 오픈 모델 CellGemma를 공개했어요. Gemma 4 E4B 기반이라 워크스테이션 GPU 한 장에서 돌고, 5억 6,400만 개 이상의 세포 상태로 학습했어요. Apache 2.0으로 배포돼요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-03
---
원문은 웹 읽기 도구를 거쳐 정리된 형태로 읽어 전문을 한 줄씩 대조하지는 못했어요. 그래서 원문에서 확인한 내용만 옮겼어요.

### CellGemma란
Google DeepMind가 2026년 12월 1일 공개한 오픈 기반 모델이에요. 인간 세포가 후보 치료에 어떻게 반응할지 예측해, 연구자가 수천 가지 약물과 유전자 표적을 가상으로 선별하고 실험 우선순위를 정하도록 돕는 게 목표예요. 글쓴이는 Shekoofeh Azizi와 Joelle Barral이에요.

### 구조와 학습
- **Gemma 4 E4B** 구조를 기반으로 해요. 지난해 27B Gemma 모델의 약 6분의 1 크기라 클라우드 클러스터 없이 최신 워크스테이션 GPU 한 장에서 돌아가요.
- **5억 6,400만 개 이상의 세포 상태**로 학습했어요.
- 다루는 개입은 저분자 약물, 면역 신호 단백질(사이토카인), CRISPR 유전자 교란, 환자 종양 데이터의 실제 치료예요. 유전자 변화 조합도 모델링할 수 있어요.
- 약 2만 개의 유전자 단위 토큰 어휘를 쓰고, 약물에는 분자 구조, 유전자·사이토카인 표적에는 단백질 네트워크 같은 생물학적 맥락을 짝지어 넣어요. 예측은 치료에 특이적인 유전자 변화에 집중해요.

### 성능
- 단순 통계 평균보다 실제 생물학적 신호를 50% 가까이 더 잡아낸다고 해요.
- 32개 벤치마크 평가 전체에서 집단 평균을 넘은 유일한 모델이었어요.

### 실험실 검증
학계 파트너와 함께 약 2만 개 인간 유전자 전장 스크린과 1만 5,000개 약물 화학 스크린에 걸쳐 100만 번이 넘는 가상 시뮬레이션을 돌렸어요. 목표는 종양 세포의 GPNMB 발현을 높여 CAR T 세포가 공격할 수 있게 하는 것이었어요. 우선순위로 뽑힌 여러 약물이 GPNMB가 낮거나 검출되지 않던 갑상선암 세포주에서 GPNMB 단백질 수준을 높였고, 미리 처리한 종양 세포는 GPNMB CAR T 세포에 제거됐어요. CAR T 세포만으로는 제거하지 못했어요.

### 공개
Apache 2.0 라이선스로 배포되고, Hugging Face·Google Colab·Google AI Studio에서 써 볼 수 있어요. 가중치는 Hugging Face에 있고, 프리프린트 "Predicting Transcriptional Responses to Diverse Perturbations with CellGemma"도 공개됐어요. Google은 관심 신청 양식으로 소수의 연구 파트너도 찾고 있어요.
