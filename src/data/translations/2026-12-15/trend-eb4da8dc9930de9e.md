---
id: trend-eb4da8dc9930de9e
title: "NVIDIA TensorRT LLM Delivers Fastest MLPerf v6.1 RL Training on NVIDIA Vera Rubin"
titleKo: "NVIDIA TensorRT LLM, Vera Rubin에서 MLPerf v6.1 강화학습 훈련 최단 기록"
sourceUrl: https://developer.nvidia.com/blog/nvidia-tensorrt-llm-delivers-fastest-mlperf-v6-1-rl-training-on-nvidia-vera-rubin
summary: "MLPerf Training v6.1의 Qwen3.5 397B GRPO 벤치마크에서 TensorRT LLM을 롤아웃 엔진으로 쓴 Vera Rubin 제출이 56·64·1,024 GPU 규모 모두 가장 빨랐어요. NVIDIA는 지연 예산에서 레시피를 정하는 방법과 동기화·가중치 리핏 최적화를 설명했어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-15
---

NVIDIA 기술 블로그 글(2026년 12월 14일) 전문을 읽고 정리했어요.

### MLPerf Training v6.1 결과

MLCommons는 MLPerf Training v6.1에 Qwen3.5 397B GRPO 벤치마크를 추가했어요. 에이전틱 AI 작업에서 대규모 강화학습(RL) 성능을 재는 벤치마크로, 검증을 빼고 약 10번의 훈련 스텝 안에 목표 정확도에 닿는 시간을 측정해요.

- TensorRT LLM을 롤아웃 엔진으로 쓴 Vera Rubin 제출이 56, 64, 1,024 GPU 규모에서 모두 가장 짧은 훈련 시간을 기록했어요.
- 56개 가속기 규모에서 Vera Rubin + NeMo RL + TensorRT LLM 제출은 28.47분으로, GB300·GB200 제출보다 빨랐어요.
- 64 GPU에서는 NeMo RL과 TensorRT LLM을 쓴 Nebius 제출이 24.82분을 기록했어요.

TensorRT LLM은 실행 중 가중치 갱신, 생성 일시정지·재개, 에이전트 훈련용 API 같은 RL 기능을 갖추고 있고, 선택형 Ray 오케스트레이터 위에서 동작해요.

### 롤아웃은 다른 추론 문제

RL에서 롤아웃은 모델이 환경에서 과제를 한 번 풀어 보는 시도로, 훈련의 추론 부분이에요. 64 GPU 구성에서 롤아웃 한 번은 약 140초가 걸렸고, 디코드만 절반 이상, 도구 실행은 약 5%였어요. 그래서 추론 지연이 롤아웃 시간을 좌우해요.

훈련 스텝마다 전역 배치는 궤적 512개이고, 512개가 다 모여야 스텝이 시작돼요. 생성이 더 빨라도 이득이 없고 느리면 트레이너가 기다려요. 궤적 하나에 의존적 호출이 약 30번 이어지고, 문맥은 약 8k에서 30k 토큰으로 커지며, 턴마다 새 토큰은 약 1.4k(프리픽스 캐시 적중 약 96%)예요. 매 스텝 가중치를 바꿔야 하고 샘플링한 토큰마다 logprob도 돌려줘야 해서, 일반 온라인 서빙과 최적화 목표가 달라요.

### 지연 예산에서 레시피 정하기

1. **트레이너에서 지연 예산 구하기**: 스텝 시간과 최대 동시 실행 수로 롤아웃이 걸려도 되는 최대 시간을 정해요. 롤아웃은 트레이너보다 최대 4스텝 앞서갈 수 있어서, 대기 중인 궤적은 이론상 최대 5 × 512개예요.
2. **배치 후보 곡선 그리기**: prefill과 decode를 같은 복제본에서 돌리는 집약형(TEP)과 서버를 나누는 분리형(DEP)을 비교해요. 예산이 넉넉하면 DEP, 빠듯하면 TEP가 유리해요. 56·64 GPU는 분리형, 1,024 GPU는 집약형을 택했어요.
3. **prefill 서버 크기와 부하 균형**: 가장 작은 prefill 서버는 GPU 4개예요. 같은 8 GPU라도 4 GPU 서버 둘이 8 GPU 서버 하나보다 문맥 처리 시간이 35% 짧았어요. prefill·decode 모두 사용률 70% 아래로 유지했어요.

### 주요 최적화

- **ADP 동기화 줄이기**: PyExecutor에서 디코드 스텝마다 하던 동기화를 두 번으로 묶고 응답 생성 횟수를 줄여 반복당 약 16% 빨라졌어요.
- **TEP 경로 호스트 부담 줄이기**: piecewise CUDA graph로 64 GPU 집약형 실행의 전체 시간을 약 24% 줄였고, Ray에서 다중 노드 all-reduce를 켜 집약형 롤아웃 시간을 약 11% 더 줄였어요.
- **GDN 가속**: Qwen3.5-397B 층의 4분의 3인 Gated DeltaNet 층에서 연산을 합치고 혼합 배치의 디코드 토큰에 전용 경로를 둬, prefill·decode 혼합 반복의 호스트 시간 중간값을 약 16–19% 줄였어요.
- **샤드 간 가중치 리핏**: NeMo RL의 `nccl_reshard`가 각 expert를 트레이너에서 해당 GPU로 바로 보내요. 소규모 설정에서 리핏 시간이 약 21초에서 2.5초로 약 88% 줄었어요.

### 재현

세 Vera Rubin 레시피(제출 6.1-0119, 6.1-0121, 6.1-0117)의 설정과 안내는 MLPerf Training v6.1 제출 저장소에 있어요. TensorRT LLM의 feat/rl_rc 브랜치와 NeMo RL 26.09-beta 브랜치를 썼어요.
