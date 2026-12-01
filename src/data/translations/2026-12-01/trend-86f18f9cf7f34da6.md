---
id: trend-86f18f9cf7f34da6
title: "Benchmarking MoE Training on Ironwood, Part 1: Scaling to 8K Chips"
titleKo: "Ironwood에서 MoE 학습 벤치마크, 1부: 8K 칩까지 확장"
sourceUrl: https://developers.googleblog.com/benchmarking-moe-training-on-ironwood-part-1-scaling-to-8k-chips
summary: "Google이 DeepSeek-V3 671B 사전학습을 Ironwood(TPU7x) 2,048·4,096·8,192칩에서 목표 손실까지 학습해 8,192칩에서 1.70분을 기록했어요. FSDP와 소규모 EP 조합, FP8 양자화, 커널 최적화로 1주 만에 칩당 처리량을 1.56~1.82배 높였어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-01
---

Google Developers Blog 원문(2026년 11월 30일, Ran Ran·Matt Davidow 외)을 읽고 옮겼어요. 두 갈래 작업 중 FSDP + EP 트랙을 다룬 1부예요.

### 무엇을 쟀나

- **모델**: DeepSeek-V3 671B 사전학습. MLA, 세분화된 라우팅 전문가 256개, 다중 토큰 예측(MTP)을 쓰는 오픈 웨이트 MoE예요.
- **지표**: 고정된 목표 검증 손실(log perplexity 3.6 이하)에 닿기까지의 실제 학습 시간.
- **규모**: Ironwood(TPU7x) 2,048·4,096·8,192칩. 칩당 FP8 4,614 TFLOP/s, HBM 192GiB(7.38TB/s)이고, 한 팟은 ICI로 최대 9,216칩을 묶어요.
- **설정**: 모든 규모에서 글로벌 배치 16,384시퀀스 × 4,096토큰.

### 결과

8,192칩에서 학습 시간은 1.70분이었고, 통신은 모두 하나의 ICI 도메인 안에서 이뤄졌어요. 수렴 기준 확장 효율은 2,048→4,096칩 96%, 2,048→8,192칩 74%였어요. 9월 28일부터 10월 5일까지 모델·데이터·배치·목표 손실은 그대로 두고 칩당 처리량을 1.56~1.82배 높였어요.

| 칩 수 | 칩당 처리량(시작→끝) | 향상 | EMFU |
|---|---|---|---|
| 2,048 | 약 2,057 → 3,736 tokens/s | +82% | 42.8% |
| 4,096 | 약 1,971 → 3,084 tokens/s | +56% | 34.9% |
| 8,192 | 약 1,568 → 2,501 tokens/s | +60% | 28.9% |

### 병렬화 전략

칩 수 × 2 × 장치당 배치(PBS) × 기울기 누적(GA) = 16,384예요(JAX는 칩당 TensorCore 2개를 별도 장치로 봐요). 무거운 FSDP에 작은 전문가 병렬(EP 8~16)을 더했어요. 텐서 병렬은 작은 전문가 차원에서 연산 밀도를 떨어뜨리고, 파이프라인 병렬은 버블 비용이 통신 절감보다 커서 쓰지 않았어요. MoE 층에서는 all-to-all 대신 all-gather와 reduce-scatter를 썼어요.

2,048칩까지는 거의 선형이었어요. PBS 4에서 512칩 대비 효율이 97~100%였어요. 그 이상에서는 GA가 이미 1이라 PBS를 줄여야 해서, PBS 2는 6~9%, PBS 1은 33~35% 느려졌어요. 강한 확장 효율은 4,096칩 81%, 8,192칩 66%였고, 손실 대부분은 작아진 PBS 탓이라고 분석했어요.

### 최적화

- **커널**: GMM v2로 처리량 약 10% 향상, Splash attention의 대각 서브타일 건너뛰기로 causal mask 낭비를 약 3분의 1에서 11%로 줄였어요. 로컬 전문가로 가는 토큰만 옮기는 ragged gather 커널도 만들었어요.
- **FP8 양자화**: 512칩 PBS 1에서 스텝 시간을 31%(4.375초→3.015초) 줄였어요. 이득의 약 68%는 양자화된 집합 통신에서 나왔고, 빠른 행렬곱 자체는 4.7%였어요. 라우터는 FP32, LM 헤드는 BF16으로 뒀어요.
- **워밍업**: 8,192칩 첫 스텝이 약 55초(정상 상태 약 4초)라, 데이터셋을 16,384개 파일로 다시 나누고 학습·평가 프로그램을 미리 컴파일해 뒀어요.

### 교훈과 2부

FSDP는 크게·EP는 작게, 양자화 전 병목부터 확인, 들어가는 가장 큰 PBS와 GA 활용, 글로벌 배치에 맞춘 칩 수 계획, 상한 버퍼와 폴백으로 dropless 라우팅을 싸게 만들기 등 다섯 가지를 꼽았어요. 8,192칩에서 드러나는 EP reduce-scatter는 이달 공개할 2부의 배치 분할 스케줄로 거의 다 숨긴다고 해요. 레시피는 MaxText 저장소 `benchmarks/deepseek3_671b_tpu7x`에 있어요.
