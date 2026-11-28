---
id: trend-9c87a7d1d8cf930c
title: "Much shorter version of GRH Lean verification from Anthropic"
sourceUrl: https://github.com/lsernau/grh-lean
summary: "Anthropic 동료들과 Claude가 함께 만든, 디리클레 L-함수에 대한 일반화 리만 가설의 Lean 4 증명 단축판이 공개됐어요. 약 7만6000줄 압축판도 있지만, 기계 검사만 통과했고 수학자가 끝까지 읽은 적은 없다고 밝혔어요."
translationStatus: full
sourceShort: true
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub 저장소 README를 읽고 옮겼어요. README 자체가 짧은 편이에요.

### 무엇인가요

디리클레 L-함수에 대한 일반화 리만 가설(GRH)을 Lean 4로 증명한 연구 산출물이에요. README는 리만 가설과, 디리클레 L-함수에 대한 일반화 리만 가설의 Lean 4 증명이라고 소개해요. Mathlib 위에 만들었고 공리는 `propext`, `Classical.choice`, `Quot.sound`만 쓴다고 해요. 유지보수하지 않고 기여도 받지 않는다고 명시했어요.

증명은 Levent Alpöge가 Claude와 함께 만든 증명을 바탕으로 해요. 이 저장소는 그보다 짧은 버전으로, 작성자가 Anthropic 동료들, 그리고 Claude와 협업해 만들었다고 해요.

### 두 가지 판

- `grh/`: 읽기 쉬운 판으로 약 30만 줄이에요. `grh/GUIDE.md`부터 보라고 안내해요.
- `grh-compact/`: 같은 다섯 개 정리를 약 7만6000줄로 담은 판이에요.

각 폴더는 README가 따로 있는 독립 Lake 프로젝트예요.

### 빌드

Lean v4.35.0과 Mathlib 커밋 56a00585가 필요해요. 두 폴더 어디서든 아래 명령을 써요.

```
lake exe cache get
lake build
lake env lean scripts/PrintAxioms.lean
```

12코어, 메모리 24GB 환경에서 빌드에 1~2시간이 걸리고, Mathlib 캐시가 없으면 약 85분이 더 걸린다고 해요.

### 상태와 라이선스

이 증명은 각 폴더 README에 적힌 기계 검사만 통과했어요. 수학자가 끝까지 읽은 적은 없고, 함께 나온 논문도 없다고 분명히 밝혔어요. 라이선스는 Apache 2.0이며 저작권은 Anthropic, PBC(2026)예요.
