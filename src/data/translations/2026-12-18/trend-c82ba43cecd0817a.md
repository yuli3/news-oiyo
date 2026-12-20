---
id: trend-c82ba43cecd0817a
title: "Beyond the chat window: Calling Gemini Enterprise agents with A2A"
titleKo: "채팅창을 넘어: A2A로 Gemini Enterprise 에이전트 호출하기"
sourceUrl: https://developers.googleblog.com/beyond-the-chat-window-calling-gemini-enterprise-agents-with-a2a
summary: "Gemini Enterprise에 등록한 맞춤 에이전트는 별도 서버 없이 A2A 0.3.0 프록시 엔드포인트로 다른 앱에서 바로 호출할 수 있어요. 구글은 streamAssist와의 차이, 최소 권한 IAM 설정, curl·Python·ADK 호출 예시와 운영 시 주의점을 정리했어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

Google Developers Blog 글(2026년 12월 17일, Google Cloud의 Neeraj Agrawal·Madhav Sood) 전문을 읽고 정리했어요.

### "다른 앱에서도 이 에이전트를 부를 수 있나요?"
ADK(Agent Development Kit)로 만든 에이전트를 Gemini Enterprise에 올리면 직원들은 웹 앱에서 바로 대화할 수 있어요. 그런데 곧 이런 요청이 들어와요. ServiceNow에서 P1 장애가 열리면 SLA 감사 에이전트를 자동으로 돌리고 싶다, Slack·Teams 봇에서 부르고 싶다, 사내 포털에 스트리밍으로 넣고 싶다, 다른 ADK 오케스트레이터의 하위 에이전트로 쓰고 싶다는 식이에요. API용 복제본을 따로 운영하기는 싫고, 런타임을 직접 부르면 Gemini Enterprise의 에이전트별 공유 설정과 거버넌스를 우회하게 돼요.

### 서버 없이 기본 제공되는 A2A 엔드포인트
A2A(Agent2Agent)는 앱과 멀티 에이전트 시스템이 HTTPS로 구조화된 메시지를 주고받는 표준이에요. 보통은 에이전트를 별도 A2A 서버로 감싸야 한다고 생각하지만, Gemini Enterprise에선 그럴 필요가 없어요. 등록된 맞춤 에이전트(ADK, 원격 A2A, Dialogflow)와 Workflow Builder 채팅 에이전트는 기본으로 A2A 호환이고, 각 에이전트 앞에 A2A 0.3.0(HTTP+JSON) 관리형 프록시가 자동으로 붙어요.

- `POST .../v1/message:send`: 동기 실행 후 전체 응답 반환(B2B 워크플로·웹훅·백엔드 작업용)
- `POST .../v1/message:stream`: 응답 조각을 실시간 스트리밍(맞춤 채팅 UI·봇용)
- `GET .../v1/card`(선택, 관리자·소유자만): 자동 생성된 AgentCard 제공

### streamAssist와 무엇이 다른가요
v1 streamAssist API로 맞춤 ADK·A2A·Dialogflow 에이전트를 부르면, 첫 인계 단계에서 플래너가 멈추고 "에이전트를 실행하려면 확인이 필요합니다"라는 응답을 HTTP 200으로 돌려줘요. 확인 버튼을 누를 사람이 없는 웹훅이나 B2B 작업에선 에이전트 코드가 실행되지 않아요. A2A 프록시는 한 번에 에이전트를 직접 호출하고, 응답을 합성 계층 없이 그대로 전달해 마크다운 표나 JSON이 원형대로 돌아와요. 에이전트별 공유 설정도 그대로 적용돼, 공유받지 않은 제한 에이전트엔 403을 돌려줘요.

### 최소 권한 IAM
- 호출자에겐 Discovery Engine User, Gemini Enterprise User 또는 `discoveryengine.assistants.assist` 권한을 가진 맞춤 역할을 줘요.
- 제한된 에이전트는 호출자에게 직접 공유해요.
- 런타임 호출자에게 editor·admin 역할은 주지 않아요. `agents.manage` 권한이 에이전트별 공유를 우회하기 때문이에요.
- 일반 호출자는 `/v1/card`에서 403을 받으니 send·stream을 바로 불러요.
- 다른 프로젝트의 ADK 에이전트면 서비스 에이전트에 권한을 한 번 부여하고, ADC 사용 시 `X-Goog-User-Project` 헤더를 붙여요.

### 실습 흐름
프로젝트·엔진·에이전트 ID로 엔드포인트 URL을 만들고, curl이나 google-auth 기반 Python 클라이언트로 `message:send`를 보내요. 응답의 `contextId`를 다시 쓰면 세션 맥락이 이어져요. Agent Registry에 올린 에이전트는 다른 ADK 오케스트레이터가 원격 하위 에이전트로 붙일 수 있어요(`google-adk[a2a]>=1.29.0`).

### 운영 시 주의점
- 대화 중간에 사용자 입력·확인·3LO 인증을 요구하는 에이전트는 이 단순 패턴으로 처리되지 않아요. 비동기 태스크를 켜면 `TASK_STATE_INPUT_REQUIRED` 같은 태스크 객체가 돌아와요.
- `parts` 관련 400 오류가 나면 JSON-RPC나 A2A 1.0 형식을 보낸 거예요. 이 프록시는 `ROLE_USER`, `content[].text`, 고유 `messageId`를 요구해요.
- 카드 경로는 `/v1/card`예요. `/.well-known/agent-card.json`은 404예요. 카드에 streaming이 false로 나와도 stream 호출은 동작해요.
- 일부 구글 기본 시스템 에이전트는 메서드에 따라 501이나 400을 돌려줘요.
