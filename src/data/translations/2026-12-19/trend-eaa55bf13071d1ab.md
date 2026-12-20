---
id: trend-eaa55bf13071d1ab
title: "oven-sh/bun"
titleKo: "oven-sh/bun: JavaScript·TypeScript 올인원 툴킷 Bun"
sourceUrl: https://github.com/oven-sh/bun
summary: "Bun은 JavaScript·TypeScript 앱을 위한 올인원 도구로, bun 실행 파일 하나에 Node.js 대체 런타임, 테스트 러너, 스크립트 실행기, Node 호환 패키지 매니저, 번들러를 담았어요. README는 Rust로 작성되고 JavaScriptCore로 구동된다고 설명해요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

GitHub 저장소 README를 읽고 정리했어요. README의 대부분은 문서·가이드 링크 목록이라 핵심 설명 위주로 옮겼어요.

### Bun이란
Bun은 JavaScript와 TypeScript 앱을 위한 올인원 툴킷이에요. `bun`이라는 실행 파일 하나로 배포돼요. 핵심은 Node.js를 그대로 대체(drop-in replacement)하도록 설계된 빠른 JavaScript 런타임이에요. README는 Bun이 Rust로 작성됐고 내부적으로 JavaScriptCore로 구동되어 시작 시간과 메모리 사용량을 크게 줄인다고 설명해요. TS와 JSX는 별도 설정 없이 `bun run index.tsx`로 바로 실행돼요.

`bun` 명령은 테스트 러너, 스크립트 실행기, Node.js 호환 패키지 매니저도 겸해요. README 표현으로는 개발에 node_modules 1,000개 대신 `bun` 하나면 되고, 내장 도구들이 기존 도구보다 훨씬 빠르며 기존 Node.js 프로젝트에도 거의 수정 없이 쓸 수 있어요.

- `bun test`: 테스트 실행
- `bun run start`: package.json의 start 스크립트 실행
- `bun install <pkg>`: 패키지 설치
- `bunx cowsay 'Hello, world!'`: 패키지 실행

### 설치와 업그레이드
Linux(x64·arm64), macOS(x64·Apple Silicon), Windows(x64·arm64)를 지원해요. Linux는 커널 5.6 이상을 강하게 권장하고 최소 5.1이에요. x64에서 "illegal instruction" 같은 오류가 나면 CPU 요구사항을 확인하라고 안내해요.
- 설치 스크립트(권장): `curl -fsSL https://bun.com/install | bash`
- Windows: PowerShell 스크립트, 그 밖에 npm(`npm install -g bun`), Homebrew, Docker(`oven/bun`) 이미지도 있어요.
- `bun upgrade`로 최신 버전, `bun upgrade --canary`로 main 브랜치 커밋마다 나오는 카나리 빌드를 받을 수 있어요.

### 문서가 다루는 영역
README의 빠른 링크를 보면 Bun이 다루는 범위를 알 수 있어요.
- **런타임**: 파일 형식 로더, JSX, 환경 변수, Bun·Web API, Node.js 호환성, 플러그인, 감시 모드, 자동 설치, bunfig.toml, 디버거, REPL, `$` 셸
- **패키지 매니저**: install·add·remove·update·link·publish·patch·why·audit·outdated, 전역 캐시·저장소, 격리 설치, 워크스페이스, 카탈로그, 락파일, 보안 스캐너 API, .npmrc
- **번들러**: `Bun.build`, 매크로, CSS, HTML·정적 사이트, HMR, 풀스택 HTML 임포트, 독립 HTML, 미니파이어
- **컴파일러**: 단일 파일 실행 파일, 바이트코드 캐싱
- **테스트 러너**: 라이프사이클 훅, 목, 스냅샷, DOM 테스트, 코드 커버리지, 리포터
- **API**: `Bun.serve` HTTP 서버와 라우팅, WebSocket, Workers, 스트림, `Bun.file`, tar 아카이브, `bun:sqlite`, PostgreSQL(`Bun.sql`), Redis, S3 클라이언트, TCP·UDP 소켓, 자식 프로세스, `Bun.cron`, WebView, 트랜스파일러, 해싱, FFI와 C 컴파일러, HTMLRewriter, 쿠키 등

그 밖에 주제별 짧은 가이드(파일 쓰기, WebSocket 서버 만들기 등)가 많이 링크돼 있어요. 기여 방법과 라이선스는 공식 문서의 Project 항목을 보라고 안내해요.
