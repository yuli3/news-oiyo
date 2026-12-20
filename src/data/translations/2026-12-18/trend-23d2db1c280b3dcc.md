---
id: trend-23d2db1c280b3dcc
title: "karanpratapsingh/system-design"
titleKo: "karanpratapsingh/system-design: 기초부터 면접까지 다루는 무료 시스템 디자인 강좌"
sourceUrl: https://github.com/karanpratapsingh/system-design
summary: "karanpratapsingh/system-design은 IP·DNS·로드밸런싱 같은 네트워크 기초부터 데이터베이스, 메시징, 마이크로서비스, 면접 대비 사례 설계까지 다루는 무료 시스템 디자인 강좌 저장소예요."
translationStatus: partial
translatedBy: "Claude"
translatedAt: 2026-12-20
---

저장소 README의 앞부분(목차와 첫 장 일부)과 면접·다음 단계·참고문헌 절을 읽고 정리했어요. README 전체가 30만 자가 넘는 강좌라 모든 장을 읽지는 않았어요.

### 어떤 저장소인가요
Karan Pratap Singh이 만든 시스템 디자인 강좌예요. 같은 내용이 저자 웹사이트와 Leanpub 전자책으로도 나와 있어요. README는 "시스템 디자인이란 특정 요구 사항을 만족하는 시스템의 아키텍처, 인터페이스, 데이터를 정의하는 과정"이라고 설명하고, 인프라부터 데이터 저장 방식까지 모두 고려해야 하며 나중에 바로잡기 어려운 초기 결정이라 중요하다고 말해요.

### 목차 구성
- **1장**: IP, OSI 모델, TCP와 UDP, DNS, 로드밸런싱, 클러스터링, 캐싱, CDN, 프록시, 가용성, 확장성, 스토리지
- **2장**: 데이터베이스와 DBMS, SQL·NoSQL과 비교, 복제, 인덱스, 정규화·비정규화, ACID와 BASE, CAP·PACELC 정리, 트랜잭션과 분산 트랜잭션, 샤딩, 일관된 해싱, 데이터베이스 페더레이션
- **3장**: N계층 아키텍처, 메시지 브로커·큐, 발행-구독, ESB, 모놀리스와 마이크로서비스, 이벤트 기반 아키텍처, 이벤트 소싱, CQRS, API 게이트웨이, REST·GraphQL·gRPC, 롱 폴링·웹소켓·SSE
- **4장**: 지오해싱과 쿼드트리, 서킷 브레이커, 레이트 리미팅, 멱등성, 서비스 디스커버리, SLA·SLO·SLI, 재해 복구, VM과 컨테이너, OAuth 2.0과 OIDC, SSO, SSL·TLS·mTLS
- **5장**: 시스템 디자인 면접, 그리고 URL 단축기·WhatsApp·Twitter·Netflix·Uber 설계 사례

### 내용 맛보기
첫 장의 IP 절은 IPv4(32비트, 약 40억 개 주소)와 IPv6(128비트, 1998년 도입)를 비교하고, 공인·사설·고정·동적 IP의 차이를 예시와 함께 설명해요. OSI 모델 절은 7계층을 위에서부터 하나씩 풀어 줘요.

면접 장은 시스템 디자인 면접에 정답이 없고, 면접관과 주고받는 양방향 성격이 특징이며 경력 수준에 따라 기대치가 다르다고 짚어요. 그래서 먼저 문제 범위와 기능 요구 사항을 질문으로 분명히 하라고 권해요.

### 다음 단계와 참고 자료
강좌를 마친 뒤에는 마틴 클레프만의 분산 시스템 강의, 《System Design Interview》, microservices.io, 서버리스, 쿠버네티스 자료와 기업 엔지니어링 블로그를 보라고 추천해요. 참고 자료로는 Cloudflare 학습 센터, AWS 블로그, System Design Primer, Microsoft 아키텍처 패턴 등을 들어요.
