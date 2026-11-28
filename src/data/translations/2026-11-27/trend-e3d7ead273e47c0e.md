---
id: trend-e3d7ead273e47c0e
title: "NormalScript: A perfectly normal scripting language"
sourceUrl: https://psychoscript.com/
summary: "NormalScript는 Node·Bun 앱 안에 넣어 쓰는 작은 JavaScript 부분집합 가상머신이에요. 호스트 함수만 넘기면 짧은 스크립트와 에이전트 '코드 모드'를 실행하고, 실행 중 상태를 바이트로 저장했다가 이어서 재개할 수 있어요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---
NormalScript®는 "완벽하게 평범한 스크립팅 언어"를 표방하는 프로젝트예요. 소개 페이지는 일부러 딱딱한 '엔터프라이즈' 문체와 "아무 일도 일어나지 않았다"는 서약서 같은 농담을 섞었지만, 내용은 실제 라이브러리 설명이에요. MIT 라이선스로 배포돼요.

### 무엇인가

Node나 Bun 애플리케이션에 내장하는 JavaScript 부분집합용 작은 바이트코드 가상머신이에요. 전체 런타임이 아니라 VM이에요.

- Node 24 이상 또는 Bun 1.4 이상에 순수 JS 패키지로 들어가요. WASM, 네이티브 애드온, 워커가 필요 없어요.
- 짧은 스크립트, 플러그인, 가벼운 워크플로, 에이전트의 '코드 모드'를 평범한 호스트 함수에 대해 실행해요.
- 실행 중인 작업을 멈추고 상태를 바이트로 저장한 뒤, 다른 곳에서 재개할 수 있어요.
- Promise 중심 API를 제공하고, 선택적으로 Effect 어댑터(`/effect`)도 있어요.
- async/await, 클래스, 제너레이터 같은 현대 strict-mode JavaScript를 지원하고 `timeoutMs`와 AbortSignal로 멈출 수 있어요.

### 사용 방식

`Runtime.make`에 globals 함수와 제한값을 넘기고, `runtime.execute(code)` 한 번으로 스크립트를 실행해요. `Host.fn`은 일반 함수를 전역으로 바꾸고, `Host.namespace`는 큰 카탈로그를 지연 로드하며, `Host.durableFn`은 일시 정지 중에도 긴 작업을 이어가요. 예제에서는 에이전트가 쓴 스크립트 하나가 청구서 목록을 불러와 미납 건에 알림을 보내고 합계를 돌려줘요. 일시 정지는 `program.suspend()` → `toBytes()`로 저장하고, `fromBytes()` → `runtime.resume()`으로 이어가요. 같은 빌드와 globals에서만 재개되고, 다르면 SnapshotError가 나요.

### 제한과 사양

- 문자열 2^24자, 배열 1000만 원소, 대기 Promise 1만 개, 호스트 경계 중첩 32단계 상한이 있어요.
- `Math.random()`, `Date.now()` 등 몇 가지를 빼면 실행은 결정적이에요.
- test262 22,253개 파일 중 19,408개 통과, 2,845개는 알려진 공백으로 건너뛰었고 실패는 없다고 해요(CI에서는 아직 돌리지 않음).

### 지원하지 않는 것

타이머와 이벤트 루프(`setTimeout` 등)가 없어 스크립트는 본문을 끝까지 실행하고 종료해요. `fetch`, `fs`, `process`, DOM 같은 I/O API도 없어서 필요한 기능은 호스트가 넘겨줘야 해요. 모듈 로더와 `export`, `eval`, Proxy·Reflect, private 멤버(`#x`), ArrayBuffer, TypeScript 문법도 지원하지 않아요. 스크립트 함수를 호스트 함수 인자로 넘기는 기능은 향후 지원 예정이에요.
