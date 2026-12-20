---
id: trend-bf69ce71c4a88473
title: "microsoft/playwright"
titleKo: "microsoft/playwright: 웹 자동화·테스트 프레임워크 Playwright"
sourceUrl: https://github.com/microsoft/playwright
summary: "Microsoft의 Playwright는 Chromium·Firefox·WebKit을 하나의 API로 다루는 웹 자동화·테스트 프레임워크예요. 엔드투엔드 테스트 러너, 코딩 에이전트용 CLI, AI 에이전트용 MCP 서버, 라이브러리, VS Code 확장으로 제공돼요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

GitHub 저장소 README를 읽고 정리했어요.

Playwright는 웹 자동화와 테스트를 위한 프레임워크예요. Chromium, Firefox, WebKit을 하나의 API로 조종하고, 테스트·스크립트뿐 아니라 AI 에이전트의 도구로도 쓸 수 있어요. README 기준 Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2를 지원하고, Linux·macOS·Windows에서 헤드리스·헤디드 모두 실행돼요. Python, .NET, Java 버전도 있어요.

### 다섯 가지 사용 경로
| 경로 | 용도 | 설치 |
|---|---|---|
| Playwright Test | 엔드투엔드 테스트 | `npm init playwright@latest` |
| Playwright CLI | 코딩 에이전트(Claude Code, Copilot) | `npm i -g @playwright/cli@latest` |
| Playwright MCP | AI 에이전트·LLM 기반 자동화 | `npx @playwright/mcp@latest` |
| Playwright Library | 브라우저 자동화 스크립트 | `npm i playwright` |
| VS Code 확장 | 테스트 작성·디버깅 | 마켓플레이스 |

### Playwright Test
세 브라우저에서 완전히 격리된 상태로 테스트를 돌리는 러너예요.
- **자동 대기와 웹 우선 단언**: 임의의 타임아웃 없이 요소가 동작 가능해질 때까지 기다리고, 단언은 조건이 맞을 때까지 자동 재시도해요.
- **로케이터**: `getByRole`, `getByLabel`, `getByPlaceholder`, `getByTestId`처럼 사용자가 페이지를 보는 방식에 맞춘 선택자를 써요.
- **테스트 격리**: 테스트마다 새 브라우저 컨텍스트를 써요. 로그인 상태를 한 번 저장해 여러 테스트에서 재사용할 수 있어요.
- **트레이싱**: 실패 시 실행 트레이스·스크린샷·영상을 남기고 Trace Viewer로 액션, DOM 스냅샷, 네트워크, 콘솔을 볼 수 있어요.
- **병렬 실행**이 기본이에요.

### Playwright CLI
코딩 에이전트용 명령줄 도구예요. 큰 도구 스키마와 접근성 트리를 모델 컨텍스트에 넣지 않아 MCP보다 토큰 효율이 좋다고 설명해요. `playwright-cli open`, `type`, `press`, `screenshot` 같은 명령을 직접 쓰거나 에이전트에게 작업을 맡길 수 있고, `playwright-cli show`로 실행 중인 모든 브라우저 세션을 실시간 화면으로 보고 원격 조작할 수 있어요.

### Playwright MCP
Model Context Protocol로 AI 에이전트에게 브라우저 제어권을 줘요. 에이전트는 비전 모델이나 스크린샷 없이 구조화된 접근성 스냅샷으로 페이지를 보고, `e5` 같은 요소 참조로 클릭·입력해요. VS Code, Cursor, Claude Desktop, Windsurf 등 MCP 클라이언트에 추가할 수 있고 Claude Code에서는 `claude mcp add`로 등록해요.

### 라이브러리와 VS Code 확장
라이브러리로는 테스트 러너 없이 스크래핑, PDF 생성, 스크린샷, 모바일 기기 에뮬레이션, 네트워크 요청 가로채기를 할 수 있어요. VS Code 확장은 클릭 한 번으로 테스트 실행·디버깅, CodeGen 기반 테스트 녹화, 로케이터 선택, Trace Viewer 연동을 제공해요.
