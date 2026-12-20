---
id: trend-a1cf8d66fd1be772
title: "Mistral 5 Architecture Notes"
titleKo: "Mistral 5 아키텍처 노트"
sourceUrl: https://sebastianraschka.com/blog/2026/mistral-5-architecture-notes.html
summary: "Sebastian Raschka가 Mistral 5 Flash(422B, 토큰당 24B 활성)와 Nano(95B, 7B 활성)의 구조를 정리했어요. 선형·희소 어텐션을 섞은 하이브리드와 shortcut latent MoE가 특징이에요. Flash의 AA 지능 지수는 DeepSeek V4.1 Flash와 거의 같고, DGX Spark에서 Nano는 Qwen4-35B-A3B보다 느리고 메모리도 더 많이 써요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-21
---

### 모델 출시 배경
Mistral은 DeepSeek-V4.1-Flash-1214가 공개된 지 3일 만에 Mistral 5 Flash와 Mistral 5 Nano를 내놓았어요(글 작성일 2026년 12월 18일). 두 모델 모두 저자의 LLM Architecture Gallery에 추가됐어요. Mistral은 NVIDIA의 Nemotron 팀과 함께 사전학습했고, 구조도 역시 하이브리드인 Nemotron 3.5 Super VL과 닮았어요.

### Mistral 5 Flash와 Nano 개요
- **Mistral 5 Flash**: 전체 422B 파라미터 중 토큰당 약 24B가 활성화돼요. 디코더 블록 52개 중 40개는 Gated DeltaProduct, 12개는 희소 MQA를 써요. 36개 블록에 MoE 층, 4개에 밀집 피드포워드 층이 있고 12개는 피드포워드 층이 없어요. 피드포워드 층을 따로 세면 52 + 36 + 4 = 92개 서브레이어가 돼 모델 카드 숫자와 맞아요. 그림 1에서는 비전 인코더와 다중 토큰 예측 헤드를 뺐어요.
- **Mistral 5 Nano**: 전체 95B 중 토큰당 약 7B가 활성화돼요. 디코더 블록 40개 중 28개에 shortcut latent MoE, 4개에 밀집 피드포워드 층이 있고 8개는 없어요. 그래서 40 + 28 + 4 = 72개 서브레이어예요(그림 2).

### 아키텍처 세부사항
1. **하이브리드 구조**: Nano의 40개 블록 중 8개만 소프트맥스 어텐션을, 나머지 32개는 선형 어텐션을 써요.
2. **어텐션 방식**: Nemotron은 그룹드 쿼리 어텐션(GQA)을, Mistral은 멀티 쿼리 어텐션(MQA)을 써요. MQA는 모든 쿼리 헤드가 키 헤드 하나와 값 헤드 하나를 공유하는 방식이에요.
3. **희소 어텐션**: DeepSeek Sparse Attention(DSA)에서 가져온 방식으로, 새 토큰마다 인덱서가 최대 2,048개 토큰 위치를 고르고 모든 쿼리 헤드가 이를 공유해요. 그림 3은 위치 3개, 쿼리 헤드 16개짜리 예시예요. 100만 토큰 컨텍스트를 꽉 채우면 각 쿼리 헤드는 토큰의 약 0.2%만 보지만, KV 캐시에는 모든 키와 값이 그대로 남아요.
4. **Gated DeltaProduct**: Gated DeltaNet의 변형이에요. Qwen3-Next는 토큰당 델타 규칙을 한 번 적용하지만, Mistral은 행렬을 읽기 전에 세 번 적용해 상태 전이 행렬 세 개의 곱이 돼요. 출력 RMSNorm도 출력 게이트 앞이 아니라 뒤에 있어요(그림 4). Nemotron 3.5는 이 자리에 Mamba-2를 써요.
5. **Shortcut Latent MoE**: Nemotron의 latent MoE에 shortcut을 더했어요. Flash의 라우팅 전문가는 1,536차원 공간에서 동작해요(참조 설계는 5,632). 라우터와 라우팅 전문가가 어텐션 이전의 입력을 받기 때문에, 활성 전문가 11개 중 10개가 어텐션과 병렬로 돌고 공유 전문가만 어텐션 출력을 기다려요. MoE 층마다 라우팅 전문가는 512개이고, Mistral은 토큰당 10개, Nemotron 3 Super는 22개를 골라요(그림 5).

### 성능 비교 (Artificial Analysis, 2026년 12월 17일 기준, 최대 추론 강도)
- **Intelligence Index**: Mistral 5 Flash 40.38, DeepSeek V4.1 Flash 1214 40.64, Mistral 5 Nano 35.64로, Flash와 DeepSeek은 거의 같아요(그림 6).
- 주의할 점: Terminal-Bench-Science에서 DeepSeek은 시도의 약 41%에서 컨텍스트가 바닥나 실패로 처리됐어요. 컴팩션을 쓰지 않아 실제 실력은 알 수 없다고 해요.
- **Coding Agent Index v2.1**: 자체 하네스를 쓴 DeepSeek V4.1 Flash 1214가 48.99, Mistral Vibe에서 돌린 Mistral 5 Flash가 43.07, Nano가 31.27이에요(그림 7). 차이는 6점 가까이지만 벤치마크 구성도 바뀌어 하네스 영향만 따로 떼어 보기는 어렵다고 해요.

### DGX Spark에서 돌린 Nano
llama.cpp로 텍스트 전용 GGUF(전문가 가중치 4비트 MXFP4, 백본 BF16)를 돌렸고 생성 속도는 초당 약 22토큰이었어요. 비교 대상은 Qwen4-35B-A3B(Q4_K_M)로, 20B n-gram 테이블을 SSD에 내리거나 RAM에 둔 두 경우를 쟀어요.

| 항목 | Nano | Qwen4 SSD | Qwen4 RAM |
|---|---|---|---|
| AA Intelligence Index | 35.64 | 24.71 | 24.71 |
| 로드 후 RAM(GiB) | 55.9 | 21.2 | 32.0 |
| 최대 RAM(GiB) | 56.2 | 21.8 | 32.7 |
| 512토큰 프롬프트 처리(tok/s) | 896 | 1,814 | 1,867 |
| 512토큰 생성(tok/s) | 22.2 | 54.7 | 57.5 |
| 4,096토큰 프롬프트 처리(tok/s) | 1,034 | 2,413 | 2,432 |
| 4,096토큰 생성(tok/s) | 21.9 | 54.8 | 56.8 |

- 조건: 컨텍스트 8,192토큰, FP16 KV 캐시, 추측 디코딩 없음, 256토큰 생성이에요. Nano는 프롬프트 길이마다 웜 런 한 번, Qwen4는 6회 중앙값이고 llama.cpp 빌드도 서로 달랐어요.
- 정리하면 Qwen4가 약 2.5배 빨리 생성하고 최대 RAM은 34.4GiB 적게 써요. 대신 지능 지수는 Nano가 높아요.

### 컨텍스트 길이와 메모리
Nano는 컨텍스트를 1,048,576토큰으로 잡으면 최대 77.5GiB, 8,192토큰이면 56.2GiB를 써요. 가장 긴 테스트 프롬프트는 30,720토큰이었고, 컨텍스트 32k에서 최대 RAM은 56.8GiB로 100만 토큰 설정보다 20.7GiB 적었어요. 이 절감분의 절반쯤은 KV 캐시가 작아진 덕분이고, 나머지 절반은 연산 버퍼가 줄어든 덕분이에요.
