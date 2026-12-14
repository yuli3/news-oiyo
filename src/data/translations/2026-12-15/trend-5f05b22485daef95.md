---
id: trend-5f05b22485daef95
title: "Discovery with trust: How we are connecting the agentic web with ARD and AI Catalog"
titleKo: "신뢰할 수 있는 발견: ARD와 AI Catalog로 에이전틱 웹을 연결하는 방법"
sourceUrl: https://developers.googleblog.com/connecting-the-agentic-web-with-ard-and-ai-catalog
summary: "Google은 에이전트·스킬·MCP 서버를 안전하게 찾기 위한 오픈 사양 AI Catalog과 ARD(Agentic Resource Discovery)를 소개했어요. SAP가 Agent Gateway에 정식 도입했고 AWS·Microsoft·GitHub·Cisco·Snowflake·Hugging Face·GoDaddy 등이 참여하며, 신원·서명·실행 권한 분리·게이트웨이 정책 같은 신뢰 장치를 강조해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-15
---

Google Developers Blog에 2026년 12월 14일 Junjie Bu와 Alan Blount가 쓴 글이에요. 하드코딩한 서버 주소, 고정된 에이전트 카드, 검증되지 않은 도구 목록은 실제 운영에서 무너진다며, 여러 플랫폼이 오픈 에이전트 발견 방식으로 모이고 있다고 해요.

### 오픈 발견 스택
- AI Catalog은 `/.well-known/ai-catalog.json`에 기계가 읽을 수 있는 AI 리소스 목록을 게시해요.
- ARD는 `/.well-known/ard.json`에 검색용 매니페스트를 게시하고, 런타임에 카탈로그를 질의하며 연합 추천(referral)을 라우팅해요. ARD는 AI Catalog 위에 만들어졌어요.

### 다루는 리소스 4가지
1. **Agent Plugins**: 필수 `plugin.json`에 선택적으로 `skills/`와 `mcp.json`을 묶어요.
2. **Agent Skills**: `SKILL.md`와 여러 파일 묶음이에요. 파인더는 `representativeQueries`로 순위를 매기고, 하네스는 필요한 만큼만 점진적으로 불러와요.
3. **MCP 클라이언트·서버**: MCP Server Card로 설명돼요. 클라이언트는 ARD 파인더에 `POST /search`로 질의하고, 카드에서 전송 엔드포인트와 프로토콜 버전을 확인해요.
4. **A2A 에이전트**: 자기 신원을 가져요. Agent Card가 역량을 선언하고, `urn:air:` 식별자·게시자 메타데이터·서명된 신뢰 매니페스트가 에이전트를 신원에 묶어요.

### 도입 사례: SAP Agent Gateway
SAP는 AI Catalog과 ARD를 SAP Agent Gateway에 넣었고, SAP 제품을 프로비저닝한 고객에게 정식 제공해요. 설계 단계에서 ARD 발견과 테넌트 ACL을 설정한 뒤 런타임은 이렇게 흘러가요.
1. 수요 급증으로 재고 부족이 생겨요.
2. 조달 담당자가 외부 AI 클라이언트에 긴급 RFP를 요청해요.
3. SAP Agent Gateway가 신원과 테넌트 ACL을 확인하고, A2A 호출을 SAP Ariba로 보내 RFP 초안을 만들어요.
4. 담당자가 초안을 검토·승인해요.
5. SAP Ariba가 소싱 이벤트를 만들고 그 ID와 링크를 A2A로 돌려줘요.

### 참여 기업
- **AWS**: ARD가 AWS Agent Registry를 보완하며, 레지스트리를 한곳에 모으지 않고도 클라우드 간 연합 발견을 가능하게 한다고 설명해요. Agent Plugins 운영위원회에 창립 핵심 메인테이너가 있어요.
- **Microsoft·GitHub·VS Code**: Microsoft는 ARD 사양을 함께 만들었고 Agent Plugins 핵심 메인테이너가 있어요. GitHub은 GitHub Agent Finder를 내놓았고 Copilot과 VS Code가 Agent Plugins를 지원해요.
- **Cisco Outshift·AGNTCY**: ARD를 공동 저술했고, 오픈소스 AGNTCY Agent Directory Service 기반의 Cisco AI Catalog을 운영해요.
- **Snowflake**: Snowflake RBAC 아래에서 Cortex 에이전트를 ARD로 찾고 호출할 수 있게 해요.
- **Hugging Face**: Hub와 CLI에 스킬·ML 앱·MCP 서버용 ARD 발견을 넣었어요.
- **GoDaddy**: 에이전트 이름을 검증하는 Agent Name Service(ANS)를 오픈소스로 공개했어요. X.509 신원·서버 인증서, 선택적 DANE/TLSA 고정, IETF SCITT COSE 영수증을 내는 추가 전용 투명성 로그를 묶어요.
- **Google**: ARD·AI Catalog·A2A·Agent Plugins 작성에 참여했고, Chrome Lighthouse에 `ard.json` 적합성을 DevTools에서 점검하는 감사를 넣었어요.
- Databricks, NVIDIA, Salesforce, ServiceNow 엔지니어도 ARD 설계에 참여했어요.

### 새 연구 논문
MIT Media Lab(Project NANDA), Cisco Outshift(AGNTCY), Google 연구진이 "A Global Switchboard for the Agentic Web: Connecting Discovery Islands Across Enterprises, SMBs, and Individuals"를 냈어요. 저자는 Ramesh Raskar, Pradyumna Chari, Luca Muscariello, Samuel Sharaf, Junjie Bu, Karan Bharadwaj, Vijoy Pandey예요. 새 형식을 만들지 않고 AI Catalog과 ARD를 표준 형식으로 받아들여 그 위에 전역 해석을 얹었다고 해요.

### 신뢰 없는 발견은 공격 표면일 뿐
플랫폼이 확인해야 할 통제 4가지를 들어요.
1. **신원·네임스페이스 소유권**: DNS 권한, SPIFFE/SPIRE, W3C DID, Agent Name Service 등으로 확인해요.
2. **암호학적 출처**: RFC 8785 JSON 정규화와 분리 JWS 서명을 쓴 `trustManifest`, 또는 Sigstore로 서명하고 투명성 로그를 남긴 OCI 아티팩트를 써요.
3. **메타데이터와 실행 권한 분리**: 공개 메타데이터는 읽을 수 있게 하되, 호출에는 OAuth·mTLS·결제 토큰을 요구해요.
4. **엔터프라이즈 게이트웨이 정책**: 모든 교차 도메인 질의와 호출에 데이터 유출 방지, 속도 제한, 허용 목록, 감사 로그를 적용해요.

### 내 카탈로그를 갖고 남의 것도 쓰기
기업은 자기 도메인의 `/.well-known/`에 `ard.json`과 `ai-catalog.json`을 직접 게시할 수 있어요. NandaIndex는 자기 인덱스를 AI Catalog 형식으로 제공하고, 카드를 믿기 전에 도메인 소유를 확인해요. 자체 well-known 엔드포인트를 운영하는 도메인이라면 자기 AI Catalog을 기준 정보로 삼고, NANDA 쪽 항목은 선택 사항이에요.

### 발견의 섬들
- DNS-SD·SVCB/HTTPS 같은 DNS 기반 서비스 바인딩을 쓰는 대기업
- 웹사이트·에이전트 카드·런타임이 서로 다른 세 업체에 흩어진 동네 빵집 같은 소상공인
- 도메인의 `/.well-known/`에 쓸 수 없는 개인 개발자·연구자
- 금융·의료·통신 같은 주권·업종별 레지스트리

### 지금 쓸 수 있는 파인더와 참여 방법
- GitHub Agent Finder, Hugging Face Discover, Cisco AI Catalog, Ora Directory, AGNTCY Agent Directory Service, Desvela ARD Registry, Nevermined, NeuralWeb 등이 이미 검색 엔드포인트나 MCP 주소를 제공해요.
- 코딩 에이전트를 ARD 파인더에 연결하고, `representativeQueries`를 넣은 `ard.json`을 게시한 뒤 Lighthouse 감사를 돌려 보라고 권해요. 논문을 읽고 GitHub의 ARD·AI Catalog 워킹그룹에 참여할 수도 있어요.
