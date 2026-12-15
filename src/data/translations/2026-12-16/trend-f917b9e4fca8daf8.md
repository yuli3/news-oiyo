---
id: trend-f917b9e4fca8daf8
title: "aquasecurity/trivy"
titleKo: "Trivy: 컨테이너·쿠버네티스·코드 저장소의 취약점과 설정 오류, 비밀 정보를 찾는 보안 스캐너"
sourceUrl: https://github.com/aquasecurity/trivy
summary: "Trivy는 Aqua Security가 만든 오픈소스 종합 보안 스캐너예요. 컨테이너 이미지, 파일시스템, Git 저장소, VM 이미지, 쿠버네티스를 대상으로 SBOM, 알려진 취약점(CVE), IaC 설정 오류, 비밀 정보, 라이선스를 찾아 줘요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-16
---

### Trivy 소개

Trivy는 종합적이고 쓰임새가 넓은 보안 스캐너예요. 보안 문제를 찾는 '스캐너'와, 그 문제를 찾을 수 있는 '대상'이라는 두 축으로 구성돼요.

### 스캔 대상

컨테이너 이미지, 파일시스템, 원격 Git 저장소, 가상 머신 이미지, 쿠버네티스를 스캔할 수 있어요.

### 찾아 주는 문제

- 사용 중인 OS 패키지와 소프트웨어 의존성(SBOM)
- 알려진 취약점(CVE)
- IaC 문제와 설정 오류
- 민감 정보와 비밀 값
- 소프트웨어 라이선스

대부분의 인기 프로그래밍 언어, 운영체제, 플랫폼을 지원하고, 전체 목록은 Scanning Coverage 문서에 있어요.

### 설치와 통합

대부분의 배포 채널에서 받을 수 있어요. 대표적으로 `brew install trivy`, `docker run aquasec/trivy`, GitHub 릴리스 페이지에서 바이너리 내려받기가 있고, 전체 방법은 Installation 문서에 있어요.

여러 플랫폼과도 통합돼요. GitHub Actions, 쿠버네티스 오퍼레이터, VS Code 확장이 대표적이고, 더 많은 통합은 Ecosystem 문서에서 볼 수 있어요.

### 카나리 빌드

main 브랜치에 푸시될 때마다 카나리 빌드가 만들어져 Docker Hub, GitHub, ECR 이미지와 바이너리로 배포돼요. 치명적인 버그가 있을 수 있어서 프로덕션에는 권장하지 않아요.

### 기본 사용법

형식은 `trivy <target> [--scanners <scanner1,scanner2>] <subject>`예요. 예시는 다음과 같아요.

- `trivy image python:3.4-alpine`: 컨테이너 이미지 스캔
- `trivy fs --scanners vuln,secret,misconfig myproject/`: 프로젝트 폴더에서 취약점·비밀 값·설정 오류 스캔
- `trivy k8s --report summary cluster`: 쿠버네티스 클러스터 요약 보고

### 이름과 커뮤니티

'Trivy'는 tri를 trigger의 tri처럼, vy를 envy의 vy처럼 읽어요.

Trivy는 Aqua Security의 오픈소스 프로젝트예요. Aqua는 Trivy를 바탕으로 기능을 더한 상용 보안 관리 제품을 만들고 있고, README에는 둘을 비교한 표와 데모 신청 안내가 있어요. 질문은 GitHub Discussions에서 할 수 있고, 모든 소통에는 행동 강령이 적용돼요. 라이선스는 Apache-2.0이에요.
