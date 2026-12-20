---
id: trend-c9374f67b9c3fa61
title: "Upgrading from TensorFlow Lite to LiteRT for faster, smaller, more capable apps"
titleKo: "TensorFlow Lite에서 LiteRT로 업그레이드해 더 빠르고 작고 강력한 앱 만들기"
sourceUrl: https://developers.googleblog.com/upgrading-from-tensorflow-lite-to-litert-for-faster-smaller-more-capable-apps
summary: "구글이 TensorFlow Lite 사용자에게 LiteRT로 옮기라고 안내했어요. 대부분의 .tflite 모델은 그대로 돌아가고, 새 CompiledModel API로 GPU 추론이 약 1.4배 빨라지며 NPU 가속도 쓸 수 있어요. TensorFlow Lite 패키지는 유지보수 모드예요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

Google Developers Blog 글(2026년 12월 18일, Google AI Edge Team) 전문을 읽고 정리했어요.

### 개요

TensorFlow Lite는 2017년부터 수십억 대 기기에 온디바이스 ML을 실어 왔고, 2024년에 LiteRT로 이름이 바뀌었어요. 구글은 업그레이드하면 GPU 추론이 빨라지고, 전용 NPU를 쓸 수 있으며, PyTorch 모델과 LLM을 기기에서 돌리는 최신 파이프라인을 얻는다고 설명해요. 대부분의 `.tflite` 모델은 바꾸지 않고 그대로 돌아가고, GPU·NPU 가속이 필요할 때는 Android Studio용 LiteRT 에이전트 스킬이 새 CompiledModel API로 코드를 옮기는 걸 도와줘요.

### 더 빠른 앱

- **GPU 추론 가속**: CompiledModel API는 구글의 오픈소스 GPU 엔진 ML Drift에서 모델을 돌리고, 구글 테스트에서 기존 GPU 델리게이트보다 약 1.4배 빨랐어요. 제로카피 버퍼와 비동기 실행으로 카메라·오디오 파이프라인이 추가 복사 없이 GPU에 데이터를 넘길 수 있어요.
- **하나의 API로 NPU 가속**: CPU·GPU에서 쓰는 CompiledModel 코드로 여러 칩 제조사의 NPU도 겨냥할 수 있어요. 알려진 칩은 미리 컴파일(AOT)하고, 제조사가 지원하면 기기에서 실행 중에 컴파일(JIT)할 수도 있어요.

### 더 작고 관리하기 쉬운 앱

- **기존 Interpreter 코드 유지**: LiteRT는 CPU용 Interpreter API를 포함해, 패키지만 바꾸면 기존 코드가 돌아가요. 모델 하나씩 CompiledModel로 옮기면 돼요. TensorFlow Lite 패키지는 유지보수 모드라 중요한 보안·안정성 수정만 받아요.
- **Google Play 서비스의 LiteRT**: 이제 CPU·GPU용 CompiledModel API가 포함됐어요. 전환한 앱은 구글 테스트에서 약 8MB 작아졌고, 런타임은 Play 서비스로 자동 업데이트돼요.
- **여러 플랫폼에서 같은 모델**: 같은 `.tflite` 모델이 Android, iOS, macOS, Linux, Windows, 웹, Flutter에서 돌아가요.

### 더 강력한 앱

- **LiteRT Torch**: LiteRT는 PyTorch 생태계에 속하고, ONNX 단계 없이 `torch.export`로 PyTorch 모델을 `.tflite`로 바꿔요.
- **LiteRT Quantizer**(옛 AI Edge Quantizer): 보정 데이터가 필요 없는 동적 범위 양자화부터 NPU용 전체 INT8까지 준비된 레시피로 모델을 줄여요.
- **LiteRT-LM**: 공개 가중치 LLM과 멀티모달 모델을 기기에서 돌려요. 이미지·오디오 입력, 함수 호출, 온디바이스 임베딩을 지원하고 iOS, Android, 웹, 데스크톱, IoT에서 쓸 수 있어요. Android에서 Gemma 4를 시스템 서비스로 쓰려면 Android AICore를 쓰라고 해요.

### 샘플

브라우저 샘플 갤러리에서 설치 없이 SAM 2.1 객체 분할, MoGe-2로 사진을 3D 점구름으로 바꾸기, 실시간 카메라 객체 탐지를 해 볼 수 있어요. 기기용 샘플로는 이름으로 객체 잘라내기(비전-언어 모델), Parakeet·Whisper·Qwen3-ASR 음성 인식과 음성사서함 요약, 오프라인으로 사진에 대해 말로 묻고 답하기, GPU·NPU에서 텍스트 질문에 답하는 Laya가 있어요.

### 시작하기

마이그레이션 가이드, Android Studio용 LiteRT 에이전트 스킬, LiteRT·LiteRT-LM 문서를 참고하라고 해요. 피드백은 GitHub Discussions, 버그는 GitHub Issues로 받고, 풀 리퀘스트는 TensorFlow가 아닌 LiteRT 저장소로 보내 달라고 해요.
