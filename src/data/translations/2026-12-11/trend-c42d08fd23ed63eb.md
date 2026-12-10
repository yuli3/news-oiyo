---
id: trend-c42d08fd23ed63eb
title: "Declare AI agent workloads once and run them from your laptop to Kubernetes with AX"
titleKo: "AX로 AI 에이전트 워크로드를 한 번 선언해 노트북에서 Kubernetes까지 실행하기"
sourceUrl: https://developers.googleblog.com/run-ai-agents-on-kubernetes-with-ax
summary: "Google이 오픈소스 에이전트 제어 평면 AX로 코딩 에이전트를 Workspace·Gateway·Task 세 매니페스트로 선언하고, 로컬 kind 클러스터에서 실행한 뒤 그대로 GKE로 옮기는 방법을 소개했어요. API 키는 샌드박스 밖에 둬요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-11
---

### 왜 필요한가요
- 노트북에서 돌던 AI 에이전트를 공유 Kubernetes 클러스터로 옮기면 샌드박스, 파일, 네트워크 규칙, 키, 머신 크기가 바뀌어 설정을 다시 만들어야 해요.
- 에이전트마다 샌드박스, 준비된 환경, 접근 제어, 수명 주기 관리 네 가지가 필요해요. AX(Agent Executor)는 이를 YAML 선언과 `kubectl` 스타일 CLI로 제공하는 오픈소스 제어 평면이고, Agent Substrate 위에서 동작해요.

### 예제: 단어 수 세기 버그 고치기
- Google의 코딩 에이전트 Antigravity CLI(agy)로 작은 Python 프로젝트의 실패하는 테스트를 고쳐요. `word_count`가 공백 하나로만 나눠서 탭이나 연속 공백에서 틀리는 버그예요.
- 로컬 모드는 kind 클러스터에 Workspace, Secret, Gateway, Task 두 개(`fix-test`, `probe`)를 만들어요.

### 매니페스트 세 가지
- Workspace: 시작 환경을 정의해요. 설정을 한 번 실행하고 스냅샷을 만들어 각 Task에 복사본을 줘요. 커밋에 `start` 태그를 달아 변경을 diff로 볼 수 있게 해요.
- Gateway: 샌드박스가 접근할 수 있는 호스트를 정해요. 이 예제는 `generativelanguage.googleapis.com`만 허용하고, 샌드박스가 보낸 placeholder 키를 Kubernetes Secret의 실제 키로 바꿔 넣어요. 실제 키는 샌드박스에 들어가지 않아요.
- Task: 이미지, Workspace, Gateway, 목표를 묶은 실행 단위예요. `fix-test`는 테스트를 바꾸지 않고 통과시키라는 목표로 에이전트를 돌리고, 결과는 에이전트 답이 아니라 테스트 종료 코드로 판정해요.

### probe로 확인한 것
- probe 샌드박스의 키는 `placeholder`였고, 자기 사본에서는 여전히 테스트가 실패했어요. 테스트 파일 해시가 같아 에이전트가 테스트를 건드리지 않았음을 확인했어요.
- placeholder 키로 Gemini API를 호출하면 HTTP 200이 나왔고, 허용되지 않은 `example.com`은 접속에 실패했어요.

### GKE로 옮기기
- `ax promote task fix-test --to "$CLUSTER_CONTEXT"`로 Task, Workspace, Gateway를 다른 클러스터에 복사해 처음부터 실행해요.
- 클러스터에는 Agent Substrate 설치와 `ax install`, API 키 Secret 생성(복사되지 않음), 워커 크기 설정이 추가로 필요해요.
- AX v0.4.0, GKE 1.37.3, c3-standard-4 노드 2대로 테스트했고, promote 후 13초 만에 같은 수정과 통과한 테스트로 끝났어요. 비용은 us-central1 정가 기준 시간당 1달러 미만이었어요.

### 프리뷰 사용 팁
- v1alpha1 API가 바뀌는 중이니 버전을 고정하고, Task 하나에 목표 하나를 두고, 에이전트마다 전용 API 키를 쓰라고 권해요.
- 예산, 세션, 메모리, 궤적, 공유 Workspace 스냅샷이 로드맵에 있어요.
