---
id: trend-33a86f1fabcf742e
title: "kubescape/kubescape"
sourceUrl: https://github.com/kubescape/kubescape
summary: "Kubescape는 개발부터 런타임까지 쿠버네티스 보안을 다루는 오픈소스 플랫폼이에요. 설정 오류·이미지 취약점 스캔, 자동 수정, 이미지 패치, 어드미션 정책, eBPF 런타임 감시, AI 비서용 MCP 서버를 제공하는 CNCF 인큐베이팅 프로젝트예요."
translationStatus: partial
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub 저장소 README를 옮겼어요. 수집 도구 글자 수 제한 때문에 README의 'Integrations' 절 중간(AI Agents 플러그인 부분)까지만 읽었고, 그 뒤 커뮤니티·변경 이력·라이선스 절은 읽지 못했어요.

### 무엇인가

Kubescape는 개발과 배포 전 생애주기에 걸쳐 쿠버네티스 보안을 제공하는 오픈소스 플랫폼이에요. 하드닝, 보안 태세 관리, 런타임 보안 기능을 갖췄어요. ARMO가 만들었고 CNCF(Cloud Native Computing Foundation) 인큐베이팅 프로젝트예요.

### 주요 기능

- **설정 오류 스캔**: 클러스터, YAML, Helm 차트를 NSA-CISA, MITRE ATT&CK, CIS 벤치마크 기준으로 검사해요.
- **이미지 취약점 스캔**: Grype로 컨테이너 이미지의 CVE를 찾아요.
- **이미지 패치**: Copacetic으로 취약한 이미지를 자동 패치해요.
- **자동 수정**: 쿠버네티스 매니페스트의 설정 오류를 고쳐요.
- **어드미션 제어**: Validating Admission Policies(VAP)로 보안 정책을 강제해요.
- **런타임 보안**: Inspektor Gadget 기반 eBPF 모니터링이에요.
- **AI 연동**: AI 비서용 MCP 서버를 제공해요.

### 빠른 시작

설치 스크립트 한 줄이나 Homebrew, Krew, Arch, NixOS, Chocolatey, Scoop, PowerShell로 설치해요. `kubescape scan`으로 현재 클러스터를, 경로를 주면 매니페스트를, `kubescape scan image nginx:latest`로 이미지를 검사해요. 결과에는 컨트롤 플레인 보안 상태, 접근 제어 위험, 워크로드 설정 오류, 네트워크 정책 공백, MITRE·NSA 준수 점수가 나와요.

### CLI 활용

- 프레임워크(nsa, mitre, cis)나 특정 컨트롤 단위로 스캔하고, Helm 차트·Git 저장소·Kustomize 디렉터리도 검사해요. Helm 스캔은 `charts/`에 이미 있는 의존성만 쓰고 차트 디렉터리를 바꾸지 않아요.
- 네임스페이스 포함·제외, 준수 점수·심각도 임계값(미달 시 exit 1)을 지정할 수 있어요.
- `--hide`로 민감 메타데이터를 가명 처리하고, 마스터 키로 보고서를 암호화·복호화할 수 있어요.
- 출력 형식은 JSON, JUnit XML, SARIF, HTML, PDF, CSV예요.
- 이미지 스캔은 사설 레지스트리, 멀티 아키텍처 플랫폼 지정, 오프라인 Grype DB를 지원해요.
- `kubescape fix`는 스캔 결과로 매니페스트를 고치고 dry-run, 대화형 승인, 별도 디렉터리 출력을 지원해요. 클러스터 스캔 결과는 패치된 매니페스트를 출력만 하고 직접 적용하지 않아요.
- `kubescape patch`는 buildkitd를 띄운 뒤 이미지의 OS 수준 취약점을 패치해요.
- 에어갭 환경용 아티팩트 다운로드, VAP 라이브러리 배포와 정책 바인딩도 있어요.

### MCP 서버

`kubescape mcpserver`는 취약점·설정 스캔 데이터를 AI 비서에 노출해 클러스터 보안 상태를 자연어로 물을 수 있게 해요. 취약점 매니페스트 목록, 특정 CVE 상세, 설정 스캔 결과 조회 같은 도구 5개를 제공해요.

### 아키텍처와 오퍼레이터

CLI 모드는 OPA 정책 엔진, Regolibrary 보안 컨트롤, Grype, Copacetic으로 필요할 때 스캔해요. Helm으로 설치하는 클러스터 내 오퍼레이터 모드는 지속적인 설정·이미지 스캔, eBPF 런타임 위협 탐지, 네트워크 정책 생성, Prometheus 지표를 제공해요.

### 연동

GitHub Actions, GitLab CI, Jenkins, MegaLinter 같은 CI/CD와 VS Code·Lens 확장을 지원하고, 에이전트용 플러그인 마켓플레이스 파일도 저장소에 두고 있어요.
