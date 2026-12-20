---
id: trend-7fc885cad83883ee
title: "Run Gemma 4 faster on desktop with new LiteRT accelerators"
titleKo: "새 LiteRT 가속기로 데스크톱에서 Gemma 4를 더 빠르게 실행하기"
sourceUrl: https://developers.googleblog.com/run-gemma-4-faster-on-desktop-with-new-litert-accelerators
summary: "구글이 온디바이스 추론 런타임 LiteRT에 NVIDIA TensorRT RTX, Apple Core AI, Intel OpenVINO 백엔드를 더했어요. 같은 API로 Gemma 4를 GPU·NPU에서 최대 1.6배 빠르게 돌리고, NPU에서는 에너지를 크게 줄일 수 있다고 해요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

Google Developers Blog 글(2026년 12월 17일, Marissa Ikonomidis 외) 전문을 읽고 정리했어요.

### 개요
Google AI Edge의 크로스플랫폼 온디바이스 추론 런타임 **LiteRT**는 이미 Windows·macOS·Linux에서 Gemma 4를 돌려요. 기본은 오픈소스 백엔드(CPU용 XNNPACK, GPU용 ML Drift)인데, 칩 제조사와 함께 만든 새 GPU·NPU 백엔드가 더해졌어요. 개발자는 벤더별로 코드를 다시 짜거나 엔진을 직접 빌드하지 않고 같은 LiteRT API로 Gemma 4를 최대 1.6배 빠르게, NPU에서는 훨씬 적은 에너지로 돌릴 수 있다고 해요. 로컬 추론은 오프라인 실행, 낮은 지연, 토큰당 클라우드 비용 절감, 민감한 데이터의 기기 내 보관에 도움이 된다고 설명해요.

### NVIDIA TensorRT RTX: 긴 컨텍스트 추론
- Windows·Linux에서 Gemma 4 26B-A4B를 RTX GPU로 가속해요. GeForce RTX 5080, 64k 컨텍스트 기준으로 llama.cpp보다 프리필 1.6배, 디코드 1.4배 빨랐다고 해요.
- 첫 로드 때 TensorRT RTX 1.7이 사용자 GPU에 맞춰 모델을 JIT 컴파일하고 캐시해요. 여러 컴파일 모델이 가중치 저장소 하나를 공유해 디스크·메모리 사용이 줄어요. MoE 모델용으로 양자화 연산, MoE 라우팅, 어텐션 CUDA 커널을 플러그인으로 더했어요.
- 64k 프롬프트에서 프리필은 초당 7,157토큰이고, 첫 토큰까지 시간이 15.1초에서 9.0초로 40% 넘게 줄었어요. 디코드는 초당 108.2에서 159.8토큰으로 48% 올랐어요.
- 16GB VRAM 카드에서도 256k 컨텍스트를 지원해요. 전문가 가중치가 약 11.6GB라서 KV 캐시는 VRAM에 두고 넘치는 가중치는 호스트 메모리에서 스트리밍해요. 128k·256k는 여유 호스트 메모리 20GiB 이상이 필요해요.
- NVIDIA RTX Spark를 탑재한 Surface Laptop Ultra에서는 32k 컨텍스트 프리필이 초당 3,687토큰, 첫 토큰 시간이 14.8초에서 8.6초로 줄었고 디코드는 초당 72.7토큰이었어요.
- 구글 코딩 에이전트 도구 Antigravity SDK에서 선택형 백엔드로 써 볼 수 있어요.

### Apple Core AI: Neural Engine 활용
- Gemma 4 E2B를 Apple Neural Engine에서 돌리면, M4 Pro MacBook Pro에서 기본 GPU 백엔드보다 에너지는 13.2배 적게 쓰고 긴 문서 요약은 1.5배 빨리 끝났다고 해요. 약 24쪽(16,000토큰) 문서를 128토큰으로 요약하는 기준이에요.
- Apple과 함께 만들었고, 첫 로드 때 Core AI가 사용자의 칩과 OS 버전에 맞춰 모델을 특화·캐시해요. 긴 프롬프트를 위해 어텐션을 작은 블록 단위로 계산해요.
- macOS와 iOS에 같은 모델을 배포해 배터리에 민감한 백그라운드 작업을 맡기고 GPU는 그래픽·화상회의에 남겨 둘 수 있어요. 실험용 회의 도우미 앱 Foresight에서 체험할 수 있어요.

### Intel OpenVINO: NPU 전력 효율
- Core Ultra Series 3의 Intel NPU에서 Gemma 4 12B를 돌리면, Core Ultra 9 386H 내장 GPU 대비 디코드가 약 1.3배 빠르고 토큰당 SoC 에너지는 절반 정도였어요.
- NPU 백엔드를 고르면 지원되는 연산은 OpenVINO로 자동 위임되고 CPU 폴백도 남아요. 컨텍스트 길이별 그래프를 한 모델 파일에 넣고 실행 때 맞는 가장 작은 그래프를 골라요.
- 약 32,640토큰 프롬프트에서 프리필 초당 332.5토큰, 디코드 초당 11.8토큰이었어요. 오프라인 받아쓰기·문장 다듬기 앱 Eloquent(이제 Windows 지원)에서 써 볼 수 있어요.

### 시작하기
변환된 Gemma 4 모델은 LiteRT Hugging Face 커뮤니티에서 받을 수 있고, 각 가속기별 빠른 시작 가이드와 LiteRT-LM CLI가 제공돼요. 수치는 모두 구글 내부 벤치마크이고 설정에 따라 달라질 수 있다고 밝혔어요.
