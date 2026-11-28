---
id: trend-db6febab47ac40bf
title: "How to Optimize NVFP4 Attention on NVIDIA RTX Blackwell Through Register Recycling"
sourceUrl: https://developer.nvidia.com/blog/how-to-optimize-nvfp4-attention-on-nvidia-rtx-blackwell-through-register-recycling
summary: "NVIDIA가 RTX PRO 6000 Blackwell(SM120)에서 NVFP4 어텐션을 빠르게 하는 '레지스터 재활용' 스케줄을 소개했어요. 점수 타일을 N64 두 칸으로 나눠 다음 타일 QK를 겹쳐 실행해 커널 지연을 최대 1.64배 줄였고, Reactor 실서비스에서 종단 지연이 최대 15.34% 감소했어요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

NVIDIA 기술 블로그에 아타르바 조시(Atharva Joshi)가 2026년 11월 25일 올린 튜토리얼이에요. 긴 의사코드와 측정 표는 핵심만 추렸어요.

### 문제: RTX Blackwell에서는 어텐션이 MMA에 묶여요
월드 파운데이션 모델을 서빙할 때 긴 시퀀스 때문에 어텐션이 큰 병목이 돼요. Hopper와 Blackwell 데이터센터 GPU에서는 FlashAttention3·4가 스레드 블록 안에서 MMA(행렬 곱-누산)와 softmax를 겹쳐 성능을 높이지만, 텐서 코어 구조가 다른 RTX PRO 6000 Blackwell(SM120)에는 그대로 쓸 수 없어요. 데이터센터 GPU는 softmax가 병목인 반면, RTX Blackwell은 BF16 matmul 처리량이 낮아 BF16 어텐션이 MMA에 묶여요. Blackwell에서 도입된 NVFP4는 하드웨어 가속 4비트 행렬 곱으로 더 높은 TFLOP/s를 내므로 BF16 이상의 속도를 낼 기회가 있어요.

### SageAttention3
SageAttention3는 SM120용 네이티브 NVFP4 어텐션으로, QK와 PV 두 행렬 곱을 모두 NVFP4로 해요. 핵심은 P에 대한 2단계 스케일링이에요. softmax 출력은 [0, 1] 좁은 범위라 NVFP4 동적 범위를 덜 써서 정확도가 떨어질 수 있는데, 먼저 값을 정규화해 범위를 다 쓰게 한 뒤 양자화해요.

기존 CTA 설계는 생산자 워프 4개와 소비자 워프 8개를 쓰고, N128 타일마다 QK → softmax·확률 양자화 → PV를 순서대로 실행해요. PTX 명령의 OMMA는 m16n8k64로 제한돼 k=128을 덮으려면 MMA 두 번이 필요하고, 동기 실행이라 softmax·스케일링·양자화 동안 텐서 코어가 비어요. 레지스터도 생산자 3,072개, 소비자 59,392개로 SM 용량의 약 95.3%를 써서 점수 타일을 하나 더 둘 여유가 거의 없어요.

### 최적화: 레지스터 재활용
- 워프 구성과 N128 K/V 타일 로드는 그대로 두고, 각 N128 점수 타일을 N64 두 반쪽으로 나눠 별도 레지스터 슬롯에 둬요.
- 한쪽 반이 지수화·NVFP4 양자화되면 그 점수 레지스터는 더 이상 필요 없으므로, 거기에 다음 타일의 해당 QK 반쪽을 계산해요.
- 그래서 다음 타일의 QK가 현재 타일의 남은 softmax·양자화·PV와 겹쳐 실행돼요. 온라인 softmax 상태는 여전히 N128 타일 전체 기준으로 갱신해요.
- 두 번째 전체 점수 버퍼를 할당하지 않고도 텐서 코어 유휴 시간을 줄이는 게 핵심이에요.

### 결과
Reactor가 96GB RTX PRO 6000 Blackwell Server Edition에서 측정했어요.
- **커널 단독**: 같은 입력으로 비교했을 때 1.17~1.64배 빨라졌어요. LongLive 7,040토큰은 1.18~1.19배, 합성 8,192토큰 causal이 1.64배로 가장 컸어요(배치 1, 헤드 24, 헤드 차원 128).
- **종단 추론**: Reactor는 이 커널을 프로덕션 서빙 스택에 넣어 실제 고객 트래픽을 처리했어요. BF16 대비 지연 감소는 OmniDreams 약 14.8~15.34%, LongLive 약 6.5~6.7%, Helios 1.1~1.8%, Cosmos 3 Nano Policy Droid(파일럿) 1.70%였어요. NVFP4는 표에 명시된 어텐션에만 쓰고 나머지 어텐션과 가중치는 BF16이에요.

### 시작하기
핵심 최적화는 FlashInfer main 브랜치에 병합됐어요. 서브모듈과 함께 클론해 소스 설치 가이드를 따르고, SM120 NVFP4 어텐션 API를 모델에 넣은 뒤 BF16 기준선과 종단 지연·출력 품질을 비교하라고 권해요.
