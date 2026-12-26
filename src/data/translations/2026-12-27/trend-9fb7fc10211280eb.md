---
id: trend-9fb7fc10211280eb
title: "modelscope/FunASR"
titleKo: "FunASR: 오프라인·스트리밍·엣지 배포용 오픈소스 음성 인식 툴킷"
sourceUrl: https://github.com/modelscope/FunASR
summary: "ModelScope의 FunASR은 음성 인식(ASR), 음성 구간 감지, 문장부호, 화자 구분, 감정·오디오 이벤트 모델을 묶은 오픈소스 툴킷이에요. 브라우저 체험, Transformers 연동, vLLM·llama.cpp 배포, OpenAI 호환·MCP 서버까지 지원해요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-27
---
### FunASR은 무엇인가요

FunASR은 오프라인, 실시간 스트리밍, 엣지 기기 배포를 모두 겨냥한 오픈소스 음성 인식 툴킷이에요. 받아쓰기(ASR)뿐 아니라 음성 구간 감지(VAD), 문장부호 복원, 화자 구분 파이프라인, 감정·오디오 이벤트 인식 모델, OpenAI 호환 서버까지 한곳에 담았어요. README는 중국어, 영어, 일본어, 한국어, 아랍어로 제공돼요.

### 새로 들어온 것

- 4초짜리 소리를 듣고 어떤 악기인지 열 가지 후보 중 순위를 매기는 작은 오디오 모델을 브라우저에서 바로 돌려 볼 수 있어요.
- MOSS-Transcribe-Diarize를 지원해서, 긴 녹음에서 받아쓰기·타임스탬프·익명 화자 라벨을 한 번에 얻을 수 있어요. 이 모델은 외부(OpenMOSS) 모델이고, FunASR은 연결 어댑터를 제공해요.
- Fun-ASR-Nano를 Hugging Face Transformers에서 공식 체크포인트로 바로 쓸 수 있게 됐어요.

### 시작하는 방법

- 브라우저: SenseVoice로 샘플이나 내 WAV·MP3 파일(5분, 32MB 이하)을 받아쓰고 TXT나 SRT 자막으로 내려받을 수 있어요. 설치도 오디오 업로드도 필요 없고, 처음 실행할 때 약 256MB를 내려받아요.
- Transformers: Transformers 5.17.0 이상에서 CPU로 Fun-ASR-Nano를 돌리는 예제가 있어요. FunASR 툴킷이나 원격 파이썬 코드는 필요 없어요.
- FunASR 툴킷: PyTorch·torchaudio를 먼저 설치한 뒤 FunASR을 설치해요. GPU를 쓰려면 드라이버에 맞는 PyTorch를 깔고 GPU가 인식되는지 확인한 다음에만 `device="cuda"`를 쓰라고 안내해요. Ascend NPU용 안내도 따로 있어요.
- 로컬 환경이 없으면 Colab 노트북으로도 체험할 수 있어요.

### 주요 모델

- Fun-ASR-Nano: 중국어, 영어, 일본어와 중국 방언·지역 억양을 다뤄요. 31개 언어용 Fun-ASR-MLT-Nano는 별개의 체크포인트라 서로 다른 모델로 봐야 해요.
- SenseVoiceSmall: CPU 우선 모델로 다섯 개 언어 받아쓰기에 감정·오디오 이벤트 태그를 붙여요. FSMN-VAD, CAM++와 묶으면 화자별 구간을 나눌 수 있는데, 이는 CAM++가 뽑은 화자 임베딩을 모아 구간에 번호를 붙이는 방식이에요. 번호는 녹음 안에서만 의미가 있고 실제 인물을 가리키지 않아요.
- 그 밖에 Paraformer 계열(오프라인·스트리밍), Qwen3-ASR, GLM-ASR-Nano, Whisper large-v3 계열과 문장부호(ct-punc)·VAD·화자 임베딩·감정 인식 부품 모델이 있어요.

### 배포와 연동

- 대량 처리: vLLM으로 Fun-ASR-Nano를 가속해 배치 처리할 수 있어요.
- API 서버: OpenAI 호환 API로 띄울 수 있고, 인증 없는 서비스는 로컬에서만 열어 두고 보안 가이드를 따르라고 해요.
- 엣지: llama.cpp·GGUF 체크포인트로 파이썬 없이 CPU·엣지 기기에서 돌릴 수 있어요. Docker, Kubernetes 템플릿도 있어요.
- AI 에이전트: Open WebUI에서 Ollama에 받아쓰기로 입력하기, Claude·Cursor용 MCP 서버, LangChain·Dify·AutoGen용 OpenAI API 연동을 제공해요. 음성 에이전트용으로는 OpenClaw 음성 메모·실시간 플러그인(실험적)과 SenseVoice 기반 speech-to-speech 연동이 소개돼요.

### 왜 FunASR인가

FunASR은 작업, 체크포인트, 실행 환경을 따로따로 고르는 툴킷이에요. 어떤 모델이나 어댑터가 지원된다고 해서 모든 서빙 백엔드에서 다 지원되는 건 아니라고 분명히 해 두었어요. 벤치마크 결과도 내 오디오와 하드웨어로 직접 재 보라고 권해요.

### 라이선스

툴킷 소스 코드는 MIT 라이선스예요. 모델 가중치는 모델마다 라이선스가 따로 있으니 각 모델 카드를 확인해야 해요.
