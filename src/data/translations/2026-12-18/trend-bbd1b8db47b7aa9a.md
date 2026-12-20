---
id: trend-bbd1b8db47b7aa9a
title: "Fine-Tune NVIDIA Nemotron 3.5 Decision with PyTorch"
titleKo: "PyTorch로 NVIDIA Nemotron 3.5 Decision 미세조정하기"
sourceUrl: https://developer.nvidia.com/blog/fine-tune-nvidia-nemotron-3-5-decision-with-pytorch
summary: "NVIDIA가 8B 결정 모델 Nemotron 3.5 Decision을 PyTorch로 미세조정하는 방법을 공개했어요. 금융 헤드라인 35개 사건 분류에서 1에폭 학습만으로 정확도가 54.9%에서 91%대로 올랐고, GB200 트레이 하나로 2시간 안에 끝났어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

NVIDIA 기술 블로그 글(2026년 12월 17일, Lavinia Ghita·Dhruv Desai) 전문을 읽고 정리했어요.

### Nemotron 3.5 Decision이란

분야마다 자기만의 분류 기준이 필요해요. 예를 들어 금융 뉴스는 실적 서프라이즈, 가이던스 수정, 사이버보안 사고 같은 사건으로 나눠야 연구에 쓸 수 있어요. Nemotron 3.5 Decision은 공개된 80억 파라미터 모델로, 맥락·질문·후보 결과 설명을 넣으면 한 번의 순전파(forward pass)로 각 결과의 확률을 돌려줘요. 라벨 붙은 예시로 미세조정하면 내 분류 체계에 맞출 수 있어요.

이 글은 금융 사건 태깅을 예로 PyTorch 레시피를 보여 줘요. 정답 라벨은 더 큰 모델인 Nemotron 3 Super가 만들었기 때문에, 큰 모델의 판단을 8B 모델로 증류하는 레시피이기도 해요.

### 준비물과 데이터

- BF16을 지원하는 NVIDIA GPU, Nemotron 3.5 Decision 체크포인트, `AutoModelForDecision`이 있는 Transformers 5.24.1
- 데이터는 합성 금융 헤드라인 데이터셋 FinHeadlineMix의 일부예요. 35개 사건 분류에는 Earnings Surprise, Guidance Revision, Credit Rating Action, Cybersecurity Incident, OTHER 등이 있어요.
- 학습 189,990개, 검증 10,000개, 테스트 10,151개 헤드라인을 썼어요.

절차는 `taxonomy.json`에 질문과 사건 설명을 정의하고, 헤드라인과 라벨(`[[acquisition]]`처럼 이중 괄호)을 채팅 JSONL로 저장한 뒤 `convert_chat.py`로 변환하는 식이에요. `split_data.py`로 층화 분할을 하고, 미세조정 전 모델로 기준 성능을 먼저 재요.

### LoRA와 전체 미세조정

두 방식 모두 `finetune_fsdp2.py`를 진입점으로 같은 PyTorch 학습 루프를 써요.

- **LoRA**: 기본 가중치는 고정하고 어텐션·피드포워드에 저랭크 업데이트를 학습해요. 학습률과 어댑터 랭크가 중요했고 AdamW 베타 값은 영향이 거의 없었어요. 학습률 3e-4, 랭크 32/알파 64, DDP 사용.
- **전체 미세조정**: 트랜스포머 블록과 마지막 정규화 층을 학습하고, 토큰 임베딩과 출력 헤드는 고정해요. 학습률 5e-6, FSDP2 그룹 스케줄 사용.

둘 다 전역 배치 768, 1에폭 248스텝이었고, GB200 NVL72 컴퓨트 트레이 하나(Blackwell GPU 4개)에서 LoRA는 1시간 56분 44초, 전체 미세조정은 1시간 36분 58초 걸렸어요. 글은 "학습 파라미터가 적다고 꼭 빠른 건 아니다"라며, LoRA는 메모리를 덜 쓰지만 어댑터 연산이 더해진다고 설명해요. 한 에폭의 전체 입력은 프롬프트와 35개 클래스 설명을 포함해 2억 6230만 토큰이었어요.

### 결과

| 버전 | 정확도 | Macro F1 | NLL | ECE |
|---|---|---|---|---|
| 미세조정 전 | 54.90% | 54.96% | 2.9196 | 39.91% |
| LoRA 후 | 91.80% | 80.92% | 0.2067 | 0.54% |
| 전체 미세조정 후 | 91.63% | 81.35% | 0.2080 | 0.48% |

보정 오차(ECE)가 크게 줄어 확신도가 실제 정확도에 훨씬 가까워졌어요. 다만 이 점수는 모델이 만든 참조 라벨과의 일치도라는 점을 글이 함께 밝혀요.

### 다음 단계

공개 레시피를 내 분류 체계에 적용하거나, NeMo 프레임워크를 선호하면 NeMo AutoModel 레시피를 쓸 수 있어요. 문서 관련성, 감성, 입장 분류 같은 다른 정량 리서치 판단에도 같은 흐름을 적용해 보라고 권해요.
