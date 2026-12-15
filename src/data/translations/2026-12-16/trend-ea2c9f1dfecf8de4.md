---
id: trend-ea2c9f1dfecf8de4
title: "Alpöge–Anonymous–Claude의 Lean 증명 검증"
titleKo: "Alpöge–Anonymous–Claude Lean 증명 검증 결과"
sourceUrl: https://math.mit.edu/~drew/alpoge-anon-claude/index.html
summary: "MIT의 Andrew Sutherland가 Claude Code로 15개 Lean 프로젝트(약 10만 모듈, 1,458만 줄)를 독립 검증했어요. Alpöge가 공개한 41개 명제가 모두 증명됐고 실패는 0건이며, 증명은 Lean의 표준 공리 세 개에만 의존해요. 명제가 의도한 뜻을 제대로 담았는지는 별개 문제라고 밝혀요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-16
---

### 검증 개요
- MIT의 Andrew Sutherland가 Claude Code를 이용해 검증을 진행했어요. 페이지는 2026년 12월 14일 마지막으로 갱신됐고, 모든 검사가 끝났어요.
- 2026년 12월 12일에 받은 Lean 프로젝트 15개를, Alpöge가 12월 7일 공개한 명제 41개와 대조했어요.
- 규모는 Mathlib 위에 세운 15개 프로젝트, 100,327개 모듈, 14,577,554줄의 Lean 코드예요.
- 명제 파일과 함께 로그·입력·내보내기 해시를 담은 타임스탬프 기록(12월 13일)도 공개했어요.

### 검증 결과
- 공개된 41개 명제가 모두 증명됐어요. 각 명제마다 공개된 명제와 일치하는 정리가 하나 이상 있고, 15개 명제는 이름 붙은 부분 명제들로 나뉘어 증명됐어요.
- 41개 모두 끝난 검사를 전부 통과했고, 실패는 0건이에요.
- 모든 증명은 Lean의 표준 공리 세 개에만 의존하고, Lean 커널이 각 증명을 받아들였어요.
- 일부 검사기는 단계 예산, 재귀 깊이, 스택 깊이 같은 자체 한도에 걸렸지만, 이는 증명을 거부한 것이 아니에요.

### 프로젝트별 상세
- **project-01**: BombieriLangConjecture, LangSilvermanConjecture, ShafarevichVarieties, SzpiroConjectureSharp, TorsionConjecture. 13,128모듈, 1,881,892줄. 모두 통과했고 일부 검사기가 한도에 걸렸어요.
- **project-02**: AbcInequalityRelative, BogomolovMiyaokaYau, EffectiveFaltings, EffectiveShafarevich, SharpMordellConjecture. 11,457모듈, 1,642,299줄. 모두 통과했고 일부 한도에 걸렸어요.
- **project-03**: EffectiveMordell, ErdosSzemeredi, SkolemProblem 등 9개. 8,042모듈, 1,145,984줄. 모두 통과했고 일부 한도에 걸렸어요.
- **project-04**: BombieriLangHeights, SerreUniformityQuestion 등 4개. 7,805모듈, 1,177,318줄. 모두 통과했고 일부 한도에 걸렸어요.
- **project-05**: BombieriLangConjecture, FueterPolyaConjecture, SzpiroConjecture 등 5개. 7,091모듈, 1,044,785줄. 모두 통과했고 일부 한도에 걸렸어요.
- **project-06**: EffectiveMordellSharp, SerreUniformityQuestion, VojtaConjecture. 6,152모듈, 798,334줄. 모두 통과했고 일부 한도에 걸렸어요.
- **project-07**: FueterPolyaConjecture, PolynomialValues, SerreUniformityQuestion. 4,786모듈, 641,398줄. 모든 검사를 통과했어요.
- **project-08**: SerreUniformityQuestion, UniformMordellCount, UniformMordellCountSharp. 4,666모듈, 651,470줄. 모두 통과했고 일부 한도에 걸렸어요.
- **project-09**: BombieriLangHeights. 4,235모듈, 638,836줄. 모두 통과했고 일부 한도에 걸렸어요.
- **project-10**: SzpiroConjecture, SzpiroConjectureSharp. 4,076모듈, 547,411줄. 모든 검사를 통과했어요.
- **project-11**: AbcInequalityRationals, EffectiveRoth, MordellPlaneCurves 등 5개. 3,434모듈, 482,641줄. 모두 통과했고 일부 한도에 걸렸어요.
- **project-12**: FourTermEquation. 3,282모듈, 623,016줄. 모든 검사를 통과했어요.
- **project-13**: AbcInequalityFields, AbcInequalityRelative. 3,175모듈, 499,037줄. 모든 검사를 통과했어요.
- **project-zeros**: ArtinHolomorphy, DedekindConjecture, ExtendedRiemannHypothesis. 6,408모듈, 918,800줄. 모든 검사를 통과했어요.
- **project-zilber-pink**: ZilberPinkConjecture, ZilberPinkHeights. 12,590모듈, 1,884,333줄. 모든 검사를 통과했어요.

### 한계
이 검증이 보여 주는 것은 Lean이 공개된 명제들의 증명을 받아들인다는 사실까지예요. 그 명제들이 의도한 수학적 의미를 정확히 담고 있는지는 이 페이지에서 다루지 않아요. 페이지는 Alpöge와 'Anonymous'가 누구인지도 따로 설명하지 않아요.
