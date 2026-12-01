---
id: trend-6dcb87eaabee3c3a
title: "nats-io/nats-server"
titleKo: "nats-io/nats-server: NATS 메시징 서버 저장소"
sourceUrl: https://github.com/nats-io/nats-server
summary: "CNCF 프로젝트인 메시징 시스템 NATS의 서버 저장소예요. 40개 넘는 클라이언트 언어 구현이 있고, 온프레미스·클라우드·엣지·라즈베리 파이에서 돌릴 수 있다고 소개해요. 라이선스는 Apache 2.0이에요."
translationStatus: full
sourceShort: true
translatedBy: Claude
translatedAt: 2026-12-02
---

NATS 서버의 GitHub 저장소예요. README는 설치·사용법보다 외부 문서로 안내하는 짧은 소개 페이지라서, 그 내용을 기준으로 옮겼어요.

### NATS란

README는 NATS를 디지털 시스템, 서비스, 기기를 위한 "단순하고 안전하며 성능 좋은 통신 시스템"이라고 소개해요. 클라우드 네이티브 컴퓨팅 재단(CNCF) 프로젝트이고, 클라이언트 언어 구현이 40개가 넘어요. 서버는 온프레미스, 클라우드, 엣지, 라즈베리 파이에서도 돌릴 수 있으며, 현대 분산 시스템의 설계와 운영을 안전하고 단순하게 해 준다고 해요.

### README 구성

- **문서**: 공식 웹사이트, 공식 문서, FAQ, 소개 영상, NATS의 탄생과 설계 철학을 다룬 SCALE 13x 발표 링크
- **연락**: 트위터, 질문용 Google Groups 포럼, 메인테이너·커뮤니티와 대화하는 Slack
- **기여**: CONTRIBUTING.md 가이드와 이슈·PR을 올릴 GitHub 조직 안내
- **로드맵·도입 사례**: nats.io의 로드맵과 도입 기관 목록 링크(본문에 세부 내용은 없어요)
- **보안**: OSTIF(Open Source Technology Improvement Fund)를 통해 의뢰한 Trail of Bits의 외부 보안 감사 보고서(2025년 4월)가 있고, 취약점 신고용 보안 연락처를 안내해요.
- **라이선스**: 따로 표시한 경우를 빼면 Apache License 2.0이에요.

### 저장소 현황(조회 시점)

별 20.7k, 포크 1.9k, 워처 385, 열린 이슈 445개, 열린 PR 89개, main 브랜치 커밋 13,133개예요. 토픽과 import 경로로 보아 Go로 작성된 서버예요.
