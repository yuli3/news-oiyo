---
id: trend-50e16d7eaf590e3a
title: "openai/whisper"
sourceUrl: https://github.com/openai/whisper
summary: "OpenAI의 범용 음성 인식 모델 Whisper 저장소예요. 다국어 음성 인식, 음성 번역, 언어 식별을 하나의 Transformer 모델로 처리하고, tiny부터 large·turbo까지 여섯 가지 크기를 MIT 라이선스로 제공해요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub 저장소 README를 읽고 옮겼어요.

### Whisper는 무엇인가요

Whisper는 범용 음성 인식 모델이에요. 다양한 오디오로 구성된 대규모 데이터셋으로 학습했고, 다국어 음성 인식, 음성 번역, 언어 식별을 함께 하는 멀티태스크 모델이에요.

### 접근 방식

Transformer sequence-to-sequence 모델을 다국어 음성 인식, 음성 번역, 음성 언어 식별, 음성 활동 감지 같은 여러 작업으로 학습해요. 이 작업들을 디코더가 예측할 토큰 시퀀스로 함께 표현해서, 모델 하나가 기존 음성 처리 파이프라인의 여러 단계를 대체해요. 작업 지정자나 분류 대상 역할을 하는 특수 토큰을 써요.

### 설치

학습·테스트는 Python 3.9.9와 PyTorch 1.10.1로 했지만 Python 3.8~3.11과 최신 PyTorch와도 호환될 것으로 봐요. 빠른 토크나이저로 OpenAI의 tiktoken을 써요.

```
pip install -U openai-whisper
```

저장소 최신 커밋을 바로 설치할 수도 있어요. 명령줄 도구 `ffmpeg`가 필요하고(apt, pacman, Homebrew, Chocolatey, Scoop 등으로 설치), 플랫폼에 tiktoken 사전 빌드 wheel이 없으면 Rust와 `setuptools-rust`가 필요할 수 있어요.

### 모델 크기

여섯 가지 크기가 있고 그중 네 개는 영어 전용 버전도 있어요. 상대 속도는 A100에서 영어 음성을 받아 적어 large 대비로 잰 값이고, 실제 속도는 언어·말 속도·하드웨어에 따라 크게 달라요.

| 크기 | 매개변수 | 영어 전용 | 필요 VRAM | 상대 속도 |
|---|---|---|---|---|
| tiny | 39M | tiny.en | 약 1GB | 약 10배 |
| base | 74M | base.en | 약 1GB | 약 7배 |
| small | 244M | small.en | 약 2GB | 약 4배 |
| medium | 769M | medium.en | 약 5GB | 약 2배 |
| large | 1550M | 없음 | 약 10GB | 1배 |
| turbo | 809M | 없음 | 약 6GB | 약 8배 |

영어 전용 `.en` 모델은 특히 tiny.en과 base.en에서 더 잘하고, small·medium에서는 차이가 줄어요. turbo는 large-v3를 최적화해 정확도 저하를 최소화하면서 속도를 높인 버전이에요. 언어별 성능 차이가 크며, README는 Common Voice 15와 Fleurs 기준 WER/CER 그림과 논문 부록을 안내해요.

### 사용법

명령줄에서는 `whisper audio.flac audio.mp3 audio.wav --model turbo`처럼 써요. 기본값인 turbo는 영어 받아쓰기에 좋지만 번역 학습은 안 돼 있어서, `--task translate`를 줘도 원래 언어를 돌려줘요. 비영어 음성을 영어로 번역하려면 medium이나 large 같은 다국어 모델을 써야 해요.

```
whisper japanese.wav --model medium --language Japanese --task translate
```

Python에서는 `whisper.load_model("turbo")`로 모델을 불러 `model.transcribe("audio.mp3")`를 호출해요. `transcribe()`는 파일 전체를 읽어 30초 슬라이딩 윈도우마다 자기회귀 예측을 해요. 더 낮은 수준에서는 `load_audio`, `pad_or_trim`, `log_mel_spectrogram`, `detect_language`, `decode`를 직접 쓸 수 있어요.

### 라이선스

코드와 모델 가중치는 MIT 라이선스로 공개돼 있어요. 사용 예시와 서드파티 확장은 Discussions의 Show and tell 카테고리에서 공유하도록 안내해요.
