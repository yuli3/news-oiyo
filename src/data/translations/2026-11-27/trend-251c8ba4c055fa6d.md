---
id: trend-251c8ba4c055fa6d
title: "AMD Specific Patches for Llama.cpp"
sourceUrl: https://devnull.land/amd-specific-llama-cpp
summary: "AMD 그래픽카드 사용자에게 llama.cpp 위에 작은 패치를 얹는 llama-cpp-rdna-boosts를 추천하는 글이에요. 글쓴이 환경에서 토큰 생성은 초당 35→55, prefill은 700→1300으로 늘었고, 모델 동작을 바꿔 속도를 내는 다른 엔진들과 대비해요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

### 요약

글쓴이는 AMD 그래픽카드가 있다면 llama-cpp-rdna-boosts를 쓰라고 추천해요. 가볍고, 자기 환경에서 토큰 생성 속도가 초당 35에서 55토큰으로, prefill이 초당 700에서 1300토큰으로 늘었대요. 환경마다 다를 수 있다는 단서도 달아요.

### 맞춤형 추론 엔진의 폭증

2026년 11월 현재 맞춤형 추론 엔진이 폭발적으로 늘었다고 해요. 많은 엔진이 llama.cpp, SGLang, vLLM에서 영감을 얻었는데, 기존 엔진이 나빠서가 아니라 특정 하드웨어에 최적화되지 않은 범용 엔진이기 때문이에요. 기존 엔진 개발 속도가 느려졌다고 느끼고 LLM의 도움으로 더 빨리 움직이려는 사람들도 있대요. 예로 Strata, Basalt, RustingStrata 등을 들어요.

이런 포크들의 공통점은 이래요.

- 특정 모델이나 하드웨어에 집중해요.
- 프론티어 모델로 전체를 바이브 코딩해요.
- 더 높은 토큰 생성 속도를 쫓아요.

결과는 놀랍다고 해요. Strata는 180B 매개변수 모델 Qwen 3.8 Flash Next를 강하게 양자화해 VRAM 16GB 그래픽카드와 시스템 RAM 16GB에서 꽤 빠르게 돌린대요. 하지만 속도 경쟁이 하드웨어 최적화가 아니라 모델이 '생각하는 방식'을 바꾸는 쪽으로 흘렀다고 비판해요. 예컨대 Strata는 원래라면 시스템 RAM이나 디스크에 있는 다른 expert가 선택됐을 상황에서도 VRAM에 올라간 expert를 우선 쓰도록 한대요.

### llama-cpp-rdna-boosts

이 저장소는 고정된 llama.cpp 커밋에 적용하는 최소한의 변경 묶음이에요. 사실상 포크지만, 변경분을 새 llama.cpp 버전에 계속 다시 적용하는 방식이에요. 글쓴이가 마음에 들어한 점은 이래요.

- llama.cpp는 기여를 꼼꼼히 검토하는 안정적인 기반이에요.
- 작은 패치 묶음이라 움직이는 부분이 적어 유지보수할 게 적어요.
- 변경 내용이 문서에 정리돼 있어 어느 정도 투명해요. 다만 문서가 전부 Claude 문체라 다소 불투명하다고 덧붙여요.

### 설정 방법

ROCm 라이브러리가 있으면 직접 빌드할 수 있지만, 글쓴이는 미리 만든 이미지를 받아 podman으로 샌드박스에서 실행했어요.

```
podman pull ghcr.io/stew675/llama-cpp-rdna-boosts:server-rocm-10.1
```

실행 시 `--device /dev/kfd`, `--device /dev/dri`, `--group-add video`, 모델 폴더 볼륨 마운트 등을 넘겨요. 업그레이드는 새 이미지를 받으면 될 것 같지만 아직 해 보지 않았대요.

### 측정 결과

eGPU로 노트북에 연결한 AMD R9700에서 ukisai/Swift-1.5-Qwen3.8-27B-GGUF(Q6_K_L)를 MTP를 켜고 돌린 결과예요.

| 항목 | 이전 | 이후 |
|---|---|---|
| Prefill | 약 700 t/s | 약 1300 t/s |
| 토큰 생성 | 약 35 t/s | 약 55 t/s |

Strata류 엔진은 늘 큰 약속을 했지만 어떻게 달성했는지 불분명했다며, rdna-boosts 커뮤니티의 다음 작업을 기대한다고 맺어요. 각주에서는 AMD 패치를 얹은 vLLM 포크 vllm-radiance도 써 봤지만 빌드가 너무 번거롭고 1인 개발 용도엔 과해서 포기했다고 밝혀요.
