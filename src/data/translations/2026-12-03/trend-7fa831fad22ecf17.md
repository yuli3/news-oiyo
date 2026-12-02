---
id: trend-7fa831fad22ecf17
title: "Show GN: Kubeast - 내 권한 안에서만 읽고 바꾸는 AI가 들어간 쿠버네티스 멀티 클러스터 웹 콘솔(Opensource)"
sourceUrl: https://junginho0901.github.io/Kubeast
summary: "Kubeast는 여러 쿠버네티스 클러스터를 웹 콘솔 하나에서 다루는 MIT 라이선스 오픈소스예요. AI 어시스턴트가 로그인한 사용자 본인의 권한으로만 클러스터를 읽고, 변경은 카드에서 승인해야 적용돼요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-03
---
원문은 웹 읽기 도구를 거쳐 정리된 형태로 읽어 전문을 한 줄씩 대조하지는 못했어요. 그래서 원문에서 확인한 내용만 옮겼어요.

### 어떤 프로젝트인가요
Kubeast는 쿠버네티스 클러스터 여러 개를 한곳에서 관리하는 오픈소스(MIT) 웹 콘솔이에요. 소개 페이지 기준 현재 버전은 v0.8.2예요. 핵심은 콘솔 안의 AI 어시스턴트가 **로그인한 사용자 본인의 권한**으로 클러스터를 읽는다는 점이에요.

### 주요 기능
- 리소스 탐색·편집: 리소스마다 열리는 드로어에서 상태, 사용량, 이벤트, YAML 편집을 볼 수 있어요(예: replicas를 2에서 3으로 바꾸기).
- 실시간 로그, Loki를 연결하면 이미 사라진 파드의 로그도 검색해요.
- 브라우저 파드 셸: 로컬 kubeconfig 없이 쓰고, exec는 기본적으로 Admin만 가능해요. 세션 녹화도 켤 수 있어요.
- Helm 릴리스 관리: 히스토리, values, 매니페스트, 리비전 비교, 롤백·업그레이드·삭제의 dry-run 미리보기.
- Change History, Resource Graph(Cilium Hubble 연결 시 실제 트래픽 표시), OpenCost 비용, Kyverno·Trivy Operator 정책 리포트, Prometheus 지표, GPU·DRA·Gateway API 화면.
- 화면은 영어와 한국어를 지원해요.

### AI 어시스턴트
- 읽기 도구로 클러스터를 조회해 원인과 해결 명령을 설명해요. 화면 구석의 어시스턴트는 지금 열린 목록·드로어를 읽을 수 있어요.
- Alertmanager·Grafana 알림을 AI 자체 계정으로 읽기 전용 조사해 보고서를 만드는 기능도 있는데, 기본값은 꺼져 있어요.
- OpenAI, Anthropic, Gemini, Ollama 같은 OpenAI 호환 엔드포인트를 지원하고, `ai.enabled=false`면 AI 없이 콘솔만 써요.
- MCP를 지원해 Claude Code나 Cursor가 API 키 소유자 권한으로 읽기 도구를 쓸 수 있어요. MCP 쓰기 도구는 기본으로 꺼져 있어요.

### 권한과 보안
- AI가 제안한 변경은 카드에서 승인해야 하고, 승인 시점에 권한을 다시 확인해요. 클러스터마다 자체 RBAC를 적용해요.
- 임시 권한 요청은 기본 최대 8시간이고, 다른 관리자가 승인하며 만료되면 원래 역할로 돌아가요.
- 감사 로그는 해시 체인으로 수정·삭제를 감지하고, 선택적으로 S3에 앵커를 둘 수 있어요.
- 비밀번호, 키, 토큰, Secret 값은 모델에 가기 전에 마스킹해요. 다만 이름이나 값 모양에 단서가 없는 평문 비밀번호는 빠질 수 있다고 페이지가 직접 밝혀요.
- 관리 대상 클러스터에 에이전트를 설치하지 않아요.

### 설치
Helm 차트(`oci://ghcr.io/junginho0901/charts/kubeast`), 스크립트, Docker(`install-docker.sh`)로 설치해요. 데이터는 PostgreSQL에, 캐시는 Valkey(끌 수 있음)에 두고, 프론트엔드는 React·TypeScript예요. 이미지는 ghcr.io에 공개돼 있고 cosign으로 서명돼요.
