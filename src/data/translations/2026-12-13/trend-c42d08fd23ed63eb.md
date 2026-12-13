---
id: trend-c42d08fd23ed63eb
title: "Declare AI agent workloads once and run them from your laptop to Kubernetes with AX"
titleKo: "AX로 AI 에이전트 워크로드를 한 번 선언해 노트북부터 Kubernetes까지 실행하기"
sourceUrl: https://developers.googleblog.com/run-ai-agents-on-kubernetes-with-ax
summary: "Google이 오픈소스 에이전트 컨트롤 플레인 AX를 소개했어요. Workspace·Gateway·Task를 YAML로 한 번 선언하면 로컬 kind 클러스터와 GKE에서 그대로 돌아가고, API 키는 Gateway가 주입해 샌드박스 안에 들어가지 않아요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

Google Developers Blog에 2026년 12월 10일 올라온 글(Ivan Nardini, Drake Williams)을 읽고 정리했어요.

### 왜 AX인가
- 노트북에서 돌던 에이전트를 Kubernetes로 옮기려면 보통 설정을 한 번 더 만들어야 해요.
- 팀은 에이전트마다 네 가지를 직접 만들어 왔어요: 생성된 코드를 돌릴 샌드박스, 준비된 작업 환경, 접근 가능한 자원 통제, 라이프사이클 관리예요. 이걸 노트북용과 클러스터용으로 따로 만드는 경우가 많았어요.
- AX(Agent Executor)는 Agent Substrate 위에 만든 오픈소스 컨트롤 플레인이에요. 리소스를 YAML로 선언하고 `kubectl`과 비슷한 `ax` CLI로 적용해요.

### 예제: 워드카운트 버그 고치기
- Google의 코딩 에이전트 Antigravity CLI(`agy`)가 작은 Python 프로젝트의 실패하는 테스트를 고치는 예제예요. `word_count`가 공백 한 칸으로만 나눠서 탭이나 연속 공백이 있으면 개수가 틀리는 버그예요.
- `GEMINI_API_KEY`를 내보낸 뒤 코딩 에이전트에 AX 저장소를 클론하고 `examples/antigravity/AGENTS.md`를 따르라고 지시해요.
- AX는 로컬 kind 클러스터를 띄우고 Workspace, Secret, Gateway, Task 1 `fix-test`, Task 2 `probe` 다섯 리소스를 만들어요. 정리는 `ax local delete`로 해요.

### Workspace와 Gateway
- Workspace는 시작 파일과 준비 과정을 선언해요. 고정된 이미지 다이제스트(2 CPU, 4Gi 메모리 제한)를 쓰고, `git init`·커밋 후 시작점을 `start` 태그로 남겨 에이전트 변경을 diff로 볼 수 있게 해요.
- Gateway는 샌드박스가 접근할 수 있는 호스트 목록이에요. 목록에 없는 호스트는 실패해요.
- `generativelanguage.googleapis.com`으로 가는 요청에 `x-goog-api-key` 헤더로 실제 키를 넣어 줘요. 키는 `gemini-api` Secret을 가리키는 `ate-secret://` URI로 참조해요. 샌드박스는 플레이스홀더 키만 보내요.

### Task 1과 Task 2
- Task는 이미지, Workspace, Gateway, 목표를 묶은 AX의 이식 가능한 실행 단위예요. 목표는 "테스트를 바꾸지 말고 실패하는 테스트를 통과시킨 뒤 변경 내용을 보고하라"예요.
- 에이전트 실행 후 테스트를 돌리고 보고서(에이전트 종료 코드, `git diff --stat`, 테스트 파일 해시, unittest 출력)를 남겨요. 결과는 에이전트가 아니라 테스트가 정해요.
- `debug: true`면 `ax ssh`로 샌드박스에 들어갈 수 있지만 로컬 개발용이고, 운영에서는 끄라고 해요.
- `probe`는 에이전트 없이 샌드박스가 보는 것만 기록해요. 키는 `placeholder`였고, 플레이스홀더 키로 한 Gemini 호출은 Gateway가 진짜 키를 넣어 HTTP 200이 나왔어요. 목록에 없는 `example.com`은 호스트를 찾지 못했어요(HTTP 000).

### 클러스터로 옮기기
- `ax promote task fix-test --to <context>`가 Task·Workspace·Gateway를 다른 클러스터로 복사해 처음부터 실행해요. Secret은 복사하지 않아요.
- AX v0.4.0, GKE 1.37.3, c3-standard-4 노드 두 대로 테스트했어요. 클러스터에는 Agent Substrate 설치, `ax install`, 키 Secret 생성, 워커 크기 설정이 필요해요(예: 워커당 2 CPU, 6 GiB).
- 프로모트 후 13초 만에 같은 수정과 OK 결과가 나왔고, 비용은 2026년 12월 us-central1 정가 기준 시간당 1달러 미만이었어요.

### 개발자 프리뷰 팁
- v1alpha1 API가 바뀌는 중이라 v0.4.0으로 버전을 고정하세요.
- Task 하나에 목표 하나를 두세요. 같은 Task에서 후속 턴을 원하는 요청은 이슈 #649에서 받고 있어요.
- 재개하면 저장된 `/workspace`에서 명령을 다시 돌리니 기존 결과부터 확인하세요.
- 사용량 추적과 폐기를 위해 전용 API 키를 쓰세요. 비밀값 없는 짧은 스크립트라면 AX가 필요 없어요.
- 예산, 세션, 메모리, 궤적, 공유 Workspace 스냅샷이 로드맵에 있어요.
