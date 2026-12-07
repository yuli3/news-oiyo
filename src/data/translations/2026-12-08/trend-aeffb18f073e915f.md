---
id: trend-aeffb18f073e915f
title: "Infisical/infisical"
titleKo: "Infisical: 비밀값·인증서·키·특권 접근·AI 에이전트 접근을 한곳에서 관리하는 오픈소스 보안 인프라 플랫폼"
sourceUrl: https://github.com/Infisical/infisical
summary: "Infisical은 비밀값, 인증서, 암호화 키, 특권 접근(PAM), AI 에이전트 접근을 한 플랫폼에서 관리하는 오픈소스 보안 인프라예요. 클라우드로 쓰거나 Docker로 직접 호스팅할 수 있고, 라이선스는 MIT(ee 디렉터리 제외)예요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-08
---

### Infisical이란

Infisical은 팀이 비밀값(secrets), 인증서, 특권 접근 관리(PAM), AI 에이전트 접근을 다루는 데 쓰는 오픈소스 보안 인프라 플랫폼이에요. 보안 도구를 보안팀만이 아니라 모두가 쓰기 쉽게 만들겠다는 목표로, 개발자 경험을 처음부터 다시 설계하고 있다고 해요.

### 주요 기능

- **비밀값 관리**: 대시보드, GitHub·Vercel·AWS 등으로의 Secret Syncs(Terraform·Ansible 연동 포함), 버전 관리와 특정 시점 복구, PostgreSQL·MySQL·AWS IAM 등의 비밀값 자동 회전, 필요할 때 일회성 비밀값을 만드는 Dynamic Secrets, 기간·조회 수가 지나면 만료되는 링크 공유, Kubernetes Operator, 코드 수정 없이 주입하는 Infisical Agent를 제공해요.
- **Honey Tokens**: 진짜 비밀값 옆에 미끼 자격증명을 심어 두고, 누군가 쓰려 하면 바로 알림을 받아요.
- **비밀값 스캔**: GitHub·GitLab·Bitbucket 저장소 전체 이력과 새 푸시를 검사하고, CLI로 로컬 파일과 git 이력을 스캔하며 pre-commit 훅으로 비밀값이 든 커밋을 막아요. 스캐너는 140가지가 넘는 비밀값 유형을 다룬다고 해요.
- **인증서 관리**: 내부 CA, Let's Encrypt·DigiCert·Microsoft AD CS 같은 외부 CA 연동, API·ACME·EST·SCEP 발급과 CRL을 포함한 수명주기 관리, 네트워크 인증서 탐색, AWS Certificate Manager·Azure Key Vault 동기화, 만료 알림, 코드 서명을 지원해요.
- **KMS**: 키 생성·회전·가져오기·내보내기, 암·복호화와 서명·검증, MAC, KMIP, Kubernetes 저장 데이터 암호화와 Sigstore Cosign 서명 연동을 제공해요.
- **PAM**: SSO 신원으로 PostgreSQL·SSH·Kubernetes·Active Directory에 적시(JIT) 접근하고, 세션 녹화, 자격증명 회전, 브라우저 기반 접속(SSH·RDP·PostgreSQL·MySQL·Redis), 승인형 접근 요청, 특권 계정 탐색을 지원해요.
- **Agent Vault**: 네트워크 경계에서 실제 자격증명을 붙여 주는 프록시라서 AI 에이전트가 비밀값을 직접 쥐지 않아요. Claude Code, Codex, OpenCode와 자체 에이전트에서 쓸 수 있고, 기한이 있는 세션과 사용자 소유 Amazon S3에 암호화 저장되는 세션 로그를 제공해요.
- **공통 플랫폼**: SSO·LDAP·SCIM, Kubernetes·GCP·Azure·AWS·OIDC·Universal Auth 같은 머신 인증, RBAC, 감사 로그 스트리밍, 사설망 접근용 Gateway, Node·Python·Go·Ruby·Java·.NET·PHP·Rust·C++ SDK와 CLI·API를 갖췄어요.

### 시작하기

- **클라우드**: Infisical Cloud에 무료로 가입할 수 있어요.
- **셀프 호스팅**: 문서에 배포 방법이 정리돼 있어요.
- **로컬 실행**: Git과 Docker가 필요해요. 저장소를 클론하고 `.env.example`을 `.env`로 복사한 뒤 `docker compose -f docker-compose.prod.yml up`을 실행하고, `http://localhost:80`에서 계정을 만들면 돼요.
- **스캔**: `infisical scan --verbose`로 git 이력을 검사하고, `infisical scan install --pre-commit-hook`로 훅을 설치해요.

### 라이선스와 보안

라이선스는 MIT(expat)이고, 엔터프라이즈 기능이 든 `ee` 디렉터리는 별도 Infisical 라이선스가 필요해요. 취약점은 공개 이슈가 아니라 취약점 공개 정책 페이지로 제보해 달라고 해요.
