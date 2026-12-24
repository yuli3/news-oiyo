---
id: trend-37d1fd65e0a36eb2
title: "paperless-ngx/paperless-ngx"
titleKo: "paperless-ngx: 종이 문서를 검색 가능한 온라인 아카이브로 바꾸는 문서 관리 시스템"
sourceUrl: https://github.com/paperless-ngx/paperless-ngx
summary: "paperless-ngx는 종이 문서를 검색 가능한 온라인 아카이브로 바꿔 주는 커뮤니티 지원 문서 관리 시스템이에요. Paperless와 Paperless-ng의 공식 후속 프로젝트로 docker compose로 쉽게 설치할 수 있어요. 데이터가 암호화 없이 저장되니 신뢰할 수 있는 서버에서만 돌려야 해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-25
---

### paperless-ngx 소개

paperless-ngx는 실물 문서를 검색 가능한 온라인 아카이브로 바꿔 주는 문서 관리 시스템이에요. 문서를 디지털로 보관해 종이를 덜 쌓아 둘 수 있도록 돕는 것이 목표예요.

이 프로젝트는 원래 Paperless와 Paperless-ng의 공식 후속 프로젝트이고, 커뮤니티가 지원해요. 프로젝트 발전과 지원의 부담을 여러 사람이 나눠 맡도록 설계됐고, 참여를 권하고 있어요.

데모는 demo.paperless-ngx.com에서 볼 수 있고 로그인 정보는 demo / demo예요. 데모 내용은 자주 초기화되므로 기밀 정보는 올리면 안 돼요.

### 기능

전체 기능 목록과 스크린샷은 공식 문서에서 확인할 수 있어요.

### 시작하기

가장 쉬운 배포 방법은 docker compose예요. 저장소의 /docker/compose 폴더에 있는 설정 파일은 GitHub 컨테이너 레지스트리에서 이미지를 받도록 돼 있어요. 바로 시작하고 싶다면 README에 있는 설치 스크립트로 docker compose 환경을 자동 구성할 수 있어요. 다른 설치 방법과 Paperless-ng에서 옮겨 오는 방법도 문서에 자세히 나와 있어요. 문서 주소는 docs.paperless-ngx.com이에요.

### 기여와 번역

버그 수정, 기능 개선, 화면 수정 같은 기여는 언제든 환영해요. 큰 기능을 구현하려면 먼저 논의를 시작해 달라고 요청해요. 프론트엔드, CI/CD 등 여러 팀이 있어 지속적으로 참여하고 싶은 사람은 GitHub이나 Matrix 방으로 연락하면 돼요.

paperless-ngx는 여러 언어로 제공되고 번역은 Crowdin에서 조율해요. 자세한 내용은 CONTRIBUTING.md에 있어요. 기능 요청은 GitHub Discussions에 올리고 다른 사람의 아이디어에 투표할 수 있어요. 버그는 이슈로, 질문은 토론으로 남기면 돼요.

### 보안 주의 사항

문서 스캐너는 주민번호(사회보장번호), 세금 기록, 청구서처럼 민감한 문서를 다룰 때가 많아요. paperless-ngx는 데이터를 암호화하지 않고 평문으로 저장하기 때문에 신뢰할 수 없는 호스트에서는 절대 실행하면 안 돼요. 보안에 대한 보장은 없으며 사용 책임은 본인에게 있다고 밝히고 있어요. 가장 안전한 방법은 백업을 갖춘 집 안의 로컬 서버에서 돌리는 것이에요.

### 저장소 정보

라이선스는 GPL-3.0이고, 저장소는 GitHub에서 4만 개가 넘는 스타를 받은 인기 프로젝트예요.
