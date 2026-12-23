---
id: trend-97e1e4fd2af6b675
title: "makeplane/plane"
titleKo: "Plane: Jira·Linear 대안을 내세운 오픈소스 프로젝트 관리 도구"
sourceUrl: https://github.com/makeplane/plane
summary: "Plane은 Jira, Linear, Monday, ClickUp의 대안을 표방하는 오픈소스 프로젝트 관리 도구예요. 작업 항목, 사이클(스프린트), 모듈, 뷰, 페이지, 분석 기능을 갖췄고 클라우드나 Docker·Kubernetes 자체 호스팅으로 쓸 수 있어요. 라이선스는 AGPL-3.0이에요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-23
---
GitHub 저장소 페이지와 README 전문을 읽고 정리했어요.

### Plane은 어떤 도구인가요
- 작업 추적, 스프린트, 문서, 트리아지를 한곳에서 다루는 오픈소스 프로젝트 관리 도구예요.
- Jira, Linear, Monday, ClickUp의 대안을 내세워요.

### 주요 기능
- 작업 항목(Work items): 리치 텍스트 편집기, 파일 업로드, 하위 항목, 이슈 참조를 지원해요.
- 사이클(Cycles): 스프린트처럼 진행 상황을 추적하고 번다운 차트를 보여줘요.
- 모듈(Modules): 큰 프로젝트를 작은 단위로 나눠 관리해요.
- 뷰(Views): 필터를 저장하고 공유할 수 있어요.
- 페이지(Pages): AI 도움을 받아 메모를 쓰고, 이를 작업 항목으로 바꿀 수 있어요.
- 분석(Analytics): 실시간 분석을 제공해요.

### 설치와 배포
- Plane Cloud(호스팅, 무료 가입)나 자체 호스팅 중에서 고를 수 있어요.
- 자체 호스팅은 Docker와 Kubernetes를 지원하고, 배포 가이드는 개발자 문서에 있어요.
- 인스턴스 관리자는 'God mode' 패널에서 설정을 바꿀 수 있어요.

### 기술 스택과 구성
- 프런트엔드는 React Router, 백엔드는 Django, 그리고 Node.js를 써요. 저장소 토픽에는 PostgreSQL, Redis, Vite, TypeScript도 있어요.
- apps, packages, deployments 등으로 나뉜 모노레포이며 pnpm과 Turbo를 써요.

### 기여와 보안
- 버그와 기능 요청은 GitHub 이슈로, 문서 수정은 별도 문서 저장소로 보내요. GitHub Discussions와 포럼도 있어요.
- 보안 취약점은 공개 이슈가 아니라 SECURITY.md 절차에 따라 비공개로 제보해야 해요.

### 저장소 현황
- 페이지 기준 스타 약 6.19만 개, 포크 약 6,300개예요. 라이선스는 AGPL-3.0이에요.
