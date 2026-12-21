---
id: trend-461a62de766c3bfa
title: "vok-sh/vok"
titleKo: "Vok: TypeScript 문법을 네이티브 바이너리로 컴파일하는 올인원 툴체인"
sourceUrl: https://github.com/vok-sh/vok
summary: "Vok은 .ts·.vok 파일을 LLVM으로 컴파일해 약 984KiB짜리 정적 바이너리를 만드는 TypeScript 스타일 툴체인이에요. 상태 유지 라이브 리로드 웹 프레임워크, 로컬 LLM 서빙, PostgreSQL 호환 DB까지 담았고 Apache-2.0이에요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-22
---

GitHub 저장소 vok-sh/vok의 README(2026년 12월 21일 확인)를 옮겼어요.

### Vok이 뭔가요
- 언어·컴파일러·런타임·표준 라이브러리를 한 패키지에 담은, 네이티브로 컴파일되는 TypeScript 스타일 툴체인이에요.
- `.ts`와 `.vok` 파일을 LLVM으로 컴파일해 독립 실행 바이너리를 만들어요. 리눅스 정적 바이너리는 glibc나 VM 없이 약 984KiB라고 해요.
- 값은 copy-on-write이고, `mut` 별칭을 검사해 `E_BORROW` 오류로 막아요.
- 상태를 유지한 채 다시 불러오는 라이브 웹 프레임워크, GPU·장치 접근도 들어 있어요. 라이선스는 Apache-2.0이에요.

### 빠른 시작
- 한 줄 셸/PowerShell 설치 스크립트, 서명된 릴리스 아카이브, 또는 `bin/vok bootstrap`으로 소스 빌드 중에서 고를 수 있어요.
- 정적 바이너리: `vok init hello` → `vok run` → `vok build --release`. 첫 실행 때 약 100MiB를 내려받고, 콜드 빌드는 5~15초쯤 걸려요.
- 라이브 웹 앱: `vok live main.vok`가 127.0.0.1:8080에서 돌고 상태를 유지한 채 약 34ms에 리로드돼요. `.vok`과 TypeScript용 todo 템플릿이 있어요.
- `vok serve`는 OpenAI·Anthropic·MCP 호환 API로 로컬 모델을 띄우고, `vok db serve`는 PostgreSQL 16 와이어 프로토콜 서버를 띄워요.
- npm 패키지를 가져오는 `.ts` 파일은 프리뷰 단계인 `@vok/vm`으로 실행돼요.

### README에 실린 벤치마크
- 정적 릴리스 바이너리 984KiB
- 라이브 리로드 중앙값: 800줄 34ms, 12,500줄 141ms, 100,000줄 737ms, 프로덕션 배포 1.86초
- LangArena 50개 프로그램: Vok 90.7 vs Rust 90.6 (오차 범위 안이며 공식 순위는 아니라고 밝혀요)
- nginx 대비 HTTP: 평문·304·리버스 프록시에서 94~99%, 정적 파일(45~81%)과 gzip(31%)은 뒤처져요.
- Go 1.22 대비 협동 태스크: 100만 번 전환 30ms vs 72ms, 10만 태스크에서 태스크당 4.6KB vs Go 2.5KB
- 로컬 LLM(RTX 5090): 단일 요청 439.1 tok/s, 동시 32개 9,170 tok/s. 4070 Ti Super의 Qwen3-4B 테스트에서는 vLLM이 832 vs 732 tok/s로 앞서요.

### 성숙도
- 개발자 프리뷰 `0.y.z` 단계라 1.0 전까지 문법·ABI·라이브러리 이름이 바뀔 수 있어요.
- 컴파일러·LLVM 코드 생성·런타임·SDK는 매일 프로덕션에 쓰이고, GPU 커널과 로컬 LLM·미디어 추론, VokDB·VokFS·스토리지, 라이브 웹 앱·WebGPU도 프로덕션 단계로 표시돼요.
- 브라우저 엔진과 다중 언어 VM은 프리뷰예요.

### 들어 있는 것
- 언어·런타임, 도구(`vok init`·`run`·`live`·`test`·`build` 등), AI 추론, DB·FS·스토리지, VokApp과 브라우저, VokHW(GPU 탐색·커널 컴파일러), 다중 언어 VM(JS/TS·Python·WebAssembly·Lua·Node-API)
- `ai/`·`db/`·`fs/`·`storage/`까지 저장소 전체가 Apache-2.0이고, 서드파티 조건은 NOTICE와 REUSE.toml에 있어요.
