---
id: trend-b6b80addde597fa5
title: "n8n-io/n8n"
sourceUrl: https://github.com/n8n-io/n8n
summary: "n8n은 시각적 캔버스와 직접 짠 코드를 섞어 AI 에이전트와 워크플로를 만들고 배포하는 fair-code 자동화 플랫폼이에요. 셀프호스팅이나 클라우드로 쓸 수 있고 README 기준 1500개 이상 통합과 9000개 이상 템플릿을 제공해요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub 저장소 n8n-io/n8n의 README를 옮겼어요. 저장소 소개 문구에는 "400+ integrations"라고 적혀 있지만, README 본문은 1500개 이상으로 소개해요.

### n8n은 무엇인가

README는 n8n을 "AI 에이전트와 워크플로 자동화를 위한 플랫폼"이라고 소개해요. 시각적 캔버스와 사용자 코드를 결합해 AI 에이전트와 워크플로를 만들고 배포하며, 셀프호스팅이나 클라우드에서 실행하고 1500개 이상의 서비스와 연결할 수 있다고 해요. 프로토타입부터 실제 운영까지 믿고 맡길 수 있는 AI 자동화를 내세워요.

### 주요 기능

- **AI 네이티브 자동화**: 자기 데이터·모델·도구로 AI 워크플로와 다단계 에이전트를 만들고 운영해요.
- **모델 선택의 자유**: OpenAI, Anthropic, Google 또는 오픈소스 모델에 연결하고, 구조를 바꾸지 않고 공급자를 바꿀 수 있어요.
- **프로토타입에서 운영까지**: 로직, 도구 사용, 사람 승인 단계, 전체 관찰 가능성을 갖춘 다단계 워크플로를 설계해요.
- **필요할 때 코드**: 시각적 편집에 JavaScript, Python, npm 패키지를 섞을 수 있어요.
- **엔터프라이즈 대응**: 역할 기반 접근 제어, 감사 기록, 민감 데이터 지원과 함께 셀프호스팅·보안 배포가 가능해요.
- **기존 자산 활용**: 1500개 이상 통합과 9000개 이상 워크플로 템플릿을 제공해요.

### 빠른 시작

Docker가 있으면 설치 스크립트로 바로 써 볼 수 있어요.

```
curl -fsSL https://get.n8n.io | sh
```

또는 Docker로 직접 띄워요.

```
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

그다음 `http://localhost:5678`에서 편집기에 접속해요.

### 라이선스

n8n은 Sustainable Use License와 n8n Enterprise License로 배포되는 fair-code예요. 소스는 항상 공개돼 있고, 어디에나 셀프호스팅할 수 있으며, 직접 노드와 기능을 추가할 수 있어요. 추가 기능과 지원이 필요하면 엔터프라이즈 라이선스를 쓸 수 있어요.

### 이름의 뜻

n8n은 "nodemation"의 줄임말이고 "엔-에잇-엔"으로 읽어요. 창업자 겸 CEO 얀 오버하우저는 Node-View와 Node.js를 쓴다는 의미의 'node-'와 'automation'의 '-mation'을 합쳤는데, CLI에서 매번 치기에 너무 길어서 'n8n'으로 줄였다고 설명해요.

수집 시점 저장소 페이지에는 스타 21만2400개, 포크 6만1700개, 커밋 2만8374개가 표시돼 있었어요.
