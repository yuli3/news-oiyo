---
id: trend-37d1fd65e0a36eb2
title: "paperless-ngx/paperless-ngx"
sourceUrl: https://github.com/paperless-ngx/paperless-ngx
summary: "Paperless-ngx는 종이 문서를 스캔·색인해 검색 가능한 온라인 보관소로 바꿔 주는 커뮤니티 문서 관리 시스템이에요. Paperless·Paperless-ng의 공식 후속작이고 docker compose로 쉽게 배포하며, 정보가 암호화 없이 저장돼 신뢰할 수 있는 호스트에서만 쓰라고 해요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub 저장소 paperless-ngx/paperless-ngx의 README를 옮겼어요. 저장소 소개는 "문서를 스캔하고 색인하고 보관하는, 커뮤니티가 지원하는 강화된 문서 관리 시스템"이에요. 읽은 시점에 스타 4만8800개, 포크 3500개였고 라이선스는 GPL-3.0이에요.

### 어떤 프로젝트인가

- 실물 문서를 검색 가능한 온라인 보관소로 바꿔, 말 그대로 종이를 덜(less paper) 갖게 해 주는 문서 관리 시스템이에요.
- 원래의 Paperless와 Paperless-ng의 공식 후속 프로젝트이고, 프로젝트를 발전시키고 지원하는 책임을 여러 사람으로 이뤄진 팀에 나누려고 만들었다고 해요.
- Fyra Stack의 지원으로 데모 사이트가 있어요. 데모 내용은 자주 초기화되며 기밀 정보를 올리지 말라고 해요.
- 저장소 토픽에는 ai, angular, django, ocr, pdf, llm, machine-learning 등이 달려 있어요. 전체 기능 목록과 스크린샷은 공식 문서에 있다고 안내해요.

### 시작하기

- 가장 쉬운 배포 방법은 docker compose예요. `/docker/compose` 디렉터리의 파일이 GitHub 컨테이너 레지스트리에서 이미지를 받아요.
- 설치 스크립트로 docker compose 환경을 바로 구성할 수도 있어요.
- 다른 설치 방법과 단계별 안내는 문서에 있어요. Paperless-ng에서 옮겨 오는 건 새 Docker 이미지로 바꾸기만 하면 된다고 해요.

### 참여 방법

- 버그 수정, 기능 개선, 화면 수정 등 기여를 환영하고, 큰 기능은 먼저 토론을 열어 달라고 해요.
- GitHub과 Matrix 방에서 함께할 사람을 찾고 있고 프런트엔드, CI/CD 등 여러 팀이 있어요.
- 번역은 Crowdin에서 조율하고, 기능 요청은 GitHub Discussions에서 투표로 모으며, 버그는 이슈로 받아요.

### 중요한 주의사항

문서 스캐너로는 주민번호, 세금 기록, 청구서 같은 민감한 문서를 스캔하는 경우가 많아요. Paperless-ngx는 정보를 암호화 없이 평문으로 저장하므로 신뢰할 수 없는 호스트에서 절대 돌리지 말라고 해요. 보안은 보장하지 않으니(노력은 한다고 해요) 본인 책임으로 쓰라고 하며, 가장 안전한 방법은 백업을 갖춘 집 안의 로컬 서버라고 권해요.
