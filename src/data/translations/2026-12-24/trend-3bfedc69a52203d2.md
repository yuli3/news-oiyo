---
id: trend-3bfedc69a52203d2
title: "crowdsecurity/crowdsec"
titleKo: "CrowdSec: 커뮤니티 블록리스트를 갖춘 오픈소스 IDS/IPS·WAF·봇 탐지 도구"
sourceUrl: https://github.com/crowdsecurity/crowdsec
summary: "CrowdSec는 Linux, Windows, Docker, Kubernetes 등에서 동작하는 오픈소스 IDS/IPS·WAF·봇 탐지 도구예요. 로그와 HTTP 요청을 분석해 악성 IP를 막고, 사용자들이 보고한 공격으로 실시간 커뮤니티 블록리스트를 만들어 서로를 보호해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-24
---

원문 GitHub 저장소 README를 읽고 정리했어요.

### CrowdSec 개요
- CrowdSec는 오픈소스이자 참여형 보안 도구로, 크라우드소싱으로 서버를 지키고 악성 IP를 막아 줘요.
- 보안 엔진으로 탐지·차단하고, 네트워크에 기여하면 실시간 커뮤니티 블록리스트를 활용할 수 있어요.
- 이름 그대로 Crowd-Security예요. 사용자가 겪은 위협을 공유해 모두가 서로를 보호하는 구조예요.

### 주요 구성 요소
- **범용 보안 엔진**: IDS/IPS와 WAF를 하나로 묶었어요. 로그 소스와 HTTP 요청을 분석해 악성 행동을 찾고, 리메디에이션 구성 요소(바운서)로 실제 차단을 해요. 탐지 규칙은 허브에서 MIT 라이선스로 제공돼요.
- **커뮤니티 블록리스트**: CrowdSec가 악성으로 판단한 IP를 모은 목록이에요. 이 목록의 IP는 시스템에 닿기 전에 선제적으로 차단돼요.
- **콘솔**: 보안 스택을 모니터링·시각화·자동화하고, 추가 블록리스트와 프리미엄 기능을 쓸 수 있어요.
- **지원 플랫폼**: Linux, Windows, Docker, OPNsense, Kubernetes 등에 몇 분 만에 설치할 수 있다고 해요.

### 다른 도구와 비교
- **fail2ban**: 같은 로그를 읽고 같은 IP를 막지만, CrowdSec는 탐지와 대응이 분리돼 있어요. 한 머신에서 로그를 파싱하고 방화벽, 리버스 프록시, CDN 등 다른 곳에서 차단할 수 있어요. 한 사용자를 공격한 IP가 다른 사용자에게 닿기 전에 막힐 수 있다는 점도 달라요.
- **ModSecurity·Coraza·naxsi**: AppSec 구성 요소는 Coraza 기반 WAF라서 SecLang 규칙과 OWASP Core Rule Set을 그대로 불러올 수 있어요. 여기에 YAML 규칙 형식을 더하고, 로그 기반 엔진과 IP 평판·대응 계층을 공유해요.
- **봇·스크레이퍼 탐지**: 의심스러운 요청에 난이도를 조절할 수 있는 JavaScript 작업 증명(proof-of-work) 챌린지를 보내요. 헤드리스 브라우저와 스크레이퍼는 막고, Googlebot 같은 검증된 크롤러는 통과시켜요.

### "여기서 탐지하고, 저기서 대응"
- 현대 인프라를 염두에 두고 설계돼, 여러 소스의 로그를 한곳에서 분석하고 애플리케이션·시스템·인프라 등 여러 계층에서 위협을 막을 수 있어요.
- 브루트 포스, 포트 스캔, 웹 스캔 같은 기본 시나리오가 들어 있고, 허브에서 시나리오를 더 받거나 직접 고치고 만들 수 있어요.

### 참고 자료
- 콘솔, 문서, Discord, 허브, 공개 로드맵, CrowdSec Academy 강좌, 기업 웹사이트 링크가 README에 정리돼 있어요.
- 라이선스는 MIT예요.
