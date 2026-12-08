---
id: trend-8953d2c0dda428b7
title: "Scale Coding Agents with Amazon Ergo on NVIDIA Vera Rubin and NVIDIA Blackwell"
titleKo: "NVIDIA Vera Rubin과 Blackwell에서 Amazon Ergo로 코딩 에이전트 확장하기"
sourceUrl: https://developer.nvidia.com/blog/scale-coding-agents-with-amazon-ergo-on-nvidia-vera-rubin-and-nvidia-blackwell
summary: "Amazon의 1.1조 매개변수 오픈 웨이트 MoE 모델 Ergo를 NVIDIA가 SGLang 팀 등과 함께 최적화했어요. Vera Rubin NVL72에서 GPU당 최대 초당 89,500토큰을 냈고, GB300 NVL72 대비 GPU당 처리량 최대 10배, 달러당 토큰 6배라고 밝혔어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-09
---

NVIDIA 기술 블로그(Amr Elmeleegy, Maryam Motamedi, Scott Suchyta, 2026년 12월 8일) 글을 읽고 정리했어요. 성능 수치는 모두 NVIDIA가 밝힌 초기 벤치마크예요.

### Amazon Ergo는 어떤 모델인가

오래 걸리는 코딩 작업에서 에이전트는 여러 소스 파일을 오가고 문서를 참고하며 수정과 테스트를 반복해요. 이런 에이전트를 많이 서빙하려면 세션 하나하나의 응답성을 지키면서 전체 처리량도 높게 유지해야 해요.

Amazon Ergo는 Amazon Frontier Model Research가 내놓은 오픈 웨이트 모델로, 소프트웨어 엔지니어링과 장시간 에이전트 작업용이에요.

- 모달리티: 텍스트
- 매개변수: 전체 1.1T, 토큰당 활성 55B
- 구조: 라우팅 전문가 256개(토큰당 8개 활성)와 공유 전문가 1개의 MoE, 슬라이딩 윈도와 전역 어텐션을 섞은 하이브리드 어텐션
- 컨텍스트/최대 출력: 1M 토큰 / 128K 토큰
- 추측 디코딩: 약 3B 크기의 드래프트 모델 Ergo DSpark
- 라이선스: Amazon Ergo Open-Weights License

### 긴 컨텍스트를 위한 설계

- **하이브리드 어텐션**: 64개 층 중 네 층에 세 층은 최근 512토큰만 보는 슬라이딩 윈도 어텐션이고, 네 번째 층마다 전체 컨텍스트를 봐요. 전체 KV 캐시를 유지하는 층이 16개뿐이라, 세션이 1M 토큰에 가까워져도 KV 캐시 메모리가 모든 층이 전역 어텐션일 때보다 천천히 늘어요.
- **희소 전문가**: 첫 dense 층 다음 63개 층은 토큰마다 256개 중 8개 전문가와 공유 전문가 1개로 보내요. 토큰 하나에 쓰이는 매개변수는 전체의 약 5%예요.
- **추측 디코딩**: DSpark가 토큰 여러 개를 한 번에 제안하고 본 모델이 검증해, 낮거나 중간 정도의 동시성에서 사용자당 속도를 높일 수 있어요.

원문 영상에서는 Ergo가 NVIDIA B200 GPU 8개에서 레거시 애플리케이션을 새 프레임워크 버전으로 옮기는 모습을 보여 줘요. 두 버전의 코드베이스와 문서를 받아 여러 번의 도구 호출로 코드를 고치고, 테스트가 통과할 때까지 이어가요.

### 추론 소프트웨어 최적화

NVIDIA는 RadixArk, SGLang 팀과 함께 Blackwell과 Vera Rubin용 추론을 세 갈래로 최적화했어요.

1. **토큰 생성 가속**: DSpark가 제안한 토큰 블록의 검증과 샘플링을 최적화하고, 드래프트 처리와 검증을 겹쳐 토큰 사이 지연을 줄였어요.
2. **전문가 실행과 통신**: 전문가가 여러 GPU에 나뉘어 있으면 GPU 간 통신이 성능을 좌우해요. 낮은 동시성에서는 응답성을 위해 통신 오버헤드를 줄이고, 높은 동시성에서는 MegaMoE가 토큰 분배, 전문가 연산, 출력 결합을 NVLink 위 단일 fused GPU 커널로 묶어요. 플랫폼별 커널로 Blackwell과 Vera Rubin을 따로 튜닝했어요.
3. **긴 컨텍스트 처리와 재사용**: 캐시되지 않은 프롬프트 처리를 여러 GPU에 나눠 첫 토큰까지 시간을 줄여요. 계층형 KV 캐시가 재사용할 컨텍스트를 GPU와 호스트 메모리에 보관하고, 프롬프트 인코딩 캐시로 바뀌지 않은 대화 기록을 다시 토큰화하지 않아요.

전반적으로 fused 커널과 CUDA 그래프로 작은 연산을 묶고 반복되는 GPU 실행 오버헤드를 줄였어요.

### 성능: Vera Rubin NVL72와 GB300 NVL72

에이전트 코딩 워크로드(SemiAnalysis AgentX 코딩 에이전트 트레이스)로 튜닝된 SGLang 설정을 비교한 초기 결과예요.

- Vera Rubin NVL72: GPU당 최대 초당 89,500토큰(입력, 캐시된 입력, 출력 토큰 포함), 시스템 전체로 약 초당 650만 토큰
- GB300 NVL72: GPU당 최대 초당 58,500토큰
- 높은 사용자당 토큰 속도 구간에서 Vera Rubin NVL72가 GB300 NVL72보다 GPU당 처리량 최대 10배, 달러당 토큰 6배라고 해요. 달러당 토큰은 측정 처리량과 가정한 시간당 GPU 비용으로 추정한 값이에요.

### 서빙과 배포

- **SGLang**: Vera Rubin NVL72와 Blackwell 등을 지원해요. SGLang Ergo cookbook이 플랫폼과 배포 규모별로 바로 실행할 수 있는 launch 명령을 만들어 주고, 추측 디코딩과 캐싱 옵션도 있어요.
- **vLLM**: Ergo 레시피가 Blackwell GPU용 배포 방법과 서빙 설정을 제공해요.
- **NVIDIA NIM**: 실험적 SGLang Model-Free NIM 컨테이너가 런타임과 모델 가중치를 분리해, 체크포인트마다 서빙 컨테이너를 따로 만들지 않고도 지원되는 미세조정 체크포인트를 올릴 수 있어요.
- **NVIDIA Dynamo**: 도구 호출이 반복되며 컨텍스트가 쌓이는 장시간 에이전트에 맞춰, 재사용할 컨텍스트가 있는 워커로 요청을 보내는 KV 인지 라우팅과 프롬프트 처리·토큰 생성을 따로 확장하는 분리 서빙을 제공해요. SGLang을 백엔드로 하는 실험적 다중 노드 레시피가 있어요.

### 후속 학습

- NeMo AutoModel의 Ergo 레시피: 모델 구현, 체크포인트 변환, 분산 미세조정
- NeMo RL: 얼리 액세스 GRPO 강화학습 지원
- LoRA 기반 강화학습: RadixArk의 Miles는 SGLang으로, SkyRL은 vLLM으로 롤아웃을 생성해요.

### 로컬 실행과 시작하기

NVIDIA 테스트에서는 연결한 DGX Station 두 대로 최대 32K 토큰 컨텍스트까지 Ergo를 로컬 서빙했어요. 설정은 SGLang cookbook과 NVIDIA Local AI Inference Recipes에 있어요. Ergo는 Hugging Face에서 Amazon Ergo Open-Weights License로 내려받을 수 있고, Amazon Bedrock에서도 쓸 수 있어요.
