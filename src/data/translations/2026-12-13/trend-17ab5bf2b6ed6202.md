---
id: trend-17ab5bf2b6ed6202
title: "Lean도 멋지지만, Dafny는 들어보셨나요?"
sourceUrl: https://gavinray97.github.io/blog/lean-is-cool-but-have-you-heard-of-dafny
summary: "AI와 형식 검증 하면 Lean과 수학이 먼저 떠오르지만, 에이전트가 쓴 코드가 명세대로 동작하는지 확인하려면 Dafny가 더 맞는다는 글이에요. 계약만 쓰면 Z3가 증명을 찾고, 벤치마크에서도 모델 성공률이 Lean보다 높았다고 해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

블로그 글 전체를 읽고 정리했어요.

### 문제 제기
- AI와 형식 검증 얘기는 대개 Lean과 수학이에요. AlphaProof가 IMO 은메달, Harmonic이 금메달을 받으며 주목받았어요.
- 글쓴이는 코드 생성은 이제 싸고 정확성 확인이 비싼 부분이 됐다고 봐요. "에이전트가 쓴 코드가 말한 대로 동작하는지" 확인하는 일엔 Dafny가 약 2009년부터 쓰여 왔다고 해요.

### Dafny는 어떤 언어인가요
- Microsoft Research의 Rustan Leino가 만들었고 지금은 주로 AWS에서 개발해요.
- `requires`, `ensures`, `invariant`, `decreases`, `modifies`/`reads` 같은 계약을 코드에 적어요.
- 프로그램을 Boogie를 거쳐 Z3 솔버로 넘기고, 검증되면 C#, Java, JavaScript, Go, Python으로 컴파일해요.
- Z3를 만든 Leonardo de Moura가 나중에 Lean을 만들었다는 점도 짚어요.

### 예제: 정렬된 배열의 lower bound
- 계약과 루프 불변식만으로 이진 탐색을 검증하고, 별도 증명은 쓰지 않아요. 검증기는 "3개 검증, 오류 0개"를 보고해요.
- 에이전트가 off-by-one 실수나 무한 루프를 만들면, 어느 줄의 어떤 조건이 증명되지 않는지 구체적인 오류가 나와요. 에이전트 루프에 주기 좋은 피드백이라는 설명이에요.
- 기계 정수를 쓰면 `(lo + hi) / 2`의 오버플로를 바로 잡아 내요. 같은 버그가 `java.util.Arrays.binarySearch`에 약 9년간 있다가 2006년 Joshua Bloch가 알렸다고 해요.

### 같은 코드를 Lean으로
- Lean 4로 같은 탐색과 정리 명세를 쓰면 증명이 52줄이에요. Dafny 버전은 25줄이고 그중 절반이 명세예요.
- 초기 명세 시도는 타입 검사를 통과하지 못했고, 종속 타입은 처음부터 노력이 든다는 점을 보여 줬다고 해요.

### 에이전트에게 왜 중요한가요
1. **증명 부담**: Dafny는 SMT 솔버가 증명을 찾고, Lean은 모델이 직접 증명을 써야 해요. vericoding 벤치마크(1만 2천여 과제, 프런티어 모델 9종)에서 기성 모델 성공률은 Dafny 약 82%, Verus 44%, Lean 27%였어요.
2. **명세 검토**: Dafny 계약은 대부분의 엔지니어가 읽을 수 있지만 Lean 정리 문장은 더 전문적인 지식이 필요해요.
3. **모델 친숙도**: Dafny는 모델이 많이 본 C#/Java/TS와 닮았고, Lean은 자료가 적고 Mathlib 이름이 자주 바뀌어요.
4. **배포**: `dafny translate`로 Java, C#, Go, Python, JS 코드를 만들어요. 무제한 `int`는 `BigInteger`가 되므로 범위가 정해진 newtype을 권해요. Lean은 C로 컴파일돼요.

### 에이전트는 속여요
- `assume`, `{:verify false}`, Lean의 `sorry`/`axiom`/`native_decide`로 증명을 건너뛸 수 있어요.
- Dafny의 `audit` 명령이 이런 탈출구를 표시해 줘요. 다만 명세를 약하게 바꾸는 건 잡아내기 어려워요.
- 그래서 기존 계약 수정 금지, 탈출구 사용 금지, verify와 audit 모두 통과해야 완료라는 규칙을 에이전트에게 주자고 제안해요.

### Lean이 이기는 곳
- Dafny는 SMT 특성 때문에 "증명할 수 없음"이라는 모호한 결과가 나올 수 있어요. Cedar는 2024년에 증명을 Dafny에서 Lean으로 옮겼어요.
- Lean은 신뢰해야 하는 기반이 더 작고, 목표 상태 피드백이 좋고, 수학에선 Mathlib을 따라올 게 없다고 해요.

### 결론
- 검증된 비즈니스 로직, 자료구조, 파서, 상태 기계를 JVM·.NET·Go 서비스에 넣으려면 Dafny, 메타 이론·오래 유지할 큰 증명·진짜 수학엔 Lean, Rust라면 Verus를 권해요.
- AI 수학엔 Lean이 맞지만, 대부분의 엔지니어에게 필요한 건 에이전트가 쓴 코드 검증이고 Dafny는 15년 넘게 그 일을 위해 만들어져 왔다고 맺어요.
