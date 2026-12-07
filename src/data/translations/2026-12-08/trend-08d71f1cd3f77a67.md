---
id: trend-08d71f1cd3f77a67
title: "Introducing Gemini 4 Neon"
titleKo: "Google, 코딩·분석용 중간급 모델 Gemini 4 Neon 공개"
sourceUrl: https://deepmind.google/blog/introducing-gemini-4-neon
summary: "Google이 Gemini 4 Neon을 공개했어요. Artificial Analysis 지능 지수 61점(xhigh)으로 전체 3위, 코딩 에이전트 지수 1위(58.6)이고, 가격은 입력 100만 토큰당 3달러·출력 15달러, 컨텍스트는 100만 토큰이에요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-08
---

Google 블로그 글(2026년 11월 18일, Koray Kavukcuoglu)이에요. 원래 주소는 blog.google로 연결돼요.

### 개요

Gemini 4 Neon은 소프트웨어 엔지니어링, 지식 노동, 과학 작업을 위한 프런티어급 지능과 빠른 작업 완료를 내세운 모델이에요. Artificial Analysis 지능 지수에서 61점(xhigh 사고 수준)으로 전체 3위, Vals Index 2위예요. 새 Agent Arena Index의 조종성(steerability)에서도 2위예요.

- 가격: 입력 100만 토큰당 3달러, 캐시 입력 0.15달러(95% 할인), 출력 15달러
- 컨텍스트: 100만 토큰
- 제공처: Google AI Studio의 Gemini API, Gemini for business, 유료 AI Pro·Ultra 구독자용 Google Antigravity, Pro·Ultra 구독자용 Gemini 앱

### 기업·분석·과학 업무

스프레드시트, PDF, 차트, 오디오, 영상을 한 컨텍스트에서 다뤄요. Vals Index 70.9%(2위), Legal Research Bench와 Tax Agent Bench 1위, Zapier AutomationBench 56.3%(1위), Vending-Bench 2에서 16,843달러(1위)를 기록했어요. 과학·수학에서는 Terminal-Bench Science 70.5%, RiemannBench 84.0%, HLE-Diamond 71.3%예요.

### 코딩

도구를 많이 쓰는 긴 에이전트 작업용으로 설계됐고, Antigravity에서 Hydrogen 하위 에이전트를 병렬로 지휘하는 오케스트레이터로도 쓸 수 있어요. Artificial Analysis 코딩 에이전트 지수 58.6(1위), Terminal-Bench 4.1 65.2%, FrontierCode 2.0 46.2%예요.

### 효율

사고 수준은 4단계예요. 기본값 high에서 Carbon보다 작업당 비용이 32% 낮고, 경쟁 상위 모델보다 작업당 약 50~80% 저렴하다고 해요. xhigh에서는 경쟁 모델 최고 설정보다 작업당 최소 36% 저렴해요.

### 사이버 방어와 안전

- AutoBaxBench 어려움 단계 76%, WebExploitBench v1.2 51.26%, SEC-bench Pro 90.5%, CWE-bench v2 70.7%
- 사이버용 Neon은 Fairwind Program의 신뢰된 방어자에게 며칠 안에 제공돼요.
- Terminal-Bench 4.0 거부율 1.98%, 에이전트 정직성 통과율 99.2%, 오정렬 행동 비율 0.09%

### Gemini 4 제품군에서의 위치

Carbon은 가장 어려운 장기 프로젝트, Hydrogen은 빠른 일상 작업, Neon은 그 사이에서 깊이와 효율의 균형을 맞추는 모델이에요.
