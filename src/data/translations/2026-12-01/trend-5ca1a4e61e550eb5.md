---
id: trend-5ca1a4e61e550eb5
title: "셀프 호스팅 소프트웨어 개발 공장"
sourceUrl: https://kudmitry.com/articles/self-hosted-software-development-factory
summary: "Dmitry Kudryavtsev가 집에 둔 미니 PC와 Proxmox로 프로젝트마다 격리된 VM을 만들고, Claude Code 에이전트가 이슈·PR·주기 작업을 처리하는 셀프 호스팅 개발 환경을 구축한 과정을 소개해요. 모든 서비스는 구독 없이 직접 운영해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-01
---

Dmitry Kudryavtsev의 블로그 글 원문을 읽고 정리했어요.

### 목표

- VPN으로 어디서든 접속해 24시간 일하는 에이전트를 지켜볼 수 있는 상시 가동 홈 서버
- 프로젝트마다 VM 하나, 서로 격리되고 처음부터 쉽게 다시 만들 수 있으며 "손으로 하는 설정 0"
- 모든 서비스는 셀프 호스팅, 공개 서비스나 구독 없음. 서드파티 에이전트 관리 패널은 일부러 피하고 도구를 직접 만들었어요.

### 하드웨어와 네트워크

- 리퍼비시 Dell Optiplex Micro 7010(13세대 Intel Core i5-13500T, RAM 32GB). 작고 조용하며 전력이 적어서 골랐고, 64GB 업그레이드는 32GB도 꽤 비싸 미뤘다고 해요.
- Lenovo ThinkCentre Tiny 한 대도 Proxmox로 돌리고, 두 호스트를 Proxmox Datacenter Manager로 관리하고 Pulse로 모니터링해요.
- 서비스(`srv`)와 개발 머신(`dev`)을 두 VLAN으로 나누고 꼭 필요한 구멍만 뚫어, 에이전트가 털려도 관리 포트를 훑지 못하게 했어요. 공유기에 DHCP 릴레이가 없어 `dnsmasq` LXC로 대신했어요.

### 서비스 구성

- **DNS/DHCP**: Technitium이 개발 머신마다 `[host].dev.[domain].net` 형태의 "Magic DNS" 레코드를 만들어요.
- **Git·CI**: Forgejo와 Forgejo Actions. 러너는 인터넷에서 받은 코드를 실행하니 별도 VLAN에 격리했어요.
- **배포**: Forgejo Actions가 운영 SSH 키를 들고 있어 에이전트가 빼낼 수 있었기에 Semaphore UI로 옮겼어요. 이제 웹훅으로 `main`에서만 배포하고, 에이전트는 `main`에 push할 수 없어요. 오염된 빌드가 운영까지 갈 가능성은 남는다며 "세상은 완벽과 거리가 멀다"고 인정했어요.
- **시크릿**: Infisical의 `agent-vault`를 프록시로 돌려 개발 VM에는 API 키가 없어요. 나중에 다른 프록시 래퍼로 바꿀 계획이에요.
- **프로비저닝**: Proxmox 템플릿에서 `cloud-init`으로 VM을 만들고 Ansible로 설정, Chezmoi로 dotfile을 복사해요. 자작 CLI `kamino`가 Mac에서 이 과정과 Forgejo 봇 계정 생성, 비밀번호 관리자에서 vault 채우기까지 한 번에 해요.

### 하네스와 작업 흐름

에이전트는 Claude Code이고, 자작 하네스 `tipoca`가 Forgejo 웹훅을 받아 worktree에서 Claude 세션을 띄우고, 주기 작업을 돌리고, 전체 로그와 `status` 명령을 제공해요.

- **즉시 작업**: VM에 직접 들어가거나 이슈에 `status/ready` 라벨을 달아요. `stage/research`·`stage/plan`·`stage/implement` 라벨로 단계를 조절하고, VM이 재부팅되면 이슈 ID로 `claude --resume` 해요.
- **반복 작업**: `.agents/jobs/<job>.md`에 cron 일정을 적어요. PR 최대 1개, 이슈 최대 3개 같은 `safe-outputs` 제한을 두고, sudo·Forgejo 권한 없는 별도 사용자로 돌리며 실제 행동은 `tipoca`가 검증 후 대신 해요.
- **Sentry**: 인터넷에서 닿지 않으니 웹훅 대신 주기적으로 폴링하고 새 이슈마다 Claude를 띄워요.
- **유지보수·알림**: 매일 밤 systemd 작업이 설정을 다시 적용하고, 실패는 Pushover로 알려요. 휴대폰의 Forgejo 호환 앱으로도 움직일 수 있어요.

### 결과

봇이 PR 댓글에 답하고, 실패한 체크를 고치고, 이슈를 열고 닫고, 주기 작업을 돌려요. 저자는 이를 "사실상 자율 원격 에이전트 개발 공장"이라 부르며, 시스템이 "99% 바이브 코딩"이지만 만드는 과정이 즐거웠다고 했어요. 지금도 Mac에서 로컬 개발을 하고, 무겁거나 큰 프로젝트에 원격 흐름을 쓸 계획이에요. "노트북이 필요한 건 새 VM 프로비저닝뿐"이라고 덧붙였어요.
