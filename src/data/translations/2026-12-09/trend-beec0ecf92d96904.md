---
id: trend-beec0ecf92d96904
title: "Securing machine-to-machine access to Gemini Enterprise agents"
titleKo: "Gemini Enterprise 에이전트에 대한 머신 간 접근 보안"
sourceUrl: https://developers.googleblog.com/securing-machine-to-machine-access-to-gemini-enterprise-agents
summary: "CI/CD·티켓 봇·오케스트레이터 에이전트 같은 머신 간 호출이 Gemini Enterprise 에이전트에 접근할 때, Cloud IAM과 Workload Identity Federation으로 최소 권한을 지키는 2단계 권한 구조와 세 가지 인증 패턴을 설명하는 글이에요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-09
---
원문 페이지를 열었지만 읽기 도구가 본문 전체를 그대로 내주지 않아 요약된 내용만 확인했어요. 그 범위 안에서 옮겼어요.

### 문제
CI/CD, 티켓 처리 봇, 오케스트레이터 에이전트처럼 사람이 아닌 시스템이 에이전트를 호출하는 흐름이 늘고 있어요. 이때 IT 봇이 재무 에이전트에 닿는 것처럼, 봇이 접근하면 안 되는 에이전트에 접근하지 못하도록 막아야 해요.

### 2단계 최소 권한
- **1단계**: 호출자에게 프로젝트 수준에서 Discovery Engine User 역할을 줘요.
- **2단계**: 제한된 에이전트마다 그 에이전트의 IAM 정책에 Agent User 역할로 호출자를 넣어요.
- 프로젝트 편집자나 관리자 같은 넓은 역할은 제한 공유를 건너뛰므로 피해야 해요.

### 에이전트 정책을 고칠 때 주의
에이전트의 IAM 정책을 설정하면 정책 전체가 바뀌어요. 그래서 새 멤버를 추가할 때는 기존 version, etag, 바인딩을 그대로 유지해야 해요.

### 패턴 1: Google ID로 직접 호출
Google Cloud 위의 워크로드는 전용 서비스 계정과 Application Default Credentials를 써요. 키를 내보내 쓰지 않아요.

### 패턴 2: Workload Identity Federation 직접 사용
Azure, AWS, GitHub Actions처럼 Google Cloud 밖의 호출자는 외부 OIDC 토큰을 교환해 접근해요. 권한은 봇 하나에게 줄 수도 있고, 속성으로 묶은 그룹에 줄 수도 있어요.

### 패턴 3: WIF와 서비스 계정 가장
외부 호출자가 전용 서비스 계정을 가장(impersonation)하는 방식이에요. 토큰 수명을 더 짧게 잡을 수 있고 감사 로그 형식을 표준화할 수 있어요.

### 함께 제공되는 자료
샘플 코드와 검증 스크립트가 담긴 GitHub 저장소를 함께 공개했어요.
