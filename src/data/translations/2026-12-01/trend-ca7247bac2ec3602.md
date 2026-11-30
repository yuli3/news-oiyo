---
id: trend-ca7247bac2ec3602
title: "Quantum-resistant signatures for bitcoin wallets proposed by Localhost"
titleKo: "Localhost, 비트코인 지갑용 양자내성 서명 제안"
sourceUrl: https://www.coindesk.com/markets/2026/11/30/do-not-publish-quantum-resistant-signatures-for-bitcoin-wallets-proposed-by-localhost
summary: "Localhost Research 양자내성암호 그룹이 AES 기반 서명 FAEST를 확장한 NAEST를 비트코인용으로 제안했어요. 감시 전용 지갑과 재사용 가능한 스텔스 주소를 지원하지만 서명 크기가 약 7.2~8.6KB로 커서 블록 공간과 수수료 부담이 생길 수 있어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-01
---

CoinDesk 기사(James Van Straten 기자, Stephen Alpher 편집, 2026년 11월 30일)를 읽고 옮겼어요. 기사 주소에 "do-not-publish"라는 문구가 들어 있지만, 읽은 시점에는 바이라인과 게시 시각이 있는 공개 기사로 보였어요.

### 무엇을 제안했나

- Localhost Research의 양자내성암호(Post Quantum Cryptography) 그룹이 비트코인이 양자 공격에 대비하도록 돕는 서명 설계 **NAEST**를 제안했어요.
- NAEST는 기존의 AES 기반 서명 방식 **FAEST**를 바탕으로 만들었어요.
- 목표는 감시 전용(watch-only) 지갑을 유지하고, 재사용 가능한 스텔스 주소를 지원하는 거예요.
- 그룹은 이를 SHA-256 기반 **SHRINCS**의 무상태(stateless) 서명 옵션을 대신할 수 있는 대안으로 내세웠어요.

### 왜 필요한가

충분히 강력한 양자컴퓨터가 생기면 노출된 공개키에서 개인키를 알아낼 수 있어요. 다만 기사는 그런 컴퓨터가 공개적으로 존재한다고 알려진 바는 없다고 짚었어요. 그룹은 AI를 활용한 암호 분석도 두 번째 우려로 꼽으며, 비트코인은 "보수적인 길을 택해야 한다"고 밝혔어요.

### 두 가지 버전

- **감시 전용 버전**: 지출 키는 오프라인에 둔 채 잔액을 확인하고 받는 주소를 만들 수 있어요.
- **스텔스 버전**: 사용자는 결제 식별자 하나만 공개하고, 보내는 쪽이 결제마다 다른 목적지를 만들어 보내요.

### SHRINCS와 비교

SHRINCS의 한 옵션은 데이터를 덜 쓰지만, 지갑이 이전에 서명한 거래를 계속 기록해야 해요. 다른 옵션은 그런 기록 없이도 백업에서 지갑을 복구하기 쉬워요.

Localhost의 테스트 결과는 이래요.

- 서명 속도: FAEST는 약 0.3ms, SHRINCS 두 번째 옵션은 27~122ms
- 검증 속도: FAEST가 1.2~3.27배 느림

### 서명 크기

- 표준 FAEST: 약 5.2KB
- NAEST 감시 전용: 약 7.2KB
- NAEST 스텔스 주소 버전: 약 8.6KB

서명이 커지면 블록 공간을 더 쓰고 수수료가 오를 수 있어요.

### 남은 과제

확장된 설계는 아직 정식 보안 분석과 비트코인 환경에 맞춘 벤치마크를 거쳐야 지갑과 노드에 실제로 어떤 비용이 드는지 알 수 있다고 기사는 전했어요.

이 글은 정보 제공용이며 투자 권유가 아니에요. 투자 판단과 책임은 본인에게 있어요. 수치는 지연·종가 기준이며 정확성을 보장하지 않아요.
