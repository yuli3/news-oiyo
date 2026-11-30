---
id: trend-70c7a08afb8fdb57
title: "Quantum Quasi-polynomial algorithms for lattice problems"
titleKo: "격자 문제를 위한 양자 준다항 시간 알고리즘"
sourceUrl: https://scottaaronson.blog/?p=10405
summary: "스콧 아론슨이 앤트로픽이 곧 공개할 논문에서 AI가 RingLWE·ModuleLWE를 준다항 시간에 푸는 양자 알고리즘을 찾았다고 전했어요. 상수가 커서 실용적이지 않고 양자컴퓨터가 필요해 당장의 위협은 아니지만, 구조화 격자 암호의 위험을 보여준다고 평가했어요."
translationStatus: full
sourceShort: true
translatedBy: Claude
translatedAt: 2026-12-01
---

스콧 아론슨의 블로그 Shtetl-Optimized 글 「Now It Can Be Told」(2026년 11월 30일) 본문을 읽고 옮겼어요. 원문 자체가 짧은 글이고, 댓글은 옮기지 않았어요.

### 무엇이 나왔나

아론슨에 따르면 앤트로픽이 「Quasi-Polynomial Quantum Algorithms for Integral Lattices and Module Lattices of Small Rank Over Power-of-Two Cyclotomic Rings」라는 논문을 곧 공개할 예정이에요. 로이터는 앤트로픽이 그날 늦게 발표할 거라고 보도했다고 해요.

- 결과를 미리 들은 암호학자 중 한 명인 Charles Hoskinson이 논문 제목의 암호학적 해시를 트윗해 내용을 밝히지 않고 제목을 '커밋'했어요.
- 이후 Michael DeBono가 Gemini와 Fable로 "그럴듯한 후보를 전부 추측하는" 방식으로 제목을 알아냈어요.

### 주장된 결과

"AI가 준다항(n^polylog(n)) 시간 양자 알고리즘을 발견했다"고 해요. 이 알고리즘으로 구조화 격자 문제인 **RingLWE와 ModuleLWE가 더는 양자적으로 어렵지 않다**는 게 논문의 주장이에요. 다만 상수가 너무 커서, Shor 알고리즘을 돌릴 수 있는 확장 가능한 양자컴퓨터에서도 실용적이지 않다고 해요. 아론슨은 결과가 맞다고 가정하고 쓰며, 상수는 나중에 개선되는 경우가 많다고 덧붙였어요.

### 격자 암호에 주는 의미

NIST는 2022년 RingLWE·ModuleLWE 기반 양자내성 표준을 확정했어요. 아론슨은 앞으로 분야가 아직 버티는 일반 LWE와 일반 격자 문제로 물러날 거라고 봐요. 단점은 키가 커진다는 점이에요. 그는 2022년에 "그냥 더 큰 키 크기를 받아들이면 되지 않느냐"고 물었지만 만족스러운 답을 듣지 못했고, 지금 보니 그 우려가 옳았다고 했어요.

### 당장의 위협은 아니다

- 공격에 양자컴퓨터가 필요해요.
- 상수가 매우 커요.
- 실제로 ModuleLWE 기반 시스템을 단독으로 쓰는 경우는 없는 것으로 보여요.

AI 연구소가 현재 암호에 임박한 위협을 갖고 있다는 구체적 정보는 없다고 했어요. 출처를 알 수 없는 소문은 많다고 덧붙였어요.

### 자신에 대한 비판에 답하다

아론슨은 블로그 댓글에서 이 주제를 직접 질문받았고, 21년 블로그 운영 내내 그랬듯 거짓말하지 않기로 했다고 해요. "가방에서 야옹 소리를 들었고 고양이가 있다고 거의 확신한다"는 비유를 들었어요. Financial Times는 그를 "매우 성가시다"고 했고, 소셜미디어에서는 무책임한 소문꾼이라는 비난과 UT 오스틴에서 해고하라는 요구까지 나왔다고 전했어요.
