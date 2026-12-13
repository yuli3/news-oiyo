---
id: trend-beec0ecf92d96904
title: "Securing machine-to-machine access to Gemini Enterprise agents"
titleKo: "Gemini Enterprise 에이전트의 머신 간 접근을 안전하게 지키는 방법"
sourceUrl: https://developers.googleblog.com/securing-machine-to-machine-access-to-gemini-enterprise-agents
summary: "Gemini Enterprise 에이전트를 Restricted로 두고 프로젝트·에이전트 두 단계 IAM 검사로 최소 권한을 거는 방법과, 호출 위치에 따른 머신 간(M2M) 인증 패턴 세 가지를 정적 키 없이 구현하는 법을 소개해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

Google Developers Blog에 2026년 12월 8일 Madhav Sood와 Neeraj Agrawal(Google Cloud)이 쓴 글을 읽고 정리했어요.

### 문제
- 에이전트는 사람이 채팅창에서 부르는 것을 넘어 IT 티켓, CI/CD, Cloud Run 서비스, 오케스트레이터 에이전트가 뒤에서 호출하는 쪽으로 가고 있어요.
- Gemini Enterprise UI는 머신 ID에 에이전트별 권한을 주지 못해서, 팀들이 에이전트를 All users에 열거나 넓은 프로젝트 역할을 주거나 정적 Service Account 키를 내보내곤 해요.

### 두 단계 최소 권한
민감한 에이전트의 공유 범위를 **Restricted**로 두면 머신 요청은 Cloud IAM 검사를 두 번 통과해야 해요.

1. **Layer 1: 프로젝트 API 게이트** – 프로젝트에 Discovery Engine User 역할을 줘요. 편집자·관리자 같은 넓은 역할은 제한 공유를 우회하니 머신 호출자에게 주지 말라고 해요.
2. **Layer 2: 에이전트별 접근** – 개별 에이전트의 IAM 정책에 `roles/discoveryengine.agentUser`를 줘요. 같은 앱의 다른 제한 에이전트를 부르면 403이 나요.

- 검증용으로 Vertex AI Agent Engine에 올린 IT Incident Lookup Agent와 로우코드 Finance Expense Policy Agent를 한 앱에 뒀어요.
- Layer 2는 Discovery Engine API(현재 Preview)로 정책을 읽고-고치고-쓰는 방식이에요. 업데이트가 정책 전체를 덮어쓰므로 `version`, `etag`, 기존 `bindings`를 반드시 보존해야 해요.
- 실행 시에는 A2A 엔드포인트(`a2a/v1/message:send`)로 화면 없이 호출해요.

### M2M 인증 패턴
- **Pattern 1: Google ID 직접 사용** – Cloud Run, GKE, Cloud Workflows 워크로드에 전용 Service Account를 붙이고, Application Default Credentials가 메타데이터 서버에서 단기 토큰을 받아요. 로컬 테스트는 Service Account Token Creator 역할로 가장(impersonation)해요. IT 에이전트 호출은 성공하고 같은 토큰으로 Finance 에이전트를 부르면 403이에요.
- **Pattern 2: Workload Identity Federation 직접 사용** – Microsoft Entra ID, ServiceNow, AWS, GitHub Actions 등 외부 호출자용이에요. Workload Identity Pool과 OIDC 공급자를 만들어 토큰의 subject·부서 클레임을 매핑하고, 단일 봇(`subject/it-bot-1`)이나 속성 그룹(`attribute.department/it-ops`)을 에이전트 정책에 넣어요. Service Account를 만들 필요가 없어요. 외부 토큰을 Google STS에서 교환하고, `X-Goog-User-Project` 헤더에 프로젝트 ID를 넣어야 해요.
- **Pattern 3: WIF + Service Account 가장** – 외부 워크로드가 Service Account ID로 보여야 할 때 써요. 여러 풀에 한 바인딩을 공유하거나, 토큰 수명을 STS 기본 1시간 대신 15분으로 줄이거나, 감사 로그를 Service Account 이메일로 통일하려는 경우예요. 재무 속성 그룹에만 Workload Identity User 역할을 주고, STS 토큰을 IAM Credentials API에서 단기 Service Account 토큰으로 바꿔요. 재무가 아닌 봇은 토큰 발급 전에 거부돼요.

### 시작하기
- Google Cloud 안이라면 전용 Service Account와 키 없는 ADC(Pattern 1)를 쓰세요.
- Azure, AWS, ServiceNow, CI/CD에서 부른다면 기본은 Pattern 2, 거버넌스상 Service Account ID가 필요하면 Pattern 3이에요.
- 코드와 샘플은 `gemini-enterprise-m2m-agent-samples` 저장소에 있고, "Share an agent using the Discovery Engine API"와 "Call an agent using its A2A endpoint" 문서를 참고하면 돼요.
