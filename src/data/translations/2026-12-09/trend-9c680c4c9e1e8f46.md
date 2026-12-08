---
id: trend-9c680c4c9e1e8f46
title: "Show GN: evalship - 프로덕션 AI 호출 모니터링과 PR마다 확인하는 LLM eval"
sourceUrl: https://evalship.com/
summary: "evalship은 프로덕션 AI 호출을 추적해 과장 답변·도구 실패 같은 문제를 표시하고, 기존 eval 테스트의 허점을 찾아 PR마다 깨진 eval을 알려 주는 서비스예요. 무료 플랜부터 있고 모든 기능은 전 요금제에 들어 있어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-09
---

### 무엇인가

evalship은 AI 기능을 출시하는 팀을 위한 모니터링·eval 서비스예요. Monitor, Test, Optimize 세 부분으로 나뉘어요. 만든 사람은 nommer.ai와 criticaster.com을 만든 Garm Lucassen이고, 전문 데이터 과학 도구 대신 AI 호출을 한눈에 보는 단순한 화면을 원해서 만들었다고 해요.

### Monitor: 프로덕션 관측

- 앱이 프로덕션에서 하는 AI 호출을 모두 추적하고, 과장된 약속, 불만스러운 사용자, 실패한 검사, 도구 실패 같은 문제를 목록으로 보여 줘요.
- 표시된 문제는 코딩 에이전트에게 넘겨 고치게 하거나, 트레이스를 단계별로 열어 볼 수 있어요.
- 데모에서는 송장 요약이 "자동이체로 결제될 것"이라고 말한 사례를 과장 약속으로 잡아내요.

### Test: eval 검토와 PR 검사

- 코딩 에이전트가 자주 써 두는 기존 eval 테스트를 검토해 허점을 찾고, 테스트가 없는 프롬프트에는 새로 써 줘요.
- 데모는 테스트 43개에서 허점 3개를 찾아요. 날짜 가중치 버그로 틀린 마감일이 통과하는 문제, 빈 필드를 비워 두는지 확인하는 eval이 없는 문제, judge 오류가 1.0점으로 매겨져 깨진 judge가 초록색으로 보이는 문제예요.
- 허점마다 코딩 에이전트용 수정 지시가 붙고, 수정은 PR로 올라가 evalship이 확인해요.
- PR마다 테스트되지 않은 AI 호출이나 eval을 깨는 변경을 알려 줘요. 데모 PR에서는 eval 두 개가 main의 약 0.95에서 0.2 정도로 떨어진 것을 보여 줘요. eval을 깨는 병합을 막을 수도 있어요.

### Optimize

프롬프트와 모델 변경을 사용자 컴퓨터에서 시험해 어떤 변경이 얼마나 나은지 알려 준다고 해요. 페이지에 자세한 설명은 많지 않아요.

### 연동과 설정

- pytest, Vitest, Jest, promptfoo, Langfuse, Braintrust, LangSmith와 함께 쓸 수 있어요.
- OpenRouter, OpenTelemetry, 또는 코드 한 줄로 연결해요.
- Claude Code, Codex, Cursor, GitHub Copilot 같은 코딩 에이전트에게 설정 문서를 실행하라고 시키는 방식으로 설치해요.

### 요금

- Free(0달러): 사용자 2명, 비공개 저장소 1개, 월 25만 이벤트, eval 기록 30일
- Pro(월 29달러, 연 290달러): 사용자·저장소 무제한, 월 100만 이벤트, 기록 1년, 우선 이메일 지원
- Business(월 99달러, 연 990달러): 월 500만 이벤트, 기록 2년, 공유 Slack 채널

모든 기능이 모든 요금제에 들어 있고 한도와 지원만 달라요. 페이지의 대시보드·PR 보고서는 시연용 예시예요.
