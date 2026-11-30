---
id: trend-73c2e304b54d5de6
title: "US public sector cyberdefenders can find vulnerabilities with Mythos in GovCloud"
titleKo: "미국 공공부문 사이버 방어 인력, GovCloud에서 Mythos로 취약점 탐지 가능"
sourceUrl: https://claude.com/resources/articles/claude-mythos-5-2-in-aws-govcloud
summary: "앤트로픽이 검증된 미국 공공부문 보안팀이 AWS GovCloud(US)의 Amazon Bedrock에서 Claude Mythos 5.2를 사이버 방어에 쓸 수 있게 했어요. Mythos가 GovCloud에 들어간 건 처음이고, 접근은 Cyber Verification Program 검증을 거친 조직으로 한정돼요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-01
---

앤트로픽의 제품 업데이트 글(2026년 11월 30일) 전문을 읽고 옮겼어요.

### 무엇이 바뀌었나

검증된 미국 공공부문 보안팀이 AWS GovCloud(US)의 Amazon Bedrock에서 **Claude Mythos 5.2**, Claude Opus 5.5, Claude Sonnet 5.5를 사이버 방어에 쓸 수 있게 됐어요. 앤트로픽의 가장 앞선 사이버보안 모델인 Mythos가 GovCloud에 들어온 건 처음이고, 승인된 고객이 ITAR 적용 워크로드에 Mythos를 쓸 수 있는 첫 리전이에요.

- Mythos 5.2 접근은 **Cyber Verification Program(CVP)** 으로 검증받고 추가 자격 요건을 충족한 조직에만 열려요. 모든 신청자가 자격을 얻는 건 아니에요.
- 계정 소유자와 관리자가 보안팀을 위해 신청해요.
- Opus 5.5와 Sonnet 5.5는 이미 GovCloud에서 일반 제공 중이고, CVP 검증을 받으면 사이버 안전장치가 조정돼 더 많은 보안 작업을 할 수 있어요.

### 숨은 취약점 찾기

기관은 급여 지급, 응급 대응, 공중보건을 지원하는 서비스가 사이버 공격으로 멈추지 않게 지켜야 해요. 서비스를 하나씩 점검하면 시스템이 서로 연결되며 생기는 심각한 취약점을 놓칠 수 있고, 사소해 보이는 약점 여러 개가 이어져 민감 정보 접근이나 시스템 장악으로 이어질 수 있다고 해요. Mythos 5.2는 이전 모델보다 더 많은 취약점을 찾고, 재현과 수정도 더 잘한다고 밝혔어요.

AWS의 Alex Martinez(글로벌 정부 솔루션 아키텍처 디렉터)는 정부 보안팀이 "임무에 필요한 통제를 포기하지 않고 사이버 방어에 프런티어 AI"를 원한다고 말했어요.

### 지금까지 찾은 것

- 이전 제한 접근 프로그램 참여 조직들은 2026년 4~7월에 검증된 소프트웨어 취약점을 최소 **12만 9,000건** 찾았다고 보고했어요.
- Booz Allen의 한 분석가는 Claude Mythos Preview로 운영 시스템 8개, 저장소 138개를 12일 만에 검토했어요. Booz Allen은 이 정도 규모면 더 큰 팀으로도 몇 달이 걸렸을 거라고 해요.
- Booz Allen의 Brad Medairy 사장은 정부가 사이버 모델로 빠르게 진화하는 위협에 선제 대비하는 게 "매우 중요하다"고 말했어요.

### 검증이 새 병목

Mythos가 취약점을 찾고 수정안을 쓸 수 있어도, 시스템을 아는 사람이 결과를 검증하고 우선순위를 정하고 수정을 승인해야 해요. 발견이 늘수록 이 작업도 늘기 때문에, 글은 검증이 새로운 병목이라며 IT 책임자들이 검증·복구 역량을 미리 늘려야 한다고 권했어요.
