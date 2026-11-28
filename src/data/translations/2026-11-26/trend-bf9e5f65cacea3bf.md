---
id: trend-bf9e5f65cacea3bf
title: "ggml-org/whisper.cpp"
sourceUrl: https://github.com/ggml-org/whisper.cpp
summary: "whisper.cpp는 OpenAI의 Whisper 음성 인식 모델을 의존성 없는 C/C++로 구현한 고성능 추론 엔진이에요. Apple Silicon 최적화, 양자화, CUDA·Vulkan·ROCm·각종 NPU를 지원하고 Mac·iOS·Android·WebAssembly 등에서 돌아가요."
translationStatus: partial
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub 저장소 README를 읽고 정리했어요. README가 길어 앞부분(약 2만 자, 하드웨어 가속 설정까지)만 읽었고 그 뒤 내용은 옮기지 못했어요.

### 어떤 프로젝트인가

OpenAI의 Whisper 자동 음성 인식(ASR) 모델을 위한 고성능 추론 구현이에요. README가 꼽는 특징은 이래요.

- 의존성 없는 순수 C/C++ 구현
- Apple Silicon 우선 지원: ARM NEON, Accelerate, Metal, Core ML 최적화
- x86 AVX, POWER VSX intrinsics
- F16/F32 혼합 정밀도, 정수 양자화
- 런타임 메모리 할당 0
- Vulkan, NVIDIA GPU, AMD ROCm, AMD Ryzen AI NPU, OpenVINO, Huawei Ascend NPU, Moore Threads GPU 지원, CPU 전용 추론도 가능
- C 스타일 API, 음성 활동 감지(VAD)

지원 플랫폼은 macOS(Intel·Arm), iOS, Android, Java, Linux/FreeBSD, WebAssembly, Windows(MSVC·MinGW), Raspberry Pi, Docker예요. 모델의 고수준 구현은 `whisper.h`와 `whisper.cpp`에 다 있고 나머지는 ggml 머신러닝 라이브러리예요. 가벼워서 다른 플랫폼에 넣기 쉽고, iPhone 13에서 완전 오프라인으로 돌리는 예시도 있어요.

### 빠른 시작

```
git clone https://github.com/ggml-org/whisper.cpp.git
cd whisper.cpp
sh ./models/download-ggml-model.sh base.en
cmake -B build
cmake --build build -j --config Release
./build/bin/whisper-cli -f samples/jfk.wav
```

`whisper-cli`는 현재 16비트 WAV만 받아서, 다른 형식은 ffmpeg로 16kHz 모노 PCM으로 바꿔야 해요. tiny부터 large-v3-turbo까지 여러 모델을 `make -j <모델명>`으로 받을 수 있어요.

### 메모리 사용량

| 모델 | 디스크 | 메모리 |
|---|---|---|
| tiny | 75 MiB | ~273 MB |
| base | 142 MiB | ~388 MB |
| small | 466 MiB | ~852 MB |
| medium | 1.5 GiB | ~2.1 GB |
| large | 2.9 GiB | ~3.9 GB |

### 가속 옵션

- **양자화**: `quantize` 도구로 Q5_0 등으로 줄이면 메모리·디스크가 줄고 하드웨어에 따라 더 빨라져요.
- **Core ML**: Apple Silicon에서 인코더를 Apple Neural Engine으로 돌려 CPU 대비 3배 이상 빨라질 수 있어요. 첫 실행은 모델 컴파일 때문에 느려요.
- **ANEForge**: Core ML을 거치지 않고 ANE에 직접 보내며, tiny~medium에서 Core ML 인코더보다 약 2배 빠르다고 해요.
- **OpenVINO**: x86 CPU와 Intel GPU에서 인코더를 가속해요.
- **AMD Ryzen AI NPU**: Ryzen AI 300·400 시리즈에서 VitisAI로 인코더를 NPU에 오프로드해요(Windows 11, Ubuntu 24.04).
- **NVIDIA(CUDA)·Vulkan·ROCm·OpenBLAS·Huawei Ascend(CANN)**: 각각 `-DGGML_CUDA=1`, `-DGGML_VULKAN=1`, `-DGGML_HIP=1`, `-DGGML_BLAS=1`, `-DGGML_CANN=1` 같은 CMake 옵션으로 빌드해요.
- POWER9/10에서는 BLAS와 함께 실시간보다 빠른 변환이 가능하다고 해요.
