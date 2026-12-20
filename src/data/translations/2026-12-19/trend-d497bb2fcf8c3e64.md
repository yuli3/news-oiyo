---
id: trend-d497bb2fcf8c3e64
title: "Run Any Inference Engine in Its Own Container with a More Modular Dynamo"
titleKo: "더 모듈화된 Dynamo로 추론 엔진을 각자 컨테이너에서 실행하기"
sourceUrl: https://developer.nvidia.com/blog/run-any-inference-engine-in-its-own-container-with-a-more-modular-dynamo
summary: "NVIDIA Dynamo 1.8.0이 추론 엔진을 수정 없이 자체 컨테이너로 돌리고 옆에 Rust 사이드카를 붙이는 배포 방식을 추가했어요. 공개 gRPC 계약으로 vLLM·SGLang·TensorRT-LLM과 연결하고, GB200 NVL72 AgentX 벤치마크에서 토큰을 20% 더 처리했다고 해요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

NVIDIA 기술 블로그 글(2026년 12월 18일, Alec Flowers 외 4명) 전문을 읽고 정리했어요.

### 무엇이 나왔나
NVIDIA Dynamo 1.8.0은 기존 인프로세스 백엔드에 더해 'Dynamo 사이드카'라는 배포 방식을 도입했어요. 쿠버네티스에서 사이드카는 같은 파드 안에서 주 컨테이너 옆에 붙어 기능을 넓히는 컨테이너예요. 이 방식에서는 추론 엔진이 수정 없이 주 컨테이너에서 돌고, 옆의 Rust 사이드카가 엔진을 Dynamo에 등록하고 엔진의 공개·버전 관리 gRPC API로 요청을 전달해요.

### 왜 만들었나
- 기존 Python 워커는 엔진을 라이브러리로 불러와 내부 클래스·함수를 직접 호출해요. 하위 호환 약속이 없고 자주 바뀌어서 엔진 업그레이드, 맞춤 이미지, 의존성 변경이 워커와 함께 움직여야 했어요.
- Dynamo 팀은 vLLM, SGLang, TensorRT-LLM 팀과 함께 시맨틱 버전을 따르는 공개 gRPC 인터페이스를 만들었어요(vllm-proto, sglang-api-types, openengine, 모두 crates.io).
- GPU가 토큰을 매우 빨리 만들어 Python GIL이 병목이 되는 경우가 많아요. vLLM·SGLang도 Rust 프론트엔드로 옮겼기 때문에 사이드카도 Rust로 만들어 프론트엔드부터 엔진까지 Rust 경로가 됐어요.

얻는 점으로는 이미 쓰는 엔진 이미지 그대로 배포, 기존 실행 방식 유지, Dynamo와 엔진의 독립 업그레이드, 요청 처리량 상한 상승, 로그·헬스체크 분리로 장애 원인 구분을 꼽아요.

### 어떻게 동작하나
1. 시작할 때 사이드카가 엔진에 접속해 모델과 기능을 읽고 Dynamo Discovery에 등록해요.
2. 프론트엔드가 프롬프트를 토큰화하고 라우터가 워커를 골라 사이드카로 보내요.
3. 사이드카가 요청을 엔진의 gRPC 형식으로 바꿔 호출하고, 엔진은 Dynamo를 모른 채 평소대로 생성해요.
4. 생성된 토큰은 같은 gRPC 호출로 돌아오고 사이드카가 프론트엔드로 넘겨요.
5. 엔진의 KV 캐시 변화(KV Events)를 사이드카가 라우터에 전달해, 프롬프트 일부를 이미 가진 워커를 재사용할 수 있게 해요.

OpenEngine API에는 Generate, GetServerInfo·GetModelInfo, GetLoad, GetKvEventSources·SubscribeKvEvents, Abort 등이 있고, 벤더 중립이라 다른 엔진도 같은 인터페이스를 구현할 수 있어요.

### 성능
- 사이드카만의 추가 작업은 20만 토큰 요청 기준 2ms로, 첫 토큰 시간 2초 요청의 약 0.1%예요. 통신은 로컬호스트로만 오가요.
- 인프로세스 방식은 Python 작업이 코어 하나 수준에서 막히지만, 사이드카는 응답 스트리밍을 여러 코어로 나눠 처리해 코어를 늘리면 처리량도 올라가요. 부하 시 최대 처리량은 10배 넘게 높았다고 해요.
- SemiAnalysis AgentX 워크로드에서 GB200 NVL72로 DSV4.1 Flash를 돌렸을 때 높은 동시성에서 인프로세스보다 토큰을 20% 더 처리했어요.

### 앞으로
1.8.0에서는 vLLM, SGLang, TensorRT-LLM을 사이드카와 함께 배포할 수 있고 기존 Python 백엔드도 계속 쓸 수 있어요. 대규모 멀티노드 LLM은 잘 지원되지만 이미지·영상·오디오 입력은 모델과 엔진 프론트엔드에 따라 다르고, 임베딩 등 다른 엔드포인트는 개발 중이에요. 전환 가이드와 엔진별 쿠버네티스 배포 가이드가 함께 공개됐어요.
