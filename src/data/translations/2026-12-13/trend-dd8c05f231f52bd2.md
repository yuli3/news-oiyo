---
id: trend-dd8c05f231f52bd2
title: "Ask HN: Why doesn't Anthropic ship a software factory?"
titleKo: "Ask HN: Anthropic은 왜 소프트웨어 팩토리를 내놓지 않나요?"
sourceUrl: https://news.ycombinator.com/item?id=50859956
summary: "Claude Code 사용자가 많으니 Anthropic이 '소프트웨어 팩토리' 구독을 팔면 좋지 않냐는 Hacker News 질문이에요. 댓글에서는 개념이 모호하다는 지적, 이미 비슷한 기능이 있다는 반론, 병목은 코드가 아니라는 경험담이 나왔어요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-14
---

원문 토론(댓글 약 120개) 가운데 일부 댓글만 읽고 정리했어요.

### 질문

memjay는 많은 기업과 스타트업, 개인이 저마다 티켓을 코드로 바꾸는 '소프트웨어 팩토리'를 만들고 있다고 말해요. 그러면서 제품 관리자, 엔지니어링 관리자, 엔지니어가 함께 쓰며 개발을 자동화하는 클라우드나 로컬 도구를 Anthropic이 구독으로 내놓으면 어떠냐고 물어요. 대부분의 회사가 이미 Claude Code를 쓰니 쉬운 업셀이 될 거라는 주장이에요.

### 팩토리가 뭔가요

- **embryCODE**: Claude Code 위에 얹는 층이라고 설명해요. 아이디어를 말하면 질문으로 PRD를 만들고, 구현을 계획하고, 서브에이전트가 만들고, 테스트를 반복한 뒤 배포까지 해요. 자기 회사가 이런 걸 만들어 쓰게 하는데 조금 불안하다고 해요.
- **janee**: 정의가 분명하지 않다고 지적하면서, 이런 도구가 Atlassian이나 Linear를 대체할 수 있다고 내다봐요.
- **alwa**: 용어 자체가 낯설다며, 병원을 '의료 공장'이라 부르는 것 같다고 해요.
- **vasco**: Jira 비슷한 보드일 거라며, 몇 세대 모델 안에 쓸모없다는 게 드러날 과장이라고 봐요.

### 이미 있다는 의견

- **conception**: Claude Design, artifacts, Claude docs처럼 개발자가 아닌 사람도 소프트웨어를 배포하게 하는 기능이 이미 나왔다고 해요. **locknitpicker**는 그건 팩토리와 거리가 멀다고 반박해요.
- **ramraj07**: Claude Code의 프로젝트 기능이 이미 꽤 괜찮은 팩토리라고 말해요.
- **otterley**: 설명한 흐름은 Kiro가 기본으로 하는 일 같다고 해요.

### Anthropic이 안 하는 이유에 대한 추측

- **tptacek**: Anthropic은 하네스 기반 팩토리보다 모델 자체를 좋게 만드는 데 집중한다고 봐요.
- **marginalia_nu**: 모델이 좋아질수록 필요한 라이선스 수가 줄어 Anthropic 매출에 해가 될 수 있다고 해요.
- **kypro**: 고객과 경쟁하지 않으려는 것이고, 사람 좌석이 필요한 지금은 100명을 제품 하나로 바꿔도 더 벌지 못한다고 봐요.
- **hdndjsbbs**: 개발자 대체를 말하면서 증명은 피한다고 비판해요. **daveguy**는 증명할 수 없어서 안 하는 거라고 덧붙여요.
- **Grombobulous**: 팩토리가 정말 되면 소프트웨어가 무가치해져 고객이 사라지는 역설이 있다고 해요.
- **logicchains**: 모든 고객에게 같은 자동차 공장을 지어줄 수 없듯 팩토리는 회사마다 다르다고 해요.

### 병목은 코드가 아니에요

- **AndrewKemendo**: 사람 엔지니어로 운영한 소프트웨어 팩토리(Kessel Run)의 CTO였다고 밝혀요. 코드 작성은 병목이었던 적이 없고, 진짜 문제는 권력 구조와 인센티브, 사람들의 조율이라고 말해요. 나쁜 코드는 대개 나쁜 조직을 반영한다며 콘웨이의 법칙을 들어요.
- **hyunki**: 제품을 만드는 건 쉬운 쪽이고 데이터, 고객, 유통, 자금이 더 어렵다고 해요.
- **Meterbell**: Claude Code로 Slack 앱을 혼자 만들었는데 광고 클릭 41번에 설치는 0건이었다며, 어려운 건 유통이라고 정리해요.
