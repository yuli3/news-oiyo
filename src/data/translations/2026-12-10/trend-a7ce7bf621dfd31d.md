---
id: trend-a7ce7bf621dfd31d
title: "Announcing ADK for Kotlin 2.0: Graph-Based Workflows and Production-Ready Agents for the JVM"
titleKo: "ADK for Kotlin 2.0 발표: JVM용 그래프 기반 워크플로와 프로덕션용 에이전트"
sourceUrl: https://developers.googleblog.com/announcing-adk-for-kotlin-20-graph-based-workflows-and-production-ready-agents-for-the-jvm
summary: "구글이 Agent Development Kit(ADK) for Kotlin 2.0을 내놨어요. Kotlin DSL로 그래프 기반 워크플로를 짜고, ClassifierNode 라우팅, 선언형 재시도, 사람 승인 체크포인트, Live API, Spring Boot 예제, Claude·OpenAI 모델 모듈을 지원해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-10
---

구글 개발자 블로그에 12월 9일 올라온 Guillaume Laforge(개발자 애드보킷)의 글 전체를 읽고 옮겼어요. 코드 예시는 줄이고 기능 중심으로 정리했어요.

### 왜 그래프 기반 워크플로인가

LLM이 다음 하위 에이전트를 고르는 계층형 멀티 에이전트는 열린 위임에 잘 맞아요. 하지만 프로덕션 서비스에서는 모델이 우회할 수 없는 업무 규칙, 동시 분기와 합류, 횟수가 정해진 재시도, 사람 승인 단계 같은 명시적 보장이 필요해요. 2.0은 ADK Python과 같은 그래프 오케스트레이션을 Kotlin과 코루틴에 맞게 가져왔어요.

- **모든 것이 노드**: LlmAgent와 Workflow가 모두 Node예요. 에이전트, Kotlin 함수, 도구, 중첩 워크플로를 한 그래프에 섞을 수 있어요.
- **타입 있는 노드**: node<In, Out> 빌더로 suspend 람다를 그래프 단계로 감싸고, 출력이 다음 노드의 입력으로 바로 넘어가요.
- **코루틴과 Flow**: 실행이 완전히 논블로킹이고, emit(...)으로 진행 상황을 스트리밍해요.
- **복원력**: NodeConfig로 노드별 타임아웃과 지수 백오프 재시도를 선언하고, requestInput(...)으로 사람 검토를 위해 멈출 수 있어요.

### DSL 예시

- **ClassifierNode**: 자유 텍스트를 직접 파싱하는 대신 Choice(다중 선택)와 Binary(임계값 확률) 질문으로 요청을 분류해요. 지원 티켓을 결제·기술·일반으로 나누고, 기술 티켓은 긴급도를 다시 판정해 온콜 호출이나 엔지니어링 큐로 보내는 예시가 실렸어요.
- **팬아웃·팬인과 루프**: 주문 처리 예시에서 사기 검사·재고·신용 확인을 동시에 돌리고 JoinNode에서 합친 뒤, 위험 판정에 따라 분기하고 재평가로 되돌아갈 수 있어요.
- 워크플로 예제는 26개이며, 모두 Java 상호운용 버전이 있어요.

### 서버 JVM과 Spring Boot

Spring Boot WebFlux 주문 지원 예제(Java 버전도 있음)는 업무 정책은 코드에, 언어 처리는 LLM에 맡기는 구조를 보여 줘요. 결정적 Kotlin 노드가 30일 환불 기한을 지키고, KSP로 생성한 @Tool 함수가 Spring 서비스를 호출하며, JSON 엔드포인트와 SSE 스트리밍 엔드포인트를 함께 제공해요. ADK for Java 2.0도 뒤이어 나올 예정이에요.

### 그 밖의 새 기능

- 에이전트 모드(SINGLE_TURN·TASK·CHAT)와 통합 Context
- 실시간 음성·영상 에이전트용 양방향 Live API
- Gemini 외에 Anthropic Claude, OpenAI Chat Completions, Spring AI 모듈
- 파일·명령 실행 환경, MCP 툴셋, Google 검색·지도 연동
- Dev UI 그래프 시각화와 OpenTelemetry 트레이싱, BigQuery 분석 연동

### 안드로이드

간단한 온디바이스 에이전트는 ADK Kotlin을 내부에 쓰는 ML Kit GenAI 에이전트 API로 충분하고, 복잡한 멀티 에이전트나 온디바이스·클라우드 혼합 라우팅이 필요하면 ADK for Kotlin을 직접 쓰면 된다고 안내했어요. 시작하려면 build.gradle.kts에 google-adk-kotlin-core 2.0.0을 추가하면 돼요.
