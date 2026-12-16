---
id: trend-90ab99ff58acef83
title: "Further theorems beyond the 41 dropped by Alpöge–Anon–Claude"
titleKo: "Alpöge–Anon–Claude가 공개한 41개 정리 외에 소스에 담긴 추가 정리 62개"
sourceUrl: https://math.mit.edu/~drew/alpoge-anon-claude/further/index.html
summary: "MIT Andrew Sutherland의 검증 페이지에 따르면 Alpöge–Anonymous–Claude Lean 소스는 발표된 41개 정리 외에도 62개 정리를 증명해요. 그중 60개는 Mathlib 기준 진술로 옮겨 480개 검사를 모두 통과했어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-17
---

MIT 수학과 Andrew Sutherland의 검증 페이지 'The further theorems'(2026년 12월 16일 15:38 UTC 갱신)를 읽고 정리했어요. 정리별 상세 검사 로그는 일부만 확인했어요.

### 어떤 페이지인가요
Alpöge–Anonymous–Claude가 공개한 Lean 증명을 검증하는 사이트의 한 페이지예요. 이 소스는 공식 발표된 41개 진술 외에도 62개 정리를 더 증명하고 있고, 저장소 README에 목록이 있어요. 저자들은 이것들을 결과로 발표하지는 않았어요. 페이지 갱신 시점에 모든 검사가 끝나 있었어요.

### 추가 정리는 어디에 있나요
62개 중 60개는 저장소의 `further/` 디렉터리에 각각 세 파일로 정리돼 있어요.
- 진술(statement): Mathlib만으로 쓴 진술과 필요한 정의 복사본(19~210줄)
- 과제(challenge): 아직 증명이 비어 있는 `theoremProved : X.Statement`
- 다리(bridge): 진술과 소스의 정리를 연결하는 파일로, 수학 내용은 없어요

진술의 이름과 문구는 이번 편집을 위해 정한 것이고, 원 저자들이 고른 게 아니에요.

### Artin L-함수의 조건부 정리
나머지 2개는 Artin L-함수에 관한 두 정리의 조건부 형태예요. 가정을 쓰는 데만 약 1,500줄의 정의가 필요해서, 여기서는 무조건부 형태인 `ArtinGeneralizedRiemannHypothesis`와 `ArtinRegularizedHolomorphy`만 제공해요.

### 검증 결과
60개 모두 Mathlib에 대해 진술이 컴파일되고, 다리 파일이 빌드된 프로젝트에 대해 컴파일되며, `#print axioms`에는 표준 공리 3개만 나와요. 정리마다 추가 검사 8종(con-leche·con-ron 비교, Lean 기본·paranoid 커널, nanoda, con-leche, con-ron, `lake comparator`)을 돌려 총 480개 검사가 모두 통과했어요. `DynamicalHeightGap` 등 3개 정리는 첫 실행에서 nanoda 작업 스레드가 스택 오버플로를 일으켜 단일 스레드로 `lake comparator`를 다시 돌렸어요.

### 어떤 정리들인가요
프로젝트별로 나뉘어 있어요. 예를 들어 프로젝트 01(13개)에는 사영공간의 동역학적 높이 하한(`DynamicalHeightGap`), 특성 0에서의 특이점 해소(`ResolutionOfSingularities`) 등이, 프로젝트 05(25개)에는 점근적 페르마 방정식, Goormaghtigh 방정식의 유효 유한성, 짧은 구간 안의 제곱 인수 없는 수 등이 들어 있어요. 프로젝트 12(6개)는 4항 방정식, 프로젝트 15(1개)는 상수가 명시되지 않은 abc 추측(`AbcConjecture`)이에요.

### explore 링크
각 정리 옆 'explore' 링크는 41개 진술 중 하나의 증명 파일이 그 정리를 불러오는 위치를 탐색기로 열어 줘요. `AbcConjecture`는 그 파일(프로젝트 15의 `Main.lean`)을 불러오는 증명 파일이 없어서 링크가 없어요.
