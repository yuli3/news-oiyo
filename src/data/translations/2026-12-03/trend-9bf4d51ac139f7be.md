---
id: trend-9bf4d51ac139f7be
title: "grokability/snipe-it"
titleKo: "grokability/snipe-it: 무료 오픈소스 IT 자산·라이선스 관리 시스템"
sourceUrl: https://github.com/grokability/snipe-it
summary: "Snipe-IT는 누가 어떤 노트북을 쓰는지, 언제 샀는지, 소프트웨어 라이선스는 어떻게 되는지를 관리하는 오픈소스 IT 자산 관리 웹앱이에요. README 기준 MDM·RMM 동기화 어댑터 26개와, Claude·ChatGPT 같은 시스템이 재고 데이터를 실시간으로 조회·수정할 수 있는 MCP 서버를 내장했어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-03
---

GitHub 저장소 README를 기준으로 옮겼어요.

### 어떤 프로젝트인가

Snipe-IT는 IT 운영의 자산 관리를 위한 FOSS 프로젝트예요. 누가 어떤 노트북을 갖고 있는지, 감가상각을 제대로 하려면 언제 샀는지, 소프트웨어 라이선스는 어떻게 다루는지 같은 일을 맡아요. 활발히 개발 중이고 릴리스도 자주 낸다고 해요.

웹 기반 소프트웨어라서 실행 파일(.exe)이 없고, 웹 서버에 올려 브라우저로 접속해 써요. macOS, 각종 Linux, Windows에서 돌아가고 Docker 이미지도 있어요.

### 주요 기능

- 모바일 친화적이라 이동 중에도 자산을 갱신할 수 있어요
- 체크인·체크아웃 알림을 Slack/Teams로 보내요
- 빠른 대여를 위한 미리 정한 "kit", SAML SSO 로그인
- Jamf2Snipe나 Jira를 통한 JAMF 연동
- 세밀한 권한을 가진 역할 기반 그룹, 사용자 간 쉬운 물품 이전
- 사용자별 라이트/다크 모드, 물품 수령 시 선택적 전자 서명
- JSON REST API
- 55개 넘는 언어 번역과 사용자별 언어 설정
- 원클릭(또는 cron) 백업
- Active Directory/LDAP 로그인·사용자 동기화, Google Secure LDAP 동기화, SCIM 자동 프로비저닝
- CSV 가져오기, 한 설치에서 여러 회사 지원
- 새 기능: 네이티브 MDM/RMM 동기화 어댑터, 캘린더 보기, 네이티브 MCP 서버

### 동기화 어댑터

README는 동기화 어댑터가 26개이고 계속 늘고 있다고 해요. 목록에는 Action1, Addigy, Apple Business Manager, Custom HTTP, Fleet, Google Workspace(ChromeOS), Iru(Kandji), Jamf Platform·Jamf Pro·Jamf School, JumpCloud, Kaseya VSA 10, Landscape, Level.io, ManageEngine Endpoint Central, Meraki Systems Manager, Microsoft Intune, Mosyle Business·Mosyle Manager, NinjaOne, Omnissa Workspace ONE, osctrl, Sophos Central, UniFi·UniFi Access, Zentral이 있어요. 쓰는 MDM·RMM 도구와 연결해 모든 도구의 정보를 최신으로 맞추려는 목적이에요.

### MCP 서버

Snipe-IT에는 MCP 서버가 들어 있어서 Claude나 ChatGPT 같은 다른 시스템이 Snipe-IT 재고 데이터를 실시간으로 조회하고 수정할 수 있어요.

### 데모와 설치

가입 없이 쓰는 공개 샌드박스가 두 개 있어요. 안정 릴리스용 demo.snipeitapp.com과, 아직 안 나온 기능을 미리 보는 develop 브랜치용 develop.snipeitapp.com이에요. 공개 데모이니 실제 자산·라이선스·사용자 정보를 넣지 말라고 하고, 데이터는 하루에 여러 번 초기화돼요. 설치는 별도 설치 매뉴얼과 요구사항 문서를 보라고 안내해요.

### 보안 신고와 기여 정책

- 취약점은 일반 이슈가 아니라 GitHub Security Advisories나 security@snipeitapp.com으로 신고해 달라고 해요. 보통 영업일 5일 안에 답하고, 대부분 최초 공개 후 1주일 안에 수정판을 낸다고 해요. 버그 바운티(금전 보상)는 없어요.
- 완전히 자동화된 도구가 만든 이슈나 PR은 보내지 말라고 해요. 메인테이너가 재량으로 닫고 해당 계정을 차단할 수 있다고 밝혔어요(AI Contribution Policy). 기여는 이슈에서 사람 대 사람 논의를 거쳐 오는 게 병합 가능성이 가장 높다고 해요.

### 생태계

REST API가 나온 뒤 서드파티 개발자들이 SnipeSharp(.NET), SnipeitPS(PowerShell), jamf2snipe, Kubernetes Helm 차트 등 여러 라이브러리·모듈을 만들었어요. 공식 모바일 앱은 베타이고 TestFlight(iOS)와 Google Play로 받을 수 있어요. 서드파티 라이브러리는 Snipe-IT가 지원하거나 보증하지 않는다고 적혀 있어요.
