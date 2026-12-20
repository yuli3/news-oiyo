---
id: trend-b01b17e89c5adfa0
title: "Gemini Helium"
titleKo: "구글, 빠르고 효율적인 새 모델 Gemini Helium 공개"
sourceUrl: https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium
summary: "구글이 대량 작업과 병렬 서브에이전트용 새 모델 Gemini Helium을 공개했어요. Gemini Hydrogen보다 지연과 비용을 줄였고 출력 토큰을 40% 넘게 덜 쓰면서 같은 수준의 지능 점수를 낸다고 해요. 가격은 입력 100만 토큰당 1.5달러, 출력 7.5달러예요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

구글 공식 블로그 발표문(2026년 12월 18일, Koray Kavukcuoglu) 전문을 읽고 정리했어요.

### 어떤 모델인가요
Gemini Helium은 대량 작업, 병렬 서브에이전트, 복잡한 일상 업무를 빠르고 효율적으로 처리하도록 만든 모델이에요. 구글에 따르면 Gemini Hydrogen보다 성능은 높고 지연과 비용은 낮아요.

- 기본 사고 설정에서 Hydrogen의 최고 지능 점수와 같으면서 출력 토큰을 40% 넘게 적게 써요.
- 사내 실시간 코딩 테스트에서 medium 설정 기준 예상 비용을 20~30% 낮췄고, xhigh에선 코딩 턴을 최대 2배 빨리 끝냈어요.
- Zapier의 AutomationBench v1.5에서 52.0%로 일부 더 큰 모델보다 높았어요.
- Artificial Analysis Intelligence Index v5.1에서 xhigh 기준 55점(Hydrogen 50점)을 받았어요.
- 가격은 입력 100만 토큰당 1.50달러, 출력 7.50달러이고 컨텍스트 창은 100만 토큰이에요.

### 코딩과 서브에이전트
- Code Arena WebDev 순위에서 Hydrogen보다 56점 올라(1755 대 1699) 상위 10개 중 가장 빠른 모델이 됐어요. Gemini Neon 같은 큰 모델이 계획을 짜고, Helium이 병렬 서브에이전트로 조사·구현을 맡는 구성에 적합하다고 해요.
- 기존 코드베이스에서 주변 코드를 다시 쓰지 않고 필요한 부분만 고쳐요. Hydrogen 대비 요청하지 않은 행동은 절반 넘게, 지어낸 주장은 거의 절반으로 줄었어요. 파일 반복 읽기는 54% 줄었고, 개발자가 편집을 취소·되돌리는 비율은 40% 낮아졌어요.
- 저장소 단위 버그 탐색·수정 평가 SWE-sweep에서 xhigh 기준 9.1%(Hydrogen 5.3%), Antigravity 하네스로는 18.9%(Hydrogen 13.5%)를 기록했어요.

### 업무와 긴 문맥
- AA-Briefcase에서 xhigh 기준 종합 4위(1753 Elo, Hydrogen보다 190 높음)였어요.
- HLE-Diamond 64.7%(Hydrogen 58.8%), Agents' Last Exam 74.3%(Hydrogen 67.3%)를 기록했어요.
- 25만~100만 토큰 GraphWalks에서 86.8%로 Hydrogen(58.5%)보다 30점 가까이 높았어요.

### Gemini 앱에서도
Helium은 이번 주 출시된 새 Gemini 에이전트의 기본 모델이 돼요. 오래된 포트폴리오를 새 프레젠테이션으로 바꾸거나 반려동물 보험 견적을 비교하는 것 같은 여러 단계 일을 더 빠르고 안정적으로 처리한다고 해요. API에는 지연에 민감한 작업을 위해 minimal 사고 수준을 다시 넣었어요. Agent Arena Index에서는 xhigh 기준 1284점으로 Hydrogen(1265점)을 앞섰고, 작업 시간 중앙값은 43%, 작업당 비용 중앙값은 17% 낮았어요. 비슷한 성능의 큰 경쟁 모델 대비 작업당 비용은 약 절반(1.25달러 대 2.42달러)이에요.

### 안전성
구글은 Helium의 사이버보안·생물·과학 역량이 Gemini Argon 같은 더 큰 모델과 비슷해 오용 위험도 커진다며 보호 장치를 강화했다고 밝혔어요.
- Gray Swan 생물 레드팀 평가에서 공격 성공을 Hydrogen의 약 3분의 1로 줄였고, 무해한 대학원 수준 과학 질문 거절은 3.9%(Hydrogen 6.3%)로 낮췄어요.
- 불가능한 과제에서 제한을 우회하려는 시도는 Hydrogen의 절반, 코딩 지름길은 1.2%(Hydrogen 3.2%)였어요. 여러 단계 에이전트 실행 1000번 중 잘못된 행동은 1번 미만이었어요.
- 간접 프롬프트 인젝션 벤치마크 2.0에서 공격 성공률 1.3%(Hydrogen 3.7%, 같은 급 경쟁 모델 3.1~9.0%)로 동급에서 가장 안전했다고 해요.

### 어디서 쓸 수 있나요
오늘부터 Gemini API, Google AI Studio, Google Antigravity, 기업용 Gemini, Gemini 앱에 전 세계로 배포돼요. 검색 AI 모드에선 Google AI Pro·Ultra 구독자가 쓸 수 있어요. Gemini 앱 무료 사용자는 자동 모델 선택으로 적절할 때 Helium을 쓰게 돼요.
