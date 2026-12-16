---
id: trend-f54c1422ebcfbbb9
title: "Gemini Titanium"
titleKo: "구글, 사이버 방어 전용 최상위 모델 'Gemini Titanium' 공개"
sourceUrl: https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-titanium-frontier-cyber-defense
summary: "구글이 사이버 방어 전용 모델 Gemini Titanium을 공개했어요. Chrome 코드에서 처음 알려지는 취약점 140개를 찾았고, 엄격한 심사를 거친 파트너만 쓰는 Fairwind Beacon 등급으로 제공돼요. API 가격은 입력 100만 토큰당 6달러, 출력 30달러예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

구글 블로그(2026년 12월 16일, Google DeepMind의 Raluca Ada Popa) 글 전체를 읽고 정리했어요.

### 어떤 모델인가요

AI를 이용한 사이버 공격이 늘자 구글이 사이버 방어 전용 최상위 모델 Gemini Titanium을 내놨어요. 공격자가 에이전트로 공격을 자동화하는 상황에서, 범용 모델이 안전하게 제공할 수 있는 수준을 넘어선 보안 테스트 성능을 목표로 했다고 해요. 신뢰할 수 있는 방어자를 위한 Fairwind 프로그램 안에 새로 만든 Fairwind Beacon 등급으로, 추가 심사를 통과한 파트너에게만 제공돼요.

### 구글 안팎에서 써 본 결과

- **Chrome**: 자동 취약점 탐지·패치 에이전트 CodeMender로 Chromium C++ 코드에 시험했더니, 같은 급 경쟁 모델보다 검증된 취약점을 5배 더 찾았고 그중 140개는 처음 알려지는 것이었어요. 패치 품질은 97% 넘는 경우에서 다른 선도 모델보다 나았어요.
- **Wiz**: AI 침투 테스트 도구 Red Agent에서, 이전 에이전트가 370시간 넘게 돌려도 치명적 결함을 못 찾던 대상에서 15분 만에 인증 없는 클라우드 접근 경로를 찾아냈어요.
- **Mandiant**: 단독 프로그램을 바이트 단위로 약 99.05% 복원했고(이전 사이버 모델은 1% 미만), 취약점 37개가 있는 9대 규모 시험망에서 알려진 권한 상승 경로를 2시간 안에 모두 찾았어요.
- **Google SecOps**: 실제 고객 경보 기준 정확도 85.2%, 근본 원인 분석 79.9%를 기록했고 이전 최고 모델보다 2.3배 넘게 빨랐어요.
- 연구자 다섯 팀에게 48시간 동안 맡겼더니 인터넷 핵심 시스템에서 제로데이 100건 넘게 찾아냈고, 모두 책임 있는 공개 절차를 밟고 있어요.

CrowdStrike, Palo Alto Networks, Fortinet, SentinelOne, Zscaler, Snowflake 같은 파트너도 방어·레드팀 업무에 시험했다고 해요.

### 벤치마크 성적

- SEC-bench Pro(취약점 발견) pass@1 92.2%
- ExploitBench PLUS에서 Chrome 임의 코드 실행 성공 63.5%
- 침투 테스트에서 Gemini 4 Neon보다 14.6%포인트 향상
- SRE-Bench(리버스 엔지니어링) 성공률 99.2%
- PostExploitBench 공개 순위 1위, 도구 호출은 Neon보다 40% 적음
- AI 레드팀 평가에서 프롬프트 인젝션 공격 성공률 65.3%, 사이버 탈옥 58.4%

### 안전장치와 제공 방식

접근은 심사를 통과한 기관으로 제한되고, 화학·생물·방사능·핵(CBRN) 위해 차단과 증류 방지 장치는 항상 켜져 있어요. 프롬프트 인젝션 방어도 강화해 Gray Swan 벤치마크 2.0에서 공격 성공률 0.3%(Neon은 2.3%)를 기록했어요. 가격은 입력 100만 토큰당 6달러, 출력 100만 토큰당 30달러이고, 앞으로 몇 주 안에 CodeMender에서도 쓸 수 있게 될 예정이에요.
