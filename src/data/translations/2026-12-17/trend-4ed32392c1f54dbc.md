---
id: trend-4ed32392c1f54dbc
title: "Show GN: spring-dev-mcp - Spring Boot의 N+1 쿼리와 설정 출처 조회를 위한 내장형 MCP 스타터"
titleKo: "Show GN: spring-dev-mcp - Spring Boot의 N+1 쿼리와 설정 출처 조회를 위한 내장형 MCP 스타터"
sourceUrl: https://github.com/wonseokchoi0709/spring-dev-mcp
summary: "로컬 Spring Boot 앱의 API별 SQL 실행 내역(N+1 의심 구간, 호출 파일·줄 번호, 트랜잭션 여부)과 프로퍼티 최종 적용 출처를 Claude Desktop·Gemini CLI 같은 MCP 클라이언트가 직접 조회하게 해 주는 개발 전용 스타터예요. Apache 2.0 라이선스예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

GitHub 저장소 README 전문을 읽고 정리했어요.

### 어떤 프로젝트인가요
로컬에서 실행 중인 Spring Boot 애플리케이션의 API별 SQL 실행 내역(N+1 의심 구간, 호출한 자바 파일과 줄 번호, 트랜잭션 활성 여부)과 프로퍼티 최종 적용 출처를 Claude Desktop, Gemini CLI 같은 로컬 MCP 클라이언트가 직접 조회해 원인과 수정 코드를 제시할 수 있게 연결하는 개발 전용 Spring Boot Starter예요. Java 17 이상, Spring Boot 3.x·4.x를 대상으로 해요.

### 왜 필요한가요
- **콘솔 SQL 로그 추적 한계 해소**: API 요청 하나에서 쿼리가 수십 건 나오면 N+1 원인과 발생 지점을 로그만으로 찾기 어려워요.
- **디버깅 맥락 수동 복사 제거**: SQL 로그와 그 쿼리를 일으킨 Java 클래스를 일일이 찾아 AI 클라이언트에 붙여넣는 반복 작업을 없애요.
- **설정 덮어쓰기 원인 즉시 파악**: `application.yml`, 프로필별 설정, 환경변수가 섞여 있을 때 특정 키가 어디서 최종 적용됐는지 한 번에 조회해요.
- **의존성 충돌 없음**: Spring AI나 외부 MCP SDK 없이 순수 Spring Web 기반 JSON-RPC 2.0 엔드포인트로 구현해 기존 라이브러리 버전을 건드리지 않아요.

### 빠른 시작 (3단계)
1. **의존성 추가**: `build.gradle`에 `developmentOnly 'io.github.wonseokchoi0709:spring-dev-mcp-starter:0.1.0'`을 넣어요. 운영 JAR에 포함되지 않도록 `developmentOnly`를 권장하고, 이 구성이 없으면 `implementation`을 쓰면 돼요.
2. **로컬 프로필 활성화**: 기본값은 꺼짐이라 `application-local.yml`에 `dev.mcp.enabled: true`와 `base-package`를 적어야 해요. 공통·dev·prod 설정 파일에는 켜지 말라고 주의를 줘요.
3. **AI 클라이언트 연결**: 앱을 실행(기본 8080 포트)한 뒤 Claude Desktop은 `npx -y mcp-remote http://127.0.0.1:8080/dev-mcp/mcp`로, Gemini CLI는 `httpUrl`에 같은 주소를 넣어 연결해요.

### 사용 예시 (sample-app + Claude Desktop)
- `./gradlew :sample-app:bootRun`으로 샘플을 띄우고 `/api/orders`를 호출하면 응답은 정상이지만 내부에서 주문 5건에 대한 지연 로딩(N+1)이 일어나요.
- "N+1 의심 트레이스를 상세 조회하고 Fetch Join 개선 코드까지 써 줘"라고 물으면 AI가 `OrderService.java:24`(주문 조회 1회)와 `OrderService.java:26`(`order_items` 반복 조회 5회)을 짚고 개선 코드를 제시해요.
- 최근 API 기록 20개에서 `@Transactional` 밖(OSIV 구간) 지연 로딩이 있었는지 `transactionActive`, `queriesOutsideTransactionCount`로 구분해 줘요.
- `spring.datasource.url`, `spring.jpa.open-in-view`가 어느 파일·줄에서 최종 적용됐는지 표로 정리해 줘요.

### 제공 MCP 도구 (`POST /dev-mcp/mcp`)
- `getRecentApiTraces`(`limit`, `onlySuspected`): 최근 API URI, HTTP 상태, 소요 시간, 총 쿼리 수, N+1 의심 여부
- `inspectTraceDetail`(`traceId`): 실행 SQL 순서, 반복 횟수, 호출 파일·줄 번호, 트랜잭션 여부
- `explainPropertyOrigin`(`propertyKey`): 최종 적용 출처와 덮어쓰인 하위 출처 목록
- `clearTraces`: 코드 수정 후 재테스트용 트레이스 버퍼 초기화

### 운영 환경 안전장치
- `@ConditionalOnProperty`로 `dev.mcp.enabled=true`가 없으면 관련 빈을 아예 만들지 않아요.
- `/dev-mcp/**`는 `127.0.0.1`, `::1` 외의 요청과 루프백이 아닌 `Origin` 헤더를 403으로 거부해요. Spring Security 앱에서는 전용 최우선 `SecurityFilterChain`을 자동 등록해요.
- 키 이름에 `password`, `secret`, `key`, `token`, `credential`이 들어간 값과 `jdbc:` 문자열의 호스트·계정 정보를 `******`로 가려요.
- 트레이스는 최대 50건, 요청당 SQL은 최대 200건으로 제한해 메모리 부족을 막아요.

### 설정 옵션
`dev.mcp.enabled`(기본 false), `base-package`(""), `max-traces`(50), `max-sql-per-trace`(200), `n-plus-one-threshold`(3, 같은 SQL·같은 호출 지점 반복 시 N+1로 판단할 최소 횟수), `security-auto-permit`(true)이 있어요.

### 로드맵과 라이선스
멀티모듈 구성, `ThreadLocal` 요청 컨텍스트, 링 버퍼, N+1 판별기, Hibernate `StatementInspector`·`StackWalker` 호출 위치 추적, 루프백 가드·마스킹, JSON-RPC 컨트롤러, 자동 설정, sample-app과 Maven Central 첫 릴리스까지 모두 완료로 표시돼 있어요. 버그 리포트와 PR을 환영하고, 라이선스는 Apache License 2.0이에요.
