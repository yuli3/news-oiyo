---
id: trend-3a66ee9a85b090c6
title: "sundowndev/phoneinfoga"
titleKo: "PhoneInfoga: 전화번호 정보 수집(OSINT) 프레임워크"
sourceUrl: https://github.com/sundowndev/phoneinfoga
summary: "PhoneInfoga는 전화번호를 위한 정보 수집 프레임워크예요. 국가·지역·통신사·회선 유형 같은 기본 정보를 모으고 외부 API·전화번호부·검색엔진으로 OSINT 조사를 도와요. 안정적이지만 더는 유지보수되지 않고, GPL-3.0 라이선스예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

GitHub 저장소 sundowndev/phoneinfoga의 README 전문을 읽고 정리했어요.

### 전화번호 정보 수집 프레임워크

sundowndev/phoneinfoga는 전화번호를 위한 정보 수집 프레임워크예요. 먼저 국가, 지역, 통신사, 회선 유형 같은 기본 정보를 모은 뒤, 여러 기법으로 VoIP 제공업체나 번호 소유자를 찾아보려고 시도해요.

### 주요 기능

- 전화번호가 존재하는지 확인해요.
- 국가, 지역, 회선 유형, 통신사 같은 기본 정보를 모아요.
- 외부 API, 전화번호부, 검색엔진을 활용한 OSINT 발자국 조사를 해요.
- 평판 보고서, 소셜 미디어, 일회용 번호 등을 확인해요.
- 브라우저에서 그래픽 사용자 인터페이스로 스캔을 실행해요.
- REST API와 Go 모듈로 프로그램 방식으로 사용할 수 있어요.

### 사용 방식과 한계

도구는 효과적으로 쓰려면 설정해야 하는 스캐너 모음과 함께 동작해요. 모든 것을 자동화하는 것은 아니고 전화번호 조사를 돕는 도구예요.

README는 이 도구가 하지 않는 일도 밝혀요. 관련성 있거나 검증된 데이터를 제공한다고 주장하지 않아요. 전화번호나 그 소유자를 실시간으로 추적하거나 정확한 위치를 파악하는 것도 허용하지 않아요. 전화번호를 해킹하는 것도 허용하지 않아요.

### 프로젝트 상태

이 프로젝트는 안정적이지만 유지보수가 중단됐어요. 앞으로 발생할 버그는 수정되지 않을 수 있고 저장소는 언제든 아카이브될 수 있어요.

### 라이선스·지원

이 도구는 GNU General Public License v3.0으로 라이선스돼요. 아이콘은 Freepik이 flaticon.com에서 만든 것으로 CC 3.0 BY 라이선스예요. 후원(Support) 섹션에는 DigitalOcean 추천 링크와 후원 배지가 있어요.

### 문서

설치와 사용법은 README 대신 공식 문서 사이트(sundowndev.github.io/phoneinfoga)에 정리돼 있고, REST API용 Swagger 문서와 Go 모듈 경로(github.com/sundowndev/phoneinfoga/v2)도 안내돼요. 저장소에는 Dockerfile도 있고 Docker Hub 이미지 배지가 달려 있어요.
