---
id: trend-dbb4786e1e6765b8
title: "I built an LLM where Gemini 4 wrote the initial weights as code"
titleKo: "Gemini 4가 초기 가중치를 코드로 작성한 LLM을 만들었다"
sourceUrl: https://weights-as-code.pages.dev/
summary: "독립 연구자 김영성 씨가 LLM이 짠 컴파일러로 318억 토큰의 말뭉치 통계를 7.96GiB 희소 테이블로 만들고, 그 위에 1억 300만 파라미터 Transformer를 학습시킨 프리프린트를 공개했어요. 테이블 없는 기준 모델보다 perplexity가 11% 낮았고, 학습 없이 사실을 추가하는 편집 레이어도 제안했어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-01
---

원문 페이지 「A Language Model Architecture Whose Initial Weights an LLM Can Write as Code」를 읽고 옮겼어요. 독립 연구자 김영성(Youngseong Kim) 씨가 2026년 11월 Preprints에 올린 프리프린트이고, 동료 평가를 거치지 않은 자체 보고 결과예요. 코드는 GitHub(Kim-Ai-gpu/wtable-lm)에 있어요.

### 핵심 아이디어: 가중치 공간 프로그래밍

프런티어 LLM이 경사하강법에만 기대지 않고 신경망 가중치를 직접 읽고 쓰는 방식을 '가중치 공간 프로그래밍(WSP)'이라고 불러요. 이전 WSP 연구는 작은 네트워크나 기존 모델의 일부 수정에 머물렀는데, 이 연구는 LLM이 컴파일러를 작성해 언어 모델의 초기 가중치를 처음부터 만들게 했어요.

### 방법

- **컴파일러**: LLM이 짠 프로그램이 FineWeb-Edu 말뭉치 318억 토큰의 통계를 7.96GiB 크기의 희소 고정 테이블로 바꿔요. 이 테이블이 모델 저장 용량의 97% 이상을 차지하고, 경사하강 단계는 전혀 없어요. 페이지는 이 컴파일러를 "Gemini 4 Neon"이 설계했다고 적었어요.
- **학습되는 네트워크**: 고정 테이블 위에서 1억 300만(103M) 파라미터 Transformer를 경사하강법으로 학습해요. 4번째 레이어 뒤의 Engram 블록과, 출력 logit과의 게이트 융합으로 테이블을 읽어요.
- **채널**: 테이블에는 18개 채널이 있고 모두 "점수가 붙은 다음 토큰 후보 목록"이라는 같은 형식으로 답해요. n-gram 5개, skip-gram 3개, 동의어 2개, 개념 2개, 규칙 2개, 문맥 내 4개예요.

### 결과

- 같은 백본, 같은 100억 학습 토큰, GPU 1장 조건에서 FineWeb-Edu 문서 2,000개의 단어 단위 perplexity가 **46.4**로, 파라미터를 맞춘 테이블 없는 기준 모델(52.1)보다 11% 낮았어요. Kaplan 외(2020) 스케일링 법칙으로 환산하면 네트워크를 약 1.5배 키운 효과와 비슷하다고 해요.
- 재학습 없이 테이블 항목을 빈도순으로 일부만 남겨 보니, 테이블 크기가 두 배가 될 때마다 perplexity가 좋아졌고 포화 조짐은 없었어요.
- 10개 과제 평균 zero-shot 정확도는 기준 대비 1.2포인트 올랐어요.

### 학습 없는 사실 편집

WikiBigEdit의 연속 편집 1만 건에서 편집 레이어는 편집한 질문의 99.9%, 바꿔 말한 질문의 97.4%에 맞게 답했고, 무관한 답의 98.2%는 그대로 뒀어요. perplexity 변화는 0.003%, 사실 하나당 T4 GPU 1장에서 약 12ms였어요. 비교 대상인 파인튜닝과 LoRA는 편집 회상률이 최대 36.3%에 그쳤고 perplexity가 1,000을 넘었다고 해요.

작동 방식은 세 단계예요. 주어 토큰·키(답이 나와야 할 위치의 hidden state)·답 토큰을 기록으로 저장하고, 주어가 최근 64토큰 안에 그대로 있고 hidden state가 키와 코사인 유사도 0.93 이상일 때만 발동하며, 저장된 답 토큰을 현재 최고 logit보다 1.5 높게 올려요. 기록은 사람이나 LLM이 보고 고치거나 지울 수 있는 평범한 데이터예요.
