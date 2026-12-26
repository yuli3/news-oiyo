---
id: trend-50e16d7eaf590e3a
title: "openai/whisper"
titleKo: "OpenAI Whisper: 다국어 인식·번역·언어 식별을 한 모델로 하는 범용 음성 인식"
sourceUrl: https://github.com/openai/whisper
summary: "OpenAI가 공개한 범용 음성 인식 모델 Whisper 저장소예요. 하나의 Transformer 모델로 다국어 받아쓰기, 영어로의 음성 번역, 언어 식별을 처리하고, tiny부터 large·turbo까지 여섯 가지 크기를 MIT 라이선스로 제공해요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-27
---
### Whisper는 어떤 모델인가요

Whisper는 OpenAI가 만든 범용 음성 인식 모델이에요. 다양한 종류의 대규모 오디오 데이터로 학습했고, 한 모델이 여러 일을 함께 해요. 여러 언어의 말을 글로 받아쓰고, 말을 영어로 번역하고, 어떤 언어로 말하는지도 알아내요. 저장소에는 블로그 글, 논문, 모델 카드, Colab 예제 링크가 함께 걸려 있어요.

### 접근 방식

구조는 Transformer 기반 시퀀스-투-시퀀스 모델이에요. 다국어 음성 인식, 음성 번역, 발화 언어 식별, 음성 구간 감지(VAD) 같은 여러 작업을 한꺼번에 학습했어요. 각 작업은 디코더가 예측할 토큰 열로 표현되고, 특수 토큰이 "지금 어떤 작업인지"를 알려 주거나 분류 결과 역할을 해요. 덕분에 예전 음성 처리 파이프라인에서 여러 단계로 나뉘던 일을 모델 하나가 대신할 수 있어요.

### 설치에 필요한 것

- 개발진은 Python 3.9.9와 PyTorch 1.10.1로 학습·테스트했지만, Python 3.8~3.11과 최근 PyTorch 버전에서도 돌아가도록 만들었다고 해요.
- 빠른 토크나이저로 OpenAI의 tiktoken을 써요. 플랫폼에 맞는 미리 빌드된 패키지가 없으면 Rust 개발 환경이 필요할 수 있고, setuptools-rust 관련 오류가 나면 그 패키지를 따로 설치하면 돼요.
- `pip install -U openai-whisper`로 최신 릴리스를 받거나, GitHub 저장소에서 최신 커밋을 바로 설치할 수도 있어요.
- 오디오 처리를 위해 명령줄 도구 ffmpeg를 시스템에 따로 설치해야 해요. README에는 우분투·데비안, 아치, 맥(Homebrew), 윈도(Chocolatey·Scoop)별 설치 방법이 나와 있어요.

### 모델 크기와 속도

모델은 여섯 가지 크기가 있고, 그중 네 가지는 영어 전용 버전도 있어요. 속도는 A100에서 영어 음성을 받아쓴 기준으로 large 대비 상대값이에요.

- tiny: 3,900만 파라미터, VRAM 약 1GB, 약 10배 빠름
- base: 7,400만, 약 1GB, 약 7배
- small: 2억 4,400만, 약 2GB, 약 4배
- medium: 7억 6,900만, 약 5GB, 약 2배
- large: 15억 5,000만, 약 10GB, 기준(1배), 영어 전용 없음
- turbo: 8억 900만, 약 6GB, 약 8배, 영어 전용 없음

영어만 쓸 때는 `.en` 모델이 대체로 더 잘 맞고, 특히 tiny와 base에서 차이가 커요. small·medium으로 가면 차이가 줄어들어요. turbo는 large-v3를 최적화한 버전으로, 정확도는 거의 그대로 두고 받아쓰기 속도를 크게 높였어요. 실제 속도는 언어, 말하는 속도, 하드웨어에 따라 많이 달라질 수 있어요.

### 언어별 성능

성능은 언어에 따라 차이가 커요. README에는 Common Voice 15와 Fleurs 데이터셋으로 잰 large-v3·large-v2의 언어별 단어 오류율(WER)·문자 오류율(CER) 그래프가 실려 있고, 더 자세한 수치와 번역 BLEU 점수는 논문 부록에 있어요. 지원 언어 목록은 `tokenizer.py`에서 볼 수 있어요.

### 사용 방법

- 명령줄: `whisper 파일명 --model turbo`처럼 받아쓰고, `--language Japanese`로 원어를 지정하거나 `--task translate`로 영어 번역을 할 수 있어요. 다만 turbo는 번역용으로 학습되지 않아 번역을 시키면 원래 언어로 돌려준다고 하니, 번역에는 medium이나 large 같은 다국어 모델을 쓰라고 안내해요.
- 파이썬: `whisper.load_model("turbo")`로 모델을 불러 `transcribe()`를 부르면 텍스트가 담긴 결과가 나와요. 오디오를 30초 창으로 밀어 가며 처리해요. 더 세밀하게 다루려면 로그 멜 스펙트로그램을 만들어 `detect_language()`와 `decode()`를 직접 쓸 수도 있어요.

### 라이선스

코드와 모델 가중치 모두 MIT 라이선스로 공개돼 있어요.
