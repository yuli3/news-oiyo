---
id: trend-e5dc847ed7e0661d
title: "The extended Riemann hypothesis"
titleKo: "확장 리만 가설: Lean 4 형식 증명 검증 현황"
sourceUrl: https://math.mit.edu/~drew/erh
summary: "MIT의 Andrew Sutherland가 OpenAI의 확장 리만 가설 Lean 4 형식화를 여러 커널로 다시 검증한 현황 페이지예요. 두 챌린지 모두 통과했지만, Lean 명제가 논문 주장과 같은 뜻인지는 이 검사로 정해지지 않는다고 밝혀요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-14
---

### 어떤 페이지인가요
MIT의 Andrew Sutherland가 만든 검증 현황 페이지로, 제목은 "The extended Riemann hypothesis: verification status"예요. OpenAI가 `openai/math` 저장소에 올린 Lean 4 형식 증명을 대상으로 해요. 검사는 Claude Code로 돌렸다고 적혀 있고, 마지막 갱신은 2026-12-12 21:00 UTC예요. 검사는 192코어 AWS 머신(AMD EPYC 9R45)에서 돌렸고, 증명 코드를 실행하는 단계는 모두 네트워크가 없는 샌드박스에서 실행했어요.

### 두 개의 챌린지
- **ExtendedRiemannHypothesis**: 챌린지 파일은 `ComparatorChallenges/ExtendedRiemannHypothesis.lean`이에요. 풀이 모듈 `OAI.NumberTheory.ExtendedRiemannHypothesis.FormalConjectures`는 import까지 합쳐 1,081개 모듈, 199,784줄이에요.
- **HeckeArtin**: 유한 개의 오일러 인자를 뺀 유한 차수 Hecke L-함수가 열린 임계띠에서 정칙이고 그 안의 영점이 임계선 위에 있다는 명제, 그리고 Artin L-함수의 임계띠 안 영점과 극이 임계선 위에 있다는 명제예요. 풀이 모듈 `...ExtendedRiemannHypothesis.Main`은 1,080개 모듈, 199,518줄이에요.

### 정의와 정리
- `IsDedekindZeta`는 함수 Z가 ℂ∖{1}에서 미분 가능하고 Re s > 1에서 Dedekind 제타 급수와 같다는 조건이에요.
- `ExtendedRiemannHypothesis K`는 그런 모든 Z에 대해 0 < Re s < 1인 영점의 실수부가 1/2라는 명제로, 수체 K마다 성립한다는 진술이에요.
- 검사 대상 정리는 `riemannHypothesis`, `generalized_riemann_hypothesis`, `extended_riemann_hypothesis`, `exists_heckeLFunction`, `exists_artinLFunction` 다섯 개예요.

### 검사 결과
- 샌드박스 빌드(Lean v4.34.1)는 210초에 끝났고 오류 0, 패닉 0이에요.
- `#print axioms`: 다섯 정리 모두 `propext`, `Classical.choice`, `Quot.sound`에만 기대요.
- 모듈별 재생: Lean 커널(`leanchecker`)이 2,008개 모듈을 모두 받아들였고(192초), lean4lean도 2,008개 모두 통과했어요(410초). 2,008개에는 같은 머신에서 빌드한 별도의 abc 증명 모듈 927개가 들어 있어요.
- 두 챌린지 모두 olean-compare, con-leche, con-ron, nanoda, Lean 기본·paranoid 커널, `lake comparator`("Your solution is okay!")를 통과했어요.

### 한계
- 내보낸 파일(exports)에 대한 번들 lean4lean 검사는 돌리지 못했어요. 페이지는 모듈별 lean4lean 재생으로 이를 대신한다고 설명해요.
- 이 검사들은 Lean 명제가 증명됐다는 것만 확인해요. 그 명제가 논문이 주장하는 내용과 같은지는 "이 검사로 정해지지 않는 별개의 문제"라고 적었어요.
