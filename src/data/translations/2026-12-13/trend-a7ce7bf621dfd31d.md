---
id: trend-a7ce7bf621dfd31d
title: "Announcing ADK for Kotlin 2.0: Graph-Based Workflows and Production-Ready Agents for the JVM"
titleKo: "ADK for Kotlin 2.0 발표: 그래프 기반 워크플로와 JVM용 프로덕션 에이전트"
sourceUrl: https://developers.googleblog.com/announcing-adk-for-kotlin-20-graph-based-workflows-and-production-ready-agents-for-the-jvm
summary: "Google이 Kotlin용 에이전트 개발 키트 ADK 2.0을 내놨어요. 에이전트·함수·도구를 한 그래프에 섞는 Kotlin DSL, ClassifierNode, Live API, Spring Boot 예제, Claude·OpenAI 모델 지원이 추가됐고 Java 2.0도 곧 나온대요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

Google Developers Blog에 2026년 12월 9일 Guillaume Laforge가 쓴 발표 글을 읽고 정리했어요.

### 1.0에서 2.0으로
- 1.0은 Kotlin 개발자에게 멀티 에이전트 오케스트레이션과 Android 온디바이스 확장을 제공했어요.
- 2.0의 중심은 Kotlin다운 DSL로 만드는 그래프 기반 워크플로예요.

### 그래프 워크플로의 특징
- **모든 것이 Node**: `LlmAgent`는 `Node`를 상속하고 `Workflow`도 `Node`예요. 에이전트, Kotlin 함수, 도구(`BaseTool.asNode`), 하위 워크플로를 한 그래프에 섞어 `Runner`로 실행해요.
- **타입 있는 노드**: `node<In, Out>` 빌더가 suspend 람다를 타입 있는 단계로 감싸고 스키마를 자동 추론해요. 출력이 다음 노드 입력으로 바로 넘어가요.
- **코루틴과 Flow**: 실행은 Kotlin Coroutines 위에서 비동기로 돌고, 노드는 `emit(...)`으로 진행 상황을 흘리면서 최종 결과를 반환해요.
- **복원력**: `NodeConfig`로 노드별 타임아웃과 지수 백오프 재시도를 정하고, `requestInput(...)`으로 사람의 승인·거절·수정 의견을 기다렸다가 체크포인트에서 이어가요.

### 예제 두 가지
- **지원 티켓 분류**: `ClassifierNode`가 `Choice` 질문으로 billing·technical·general 중 담당 팀을 고르고, 긴급 여부는 임계값 0.7의 `Binary` 질문으로 판단해요.
- **주문 처리**: `fraud_check`, `inventory`, 신용 확인 세 갈래를 동시에 돌린 뒤 `JoinNode`에서 모아 위험을 평가해요. 결과에 따라 자동 승인, 재무·컴플라이언스 검토, 계정 동결, 기본값 `otherwise` 취소로 갈라지고, `reviewGate`에서 "recheck"를 고르면 위험 평가로 다시 돌아가요.

### 서버 쪽 JVM
- Spring Boot WebFlux 주문 지원 예제에서 분류 에이전트가 주문 정보를 뽑고, 결정적인 Kotlin 노드가 30일 환불 기한을 지켜요. KSP로 만든 `@Tool` 함수가 OrderService 빈을 호출해요.
- `POST /support`(JSON)와 `POST /support/stream`(SSE, Flow로 노드 진행 상황 스트리밍)을 제공해요.
- 워크플로 샘플 26개 모두 Java 버전이 있어요. ADK for Java 2.0은 바로 뒤이어 나올 예정이라고 했고 날짜는 밝히지 않았어요.

### 그 밖의 새 기능
- **AgentMode**: `SINGLE_TURN`(워크플로 기본값), `TASK`, `CHAT`.
- **양방향 Live API**: `Runner.runLive`로 실시간 음성·영상 에이전트를 만들고 `/run_live`로 노출해요.
- **모델 확대**: Gemini에 더해 Anthropic Claude, OpenAI Chat Completions, Spring AI를 지원해요.
- **환경과 도구**: `Environment`, `EnvironmentToolset`, MCP 도구 모음으로 파일 입출력과 명령 실행을 통제해요.
- **관측**: `AdkDevServer`가 개발 UI에 워크플로 그래프를 그려 주고, OTEL 변수를 설정하면 OpenTelemetry 스팬을 내보내요.
- **운영 규모**: `BufferedSessionService`가 세션을 백그라운드로 저장하고, `integrations-bigquery`가 에이전트 라이프사이클 이벤트를 BigQuery Agent Analytics에 기록해요.

### Android
- ML Kit GenAI 에이전트 API가 ADK Kotlin을 감싸 Gemini Nano와 Android MCP로 간단한 온디바이스 에이전트를 만들게 해 줘요.
- 복잡하거나 하이브리드인 구성은 전체 엔진으로 온디바이스 LiteRT-LM이나 Gemini Nano를 Firebase AI Logic을 통한 클라우드 Gemini와 함께 써요.

### 시작하기
`build.gradle.kts`에 `com.google.adk:google-adk-kotlin-core:2.0.0`과 KSP용 `google-adk-kotlin-processor:2.0.0`을 추가해요. webserver, integrations, a2a 모듈은 선택이에요.
