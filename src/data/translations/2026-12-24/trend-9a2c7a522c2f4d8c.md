---
id: trend-9a2c7a522c2f4d8c
title: "Tell HN: OpenAI is nerfing their models too, even with Daybreak"
titleKo: "Tell HN: Daybreak을 켜도 OpenAI 모델이 제 역할을 못 해요"
sourceUrl: https://news.ycombinator.com/item?id=51027707
summary: "Daybreak Blue 접근 권한이 있는 사용자가 CTF를 풀다가 6.1-Sol 모델이 XOR 「암호화」 풀이를 거부하고 암호 관련 심볼을 보자 분석을 멈췄다고 알렸어요. 댓글에서는 일관성 없는 제한, 모델 라우팅 의혹, 오픈 웨이트 모델의 필요성을 두고 토론이 이어졌어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-24
---

원문 HN 글과 댓글(약 78개)을 읽고 정리했어요.

### 배경과 테스트
- stackghost는 크리스마스 테마 미니 CTF를 풀면서 Daybreak Blue 권한으로 모델을 써 봤어요.
- Daybreak을 켠 상태에서 6.1-Sol 모델에게 챌린지 2의 XOR 「암호화」를 풀어 달라고 했지만 거부당했어요.
- 작성자는 XOR은 실제 암호라고 할 수 없고 쉽게 깨진다며 cryptopals 연습 문제를 예로 들었어요.
- 챌린지 3은 Go 바이너리였는데, 모델은 `sbox`, `rkeys` 같은 암호 관련 심볼을 보자 분석을 멈추고 환경 설정 도움만 제안했어요.
- 작성자는 사람들에게 검열을 걷어 낸(abliterated) 모델을 내려받아 두라고 권했어요.

### 커뮤니티 반응
- **일관성 문제**: ErrantX는 Daybreak이 아닌 모델은 같은 퍼즐을 기꺼이 설명해 줬다고 했어요. dinkleberg는 Codex의 Daybreak 게이트가 단순한 프로세스 모니터링 코드 리뷰까지 사이버보안 작업으로 분류했다고 했어요. stackghost는 예전엔 Daybreak Blue가 이런 일을 해냈다고 덧붙였어요.
- **모델 라우팅 의혹**: r3muxd는 GPT-6.3 Astra가 5.6 Luna로 리다이렉트된 사례를 들었고, embedding-shape는 외부 사용자가 그걸 어떻게 알아챌 수 있냐고 되물었어요. _345와 aksss는 Astra가 며칠간 성능이 떨어진 느낌이었다고 했어요.
- **암호학 논쟁**: stackghost는 XOR의 한계를 설명하며 보안 특화 모델이 XOR까지 거부해선 안 된다고 했고, umvi·poizan42·zamalek은 일회용 패드(OTP)와 AES-CTR에 관한 설명을 바로잡았어요.
- **오픈 웨이트와 통제**: AndrewKemendo, xmcp123(abliterated GLM 사용) 등은 오픈 모델이 답이라며 규제나 신원 확인 강화를 우려했어요. ryandrake는 기업이 사용자가 할 수 있는 일을 정하는 데 반대했어요.
- **우회 방법**: hazard는 Claude Code에서 Kimi k3.1-pro로 이 CTF를 풀었다고 했고, gwd는 Claude는 가끔 설득이 통한다고 했지만 gtirloni는 Opus가 결정을 뒤집은 적이 없다고 했어요.
- **접근과 정책**: toomuchtodo는 홍보한 기능을 막는 건 사기라고 했고, awesomeMilou는 사용자가 두 계층으로 나뉜다는 우려를 제기했어요. tptacek는 Daybreak Blue로는 처음부터 암호 관련 가드레일을 넘을 수 없었을 거라며 1214 모델을 권했어요.
- **기타**: tr4656은 6.1 Sol이 Daybreak Blue 목록에 없다고 지적했고, stackghost는 지난주 6.0-Astra와 함께 추가됐다고 답했어요. nullc는 OpenAI 모델이 cado-nfs 사용도 거부한다고 했어요.

### 정리
- Daybreak Blue를 켜도 암호 관련 작업을 거부하거나 멈추는 사례가 보고됐어요.
- 댓글에서는 제한이 자의적이고 일관성이 없다는 불만과 함께 로컬·오픈 웨이트 모델로 옮기자는 의견이 나왔어요.
