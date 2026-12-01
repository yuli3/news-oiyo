---
id: trend-de051a0bc9f24047
title: "OpenAI and AWS expand partnership at re:Invent"
titleKo: "OpenAI와 AWS, re:Invent에서 파트너십 확대"
sourceUrl: https://openai.com/index/openai-aws-reinvent-2026
summary: "OpenAI가 AWS re:Invent에서 협력 확대를 발표했어요. Amazon Bedrock에 사이버 보안 모델을 내놓고, 필수 서비스 업종 고객에게 최대 2,500만 달러 AWS 크레딧을 주며, 고객 환경에 엔지니어를 공동 파견하는 프로그램도 시작해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-02
---

OpenAI가 2026년 12월 1일, AWS와의 협력을 넓힌다고 발표했어요. 기업의 사이버 방어를 강화하고 AI를 실제 운영 환경에 올리도록 돕는 게 목적이에요. OpenAI는 Amazon Bedrock에 올라온 지 6개월이 안 됐지만 어느 공급자보다 빠르게 성장했다고 밝혔어요.

### 기존 협력 현황

- 지난달부터 ChatGPT Enterprise를 AWS 마켓플레이스에서 살 수 있어요.
- 개발자는 Bedrock에서 Astra 등 OpenAI 최신 모델과 Codex를 쓸 수 있어요.
- 긴 작업에서도 맥락을 유지하는 에이전트를 만드는 'Amazon Bedrock Managed Agents for OpenAI'가 공개 프리뷰 중이에요.
- AWS 엔지니어링 팀도 Codex로 내부 도구를 만들고 코드 변경을 리뷰에 올리고 있다고 해요.

### Bedrock의 사이버 보안 모델

- 자격을 갖춘 AWS 고객은 Daybreak Red를 통해 GPT-6 Cyber를, Daybreak Blue를 통해 GPT-6 Sol과 GPT-6 Luna를 쓸 수 있어요. 애플리케이션의 악용 가능한 결함을 찾고 방어를 시험하는 용도예요.
- 사이버 성능과 토큰 효율을 높인 GPT-6.2 Cyber도 곧 Bedrock에 나온다고 해요.
- JPMorgan Chase 보안팀은 이 모델로 레드팀과 모의 해킹을 하며, 약점을 찾고 대응을 평가하는 시간을 줄이려 하고 있어요. 어떤 변경을 할지는 팀이 직접 결정해요.

### 크레딧 프로그램

OpenAI는 필수 서비스 업종의 AWS 고객에게 OpenAI가 비용을 대는 AWS 크레딧을 최대 2,500만 달러 규모로 제공해요. 고객당 5만 달러를 Bedrock의 Daybreak 모델에 쓸 수 있고, 크레딧은 2027년 3월 31일에 만료돼요.

### AWS Continuum과 Daybreak 연동

코드 취약점 도구인 AWS Continuum이 Daybreak와 연결돼요. Continuum은 네트워크 경로나 접근 권한처럼 고객 AWS 환경의 실제 증거를 바탕으로 어떤 취약점이 진짜 악용 가능한지 가려요. 예를 들어 고객 기록에 접근하는 공개 서비스의 결함은 즉시 고쳐야 하지만, 격리된 테스트 환경의 같은 결함은 닿을 수 없을 수 있어요. 개발자는 이 결과를 Daybreak를 거쳐 Codex로 가져가 패치를 다듬고, 취약점이 닫히는지와 기존 동작이 깨지지 않는지 시험한 뒤 근거와 결과를 검토하고 병합할 수 있어요.

- 로빈후드의 CISO 에반 매커너리(Evan McHenry)는 이 검토가 평가에서 수정 품질을 높였다고 말했어요.
- 노션의 플랫폼 보안 책임자 제이컵 브래킷(Jacob Brackett)은 영향이 큰 취약점의 우선순위를 정하고 패치를 빠르게 병합하는 데 도움이 됐다고 했어요.

### 공동 엔지니어링 프로그램

AI 프로젝트를 운영 단계로 옮기는 데 도움을 달라는 기업 요청에 따라 두 회사가 공동 엔지니어링 프로그램을 시작해요. AWS, OpenAI, OpenAI Deployment Company의 현장 배치 엔지니어(FDE)가 고객의 AWS 환경 안에서 고객의 데이터·시스템·통제 체계를 그대로 쓰며 함께 일해요. OpenAI는 클라우드 사업자와 AI 기업이 고객 환경에서 FDE를 공동으로 운영하는 첫 사례라고 설명했어요.
