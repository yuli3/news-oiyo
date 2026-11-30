---
id: trend-5601036cdd0ab64e
title: "Google Antigravity ACP using \"custom-agent\" consumes 4x quota per token"
titleKo: "Google Antigravity ACP에서 \"custom-agent\"를 쓰면 토큰당 할당량이 4배 소모"
sourceUrl: https://github.com/google-antigravity/antigravity-cli/issues/1890
summary: "Antigravity CLI 1.5.17에서 agy acp --agent로 커스텀 에이전트를 쓰면 1.5.16보다 토큰당 Gemini 쿼터가 정확히 4배 더 소모된다는 버그 리포트예요. 기본 에이전트는 두 버전에서 소모량이 같았어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-11-30
---

### 어떤 이슈인가요

google-antigravity/antigravity-cli 저장소에 2026년 11월 26일 올라온 버그 리포트예요. 원래 제목은 "agy acp --agent <custom-agent>가 1.5.17에서 1.5.16 대비 토큰당 Gemini 쿼터를 4배 소모함"이에요. 라벨은 bug, regression issue, ACP, comp:billing/quota, comp:customizations 등이 붙어 있고, 상태는 Open(Backlog), 담당자는 아직 없어요.

### 요약

1.5.17에서 `agy acp --agent <custom-agent>`를 실행하면, 같은 에이전트·같은 모델·같은 프롬프트 기준으로 1.5.16보다 Gemini 주간(weekly) 쿼터와 5시간(5h) 쿼터가 토큰당 정확히 4.00배 더 빠지는 현상이에요. 반면 `--agent` 없이 기본 에이전트로 돌리면 두 버전의 토큰당 소모량이 같았어요. 1.5.17 릴리스 노트에는 커스텀 에이전트에 대한 배율 이야기가 없다고 해요.

### 환경

- Antigravity CLI 1.5.17 (1.5.16에서 회귀)
- Linux x86_64 (Fedora 45), bash
- 터미널 에뮬레이터 없이 headless `agy acp` stdio 클라이언트로 재현
- 개인 OAuth 요금제, Gemini 모델
- 실행마다 독립 프로세스 하나, 동시 세션 없음

### 재현 절차

1. `.git/` 폴더가 있는 빈 디렉터리에 `.agents/agents/notools-custom.md`를 만들어요. frontmatter는 `mainAgent: true`, `subagent: false`, `tools: []`, `inheritCustomizations: false`, `excludeDefaultComponents: true`이고, 본문은 짧고 직접적으로 답하라는 한 줄 프롬프트예요.
2. `AGY_CLI_DISABLE_AUTO_UPDATE=1 agy -p "/usage" --output-format json`을 두 번 연속 같은 값이 나올 때까지 실행해서 `gemini-weekly`, `gemini-5h`의 `remaining_fraction`을 기록해요.
3. 간단한 Python stdio 클라이언트로 `initialize` → `authenticate` → `session/new`(`mcpServers: []`, `_meta` 없음) → `session/set_model`("Gemini 4 Neon (XHigh)") → `session/prompt`를 보내고 종료해요. 프롬프트에는 캐시를 피하려고 새 UUID nonce를 넣고, 첫 25개 소수와 그 합, 1이 소수가 아닌 이유를 한 문장으로 물어봐요.
4. `/usage`를 다시 안정될 때까지 읽고, 쿼터 감소량을 `~/.gemini/antigravity-cli/conversations/<session>.db`의 `gen_metadata` 토큰 사용량과 비교해요.
5. 1.5.16과 1.5.17에서 반복하고, `--agent` 없는 대조 실행도 해요.

### 결과

- 커스텀 에이전트, 1.5.16: 입력 740 / 출력 2,441 토큰, API 환산 $0.038835, 주간 쿼터 0.006470pp 감소 → 주간 1pp당 $6.0022 (1.00배)
- 커스텀 에이전트, 1.5.17: 입력 737 / 출력 3,066 토큰, API 환산 $0.048201, 주간 쿼터 0.032133pp 감소 → 주간 1pp당 $1.5001 (4.001배)
- 기본 에이전트는 1.5.16, 1.5.17 모두 두 번씩 돌렸고, 주간 1pp당 약 $6.00으로 1.00배였어요.

모든 실행에서 `streamGenerateContent` 호출은 정확히 2번(제목 생성 + 본 턴)이었고, 도구 호출·safety-monitor 호출·429·대화 재개는 모두 0이었어요. 작성자는 입력 $3/M, 출력 $15/M 기준으로 정규화했고, 새 세션이라 캐시 토큰은 0이라고 밝혔어요. 로그에는 두 버전 모두 `Creating new cascade trajectory (agentScript=true)`가 찍혔어요.

### 다른 이슈와의 구분

작성자는 이 문제가 #1886(safety-monitor 429 escalation), #1872(시작 시 대화 재개와 MCP 서버 혼동), #1884(시작 시 자동 재개로 인한 과다 소모)와는 별개라고 설명해요.

### 남은 질문과 반응

> 커스텀 에이전트에 대한 4배 가중치가 1.5.17의 의도치 않은 회귀인지, 아니면 의도했지만 문서화되지 않은 변경인지 묻고 있어요.

댓글로는 다른 사용자가 같은 문제를 겪는다며 "5시간 사용 한도가 45분 만에 소진됐다", 예전에는 4~5시간 갔다고 남겼어요. 메인테이너 답변은 아직 없어요.
