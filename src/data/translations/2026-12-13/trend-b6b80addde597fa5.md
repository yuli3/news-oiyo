---
id: trend-b6b80addde597fa5
title: "n8n-io/n8n"
titleKo: "n8n: AI 에이전트와 워크플로 자동화를 위한 플랫폼"
sourceUrl: https://github.com/n8n-io/n8n
summary: "n8n은 AI 에이전트와 워크플로를 만들고 배포하는 페어코드 플랫폼이에요. 시각적 캔버스와 직접 짠 코드를 함께 쓰고, 셀프호스팅이나 클라우드로 돌리며, 1,500개 넘는 통합에 연결할 수 있어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

### n8n은 무엇인가요
n8n은 AI 에이전트와 워크플로를 만들고 배포하는 페어코드(fair-code) 플랫폼이에요. 시각적 캔버스와 커스텀 코드를 결합하고, 셀프호스팅하거나 클라우드에서 실행할 수 있으며, 1,500개 이상의 통합에 연결돼요. README는 프로토타입부터 프로덕션까지 실제 업무를 맡길 수 있는 AI 자동화라고 소개해요.

### 주요 기능
- **AI 네이티브 플랫폼**: 자체 데이터·모델·도구로 AI 워크플로와 다단계 에이전트를 만들고 운영해요.
- **모델 선택의 자유**: OpenAI, Anthropic, Google 또는 오픈소스 모델에 연결하고, 구조를 바꾸지 않고 제공업체를 바꿀 수 있어요.
- **프로토타입에서 프로덕션까지**: 로직, 도구 사용, 사람 승인, 전체 관측성을 갖춘 다단계 AI 워크플로를 설계해요.
- **필요할 때 코드**: 시각적 빌더와 JavaScript, Python, npm 패키지를 함께 써요.
- **엔터프라이즈 대응**: 역할 기반 접근 제어, 감사 기록, 민감 데이터 지원을 갖춰 셀프호스팅하거나 안전하게 배포해요.
- **기존 자산 활용**: 1,500개 이상의 통합과 9,000개 이상의 워크플로 템플릿을 제공해요.

### 빠른 시작
- 설치 스크립트로 바로 써 볼 수 있어요(Docker 필요): `curl -fsSL https://get.n8n.io | sh`
- Docker로 직접 띄울 수도 있어요. `docker volume create n8n_data` 후 `docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n` 를 실행해요.
- 편집기는 http://localhost:5678 에서 열려요.

### 자료와 지원
- 문서, 통합 목록, 예시 워크플로, AI·LangChain 가이드, 커뮤니티 포럼, 커뮤니티 튜토리얼 링크가 있어요.
- 도움이 필요하면 커뮤니티 포럼(community.n8n.io)을 이용하면 돼요.

### 라이선스
- n8n은 Sustainable Use License와 n8n Enterprise License로 배포되는 페어코드예요.
- 소스는 항상 공개돼 있고, 어디에나 배포할 수 있으며, 직접 노드와 기능을 추가할 수 있어요. 추가 기능과 지원이 필요하면 엔터프라이즈 라이선스가 있어요.

### 기여와 채용
- 버그나 기능 아이디어가 있으면 기여 가이드에서 설정 방법과 모범 사례를 확인하면 돼요.
- 채용 공고 링크도 함께 있어요.

### 이름의 뜻
- "nodemation"을 줄인 말이고 n-eight-n으로 읽어요.
- 창업자 겸 CEO 얀 오버하우저(Jan Oberhauser)는 빈 도메인이 있는 좋은 이름을 찾다가 nodemation을 골랐다고 설명해요. 'node-'는 Node-View와 Node.js를 쓴다는 뜻이고 '-mation'은 automation에서 왔어요. 다만 CLI에서 매번 쓰기엔 너무 길어서 'n8n'으로 정했다고 해요.

### 저장소 정보
- 주제 태그는 ai, apis, automation, cli, data-flow, integrations, ipaas, low-code, mcp, mcp-client, mcp-server, no-code, self-hosted, typescript, workflow-automation 등이에요.
