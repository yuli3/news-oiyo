---
id: trend-36fe82a9a9b87ead
title: "Controlling and Tracing Durable Simulation Agents with OpenShell and NVIDIA NeMo Relay"
titleKo: "OpenShell과 NVIDIA NeMo Relay로 오래 도는 시뮬레이션 에이전트를 통제하고 추적하기"
sourceUrl: https://developer.nvidia.com/blog/controlling-and-tracing-durable-simulation-agents-with-nvidia-openshell-and-nvidia-nemo-relay
summary: "NVIDIA가 OpenShell 샌드박스, NeMo Relay 추적, Temporal 워크플로, Isaac Sim 검증을 묶어 오래 도는 시뮬레이션 에이전트를 통제·감사하는 참조 구조를 소개했어요. 창고 레이아웃을 만드는 Nemotron 에이전트 예제로 거부·승인·재시도 흐름을 보여 줘요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

NVIDIA 기술 블로그 글(2026년 12월 17일, William Markito Oliveira 외 3명) 전문을 읽고 정리했어요.

### 문제: 몇 시간, 며칠씩 도는 에이전트
물리 AI·시뮬레이션 에이전트는 오래 돌아요. 예를 들어 가상 창고의 포장 셀을 만드는 에이전트가 장비 배치 코드를 쓰다가, 샌드박스 정책상 허용되지 않은 에셋 카탈로그에 접근하려 하면 요청이 거부되고 사람 승인을 기다려야 해요. 승인에 몇 시간이 걸리고 그사이 샌드박스가 지워졌다 다시 만들어져도, 에이전트는 그 결정을 그대로 가진 채 이어가야 해요. 개발자는 거부·승인·재시도 과정을 모두 추적할 수 있어야 하고요.

### 샌드박스만으론 부족해요
OpenShell은 에이전트가 접근할 파일·네트워크·자격증명·모델을 결정적 정책으로 제한해요. 하지만 정책은 행동이 사용자의 의도인지 판단하지 못해요. "받은편지함 정리해 줘"에 일괄 삭제로 답하는 건 정책상 허용될 수 있지만 실제로는 일어나면 안 되죠. 그래서 NeMo Relay가 도구 호출이 요청과 맞는지 관찰해요.

### 역할 분담
- **OpenShell이 가둬요.** 모델이 쓴 코드를 제한된 파일 접근으로 실행하고, 실제 NIM API 키는 나가는 지점에서만 주입해요.
- **Temporal이 지속성을 맡아요.** 에이전트 루프가 Temporal Workflow로 돌고, 모델 호출·샌드박스 작업·렌더·시뮬레이션이 재시도와 하트비트가 있는 Activity예요. 사람의 결정은 Event History에 기록되는 Workflow Update예요.
- **Isaac Sim이 판정해요.** 에이전트는 자기 작업을 스스로 채점하지 않아요. 단계마다 OpenUSD 서브레이어 하나가 생기고, 최종 검사에서 실제 형상으로 간격 같은 물리 제약을 계산한 뒤 Nova Carter 로봇을 PhysX로 장면 속에서 주행시켜요.
- **Nemotron이 생각하고 NeMo Relay가 관찰해요.** Nemotron 3 Super가 NIM으로 코드를 쓰고, 실패하면 Nemotron 3.5 Lightning으로 넘어가며, Relay는 어떤 모델이 답했는지까지 기록해요.

배포는 운영자 머신(OpenShell 게이트웨이·샌드박스·에이전트 Worker), RTX PRO 6000 같은 GPU 머신(Isaac Sim 렌더러), S3 호환 아티팩트 저장소 세 곳에 걸쳐 있어요. 워크플로 페이로드에는 실제 데이터 대신 키와 SHA-256 해시만 실어요.

### 두 개의 샌드박스와 복원력
모델이 쓴 코드를 돌리는 exec 샌드박스는 네트워크 규칙이 아예 없고, 도구를 돌리는 agent 샌드박스는 운영자가 승인한 범위로만 네트워크에 나가요. 승인이 Event History에 남기 때문에 샌드박스는 버려도 돼요. 기록된 실행에서 운영자가 exec 샌드박스를 도중에 지웠더니 약 17초 만에 다시 만들어져 같은 승인과 같은 레이어 스택 해시로 복원됐어요. 모델 호출 중 Worker를 죽였을 때는 약 20초 뒤 그 호출만 다시 실행됐어요.

### 네 가지 기록
Temporal Event History(무엇을 언제 결정했나), OpenShell 로그(무엇에 접근하려 했고 무엇이 허용됐나), NeMo Relay 궤적(모델이 무엇을 보고 답했나, 토큰 수), OpenUSD 레이어(장면이 어떻게 바뀌었나)가 실행 ID와 샌드박스 이름으로 연결돼요. 원칙은 "Relay는 기록하고 Temporal은 실행한다"예요. 데모 CLI의 `oda bundle <run-id>`로 네 기록을 한 번에 묶을 수 있어요.

### 승인 흐름 예시
1. 검색 도구가 SimReady 에셋 카탈로그에 접근하자 OpenShell이 `NET:OPEN DENIED`로 막고, 도구는 오류 대신 denied를 돌려줘요.
2. Workflow가 승인 요청을 올리고 기다리며, 운영자가 리뷰 UI나 `oda grant <run> approved`로 승인해요.
3. `openshell policy update --add-endpoint ... --wait`로 정책이 실행 중에 갱신되고 재시도는 허용돼요.
4. 이후 만들어지는 모든 샌드박스가 이 승인을 물려받아요.

글은 함께 제공되는 샘플로 직접 실행해 보고 OpenShell·NeMo Relay·Isaac Sim 문서와 Temporal AI Cookbook을 참고하라고 안내해요.
