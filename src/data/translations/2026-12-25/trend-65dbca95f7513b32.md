---
id: trend-65dbca95f7513b32
title: "Neutrino-2: Frontier 26B Reasoning in 4.8 GB"
titleKo: "Neutrino-2: 26B급 추론 모델을 4.8GB에 담았어요"
sourceUrl: https://www.fermionresearch.com/research/neutrino-2
summary: "Fermion Research가 26.4B 파라미터 루프형 추론 모델을 4.8GB로 압축한 Neutrino-2를 공개했어요. 9개 벤치마크에서 원본 정확도의 98.8%를 유지하고, 팬리스 M5 MacBook Air에서 초당 102.1토큰을 낸다고 해요. 수치는 모두 회사 발표예요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-25
---

Fermion Research가 공개한 Neutrino-2 발표 페이지를 옮겼어요. 아래 수치는 대부분 회사가 직접 측정·발표한 것이고, 일부 비교는 자체 벤치마크 환경이나 다른 회사가 발표한 수치를 썼다고 각주에 밝히고 있어요.

### 모델 개요
- Neutrino-2는 26.4B 파라미터의 루프형(looped) 추론 모델을 4.8GB로 압축한 모델이에요. 16비트 가중치보다 약 11배 작아요.
- 기반 모델은 Thinking Machines Lab의 Inkling-2-Mini예요.
- 9개 벤치마크 평균에서 19.5GB 공식 릴리스 정확도의 98.8%를 유지했다고 해요.
- GB당 MMLU-Pro+GPQA 점수 16.8점으로, 공개 모델 중 가장 높은 '밀도'라고 주장해요.

### 벤치마크 결과
| 벤치마크 | Neutrino-2 (4.8GB) | 공식 릴리스 (19.5GB) | 유지율 |
|---|---|---|---|
| MATH-500 | 98.40% | 98.40% | 100.00% |
| GSM8K | 96.36% | 96.44% | 99.92% |
| HumanEval+ | 93.29% | 92.68% | 100.66% |
| MGSM (11개 언어) | 89.78% | 89.38% | 100.45% |
| IFEval (strict) | 89.65% | 92.98% | 96.42% |
| MMLU-Pro | 82.20% | 84.05% | 97.80% |
| GPQA-Diamond | 78.79% | 85.61% | 92.03% |
| BFCL | 78.06% | 76.13% | 102.54% |
| MBPP+ | 76.19% | 76.46% | 99.65% |
| 평균 | 86.97% | 88.01% | 98.82% |

MATH-500에서는 공식 릴리스와 같고, HumanEval+·BFCL·MGSM에서는 오히려 앞섰다고 해요. 11,689개 프롬프트에서 반복 루프가 한 번도 없었다고도 밝혔어요. 16비트 Qwen4-35B-A3B(113.6GB)와 비교하면 평균 87.0% 대 86.4%로 앞서고, IFEval·MBPP+·HumanEval+에서는 앞서지만 MMLU-Pro·GPQA-Diamond·MGSM에서는 뒤진다고 해요. 2비트 미만 경쟁 모델(Majorana-1, LookAtMyQuant v4, Bonsai 2.5, Loyal)과 Mistral-Large-3 675B 같은 큰 공개 모델과의 비교도 자체 표로 실었어요.

### 속도
- 팬리스 16GB Apple M5 MacBook Air에서 131MB 추측 디코딩(드래프트) 헤드를 쓰면 지속 처리량이 초당 102.1토큰이에요. 수학 문제에서는 80.5토큰, 단일 스텝 최고치는 150토큰이에요.
- 드래프트 헤드 없이 초당 44.4토큰, GPU를 쓰지 않고 CPU만으로 17.3토큰이 나온다고 해요.
- 같은 기기에서 Bonsai 2.5 27B(초당 16.2토큰) 등 경쟁 모델을 각자의 Metal 런타임 기준으로 앞선다고 해요.
- NVIDIA H100 한 장에서 배치 288로 돌리면 초당 2,073토큰이고 GPU 메모리는 78GiB를 써요.

### 방법
- 일반적인 저비트 포맷은 네트워크 일부를 4~8비트로 남겨 두는데, Neutrino-2는 이를 피했다고 해요.
- Apple Metal 4, ARM64 NEON, CUDA(SM80/89/90)용 2비트 미만 융합 커널을 직접 만들었어요.
- 드래프트 헤드는 모델 크기의 2.7%인 131MB이고, Neutrino-2가 생성한 1억 6,500만 토큰 이상으로 학습했어요.
- 새 KV 캐시 압축 기법 Fermion-KV로 131,072토큰 전체 컨텍스트가 16GB MacBook Air에서 총 6.3GB RAM(캐시 0.85GB)에 들어간다고 해요.

### 공개 범위와 라이선스
- 가중치는 Hugging Face에 Fermion Community License 1.1로 공개됐어요. 연구·교육·개인 용도는 무료이고, 매출과 투자금이 100만 달러 미만인 회사는 등록 후 무료예요. 그보다 큰 회사는 상용 라이선스가 필요해요.
- Fermion Collider CLI는 Apache-2.0이고, `pip install -U fermion-research`로 Apple 실리콘이나 NVIDIA GPU가 있는 리눅스에 설치할 수 있어요.
- 더 빠른 독점 커널은 라이선스 계약으로만 제공한다고 해요.
- 앞으로 Hopper CUDA·vLLM을 지원하는 Fermion-KV 단독 기술 공개와, 맞춤 후학습용 'Neutrino-2 Forge'를 내놓을 예정이라고 해요.
