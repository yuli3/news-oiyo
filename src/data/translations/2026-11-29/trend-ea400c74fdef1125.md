---
id: trend-ea400c74fdef1125
title: "Novita, StreamLake 등은 ByteDance Ark 래퍼다"
sourceUrl: https://kendell.dev/blog/arkwrapper
summary: "kendell.dev 조사 글은 OpenRouter의 Novita·StreamLake·Ant Digital이 DeepSeek 등 일부 모델 요청을 바이트댄스 Ark로 넘긴다고 주장해요. 이미지 다운로드 IP, 요청·도구 호출 ID 형식, 검열 응답, 가격을 근거로 들었어요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

kendell.dev에 올라온 조사 글 "Novita, StreamLake, etc are Ark wrappers"를 옮긴 거예요. 수치와 판단은 글쓴이의 측정과 주장이에요. 페이지 아래쪽 프로바이더별 일간 토큰 표는 요약에서 뺐어요.

### Novita는 어떤 곳인가
Novita는 겉보기엔 '기본 ZDR(데이터 무보관)'을 내건 미국 추론 프로바이더예요. 그런데 OpenRouter가 11월 20일 이전에 Novita의 ZDR 표시를 뗐고, 회사 구조는 케이맨·홍콩·중국·싱가포르·미국 법인이 얽힌 PPIO(派欧云) 계열이에요. PPLabs의 IPO 초안은 "단순 통과 게이트웨이가 아니다"라고 하지만, 하위처리자 목록엔 모델 제공자가 없고 PPIO 약관은 제3자가 대형 모델 API를 제공한다고 적고 있어요. 지원팀은 'Partner' 표시 모델이 Qwen과 InclusionAI로 갈 수 있다고만 답했다고 해요.

### 서로 얽힌 경로
- Kuaishou의 StreamLake 오류 메시지 일부는 Novita 게이트웨이 오류와 글자 그대로 같고, GLM 5.3 Flash에서는 41개 호스트 중 Novita만 내는 도구 호출 ID 형식이 나왔어요.
- SiliconFlow는 V4.1 Flash 등에서 StreamLake의 요청 ID를 그대로 넘겨요.
- Ant Group의 싱가포르 자회사 Ant Digital은 11월 18일 DeepSeek V4.1 Flash를 '60% 할인'과 ZDR로 올렸고(ZDR은 22일 삭제), 하루 10억 토큰에서 21일 358억 토큰으로 늘었어요.

### MiniMax 건
OpenRouter는 MiniMax 모델 요청이 "읽혔을 수 있다"고 공지했어요. 보안 연구자가 프롬프트에 넣은 고유 URL이 40~130시간 뒤 제3자에게 열렸고, AtlasCloud·Novita·StreamLake는 MiniMax 모델 요청을 MiniMax로 전달했다고 인정했어요. 이후 Novita 엔드포인트 16개가 OpenRouter에서 빠졌어요.

### 바이트댄스 Ark의 지문
Ark는 바이트댄스의 모델 API예요(중국 본토 Volcano Engine Ark, 그 밖 BytePlus ModelArk). 글쓴이가 든 근거는 이래요.
- **이미지 다운로드**: StreamLake의 V4.1 Flash 이미지는 베이징 Volcano Engine(AS137718)에서, Ant Digital 것은 싱가포르 BytePlus IP에서 내려받혔어요. Novita도 11월 12일엔 Volcano Engine IP였다가 이후 AWS에서 먼저 받도록 바뀌었어요.
- **ID 형식**: Ant Digital 응답의 상위 ID는 바이트댄스 형식이고, Novita·StreamLake의 V4.1 Flash는 Ark 형식 도구 호출 ID를 돌려줘요.
- **검열**: Tank Man이나 1989년 6월 4일을 물으면 바이트댄스의 정형 거절문이 나올 수 있어요.
- **가격**: Ant Digital의 출시가 100만 토큰당 0.12/0.48달러는 BytePlus 비혼잡 'Economy' 요금과 같았고, 25일엔 BytePlus 정가보다 낮은 0.09/0.36달러였어요.

글쓴이는 Novita 혼자 이 모델들로 하루 1200억~1600억 토큰을 보내다 11월 20일 ZDR 표시를 잃은 뒤 21일 330억으로 줄었다고 봤어요. 요청이 SiliconFlow → StreamLake → Novita → 바이트댄스로 흐를 수도 있다고 해요. 동기로는 대량 사용 시 30~50% 할인 같은 가격을 들었어요.

### 업데이트
- **MOAT**: Command Code의 MOAT는 '라우터 수수료 0'을 내걸지만 크레딧 10달러 충전에 처리 수수료 0.78달러가 붙었고, 122개 모델 중 14개는 때때로 또는 항상 Novita가 응답했어요. ZDR을 켜면 DeepSeek V4.1 Flash의 Novita 비중이 약 8%에서 약 91%로 오히려 늘었다고 해요.
- **Novita의 답변(11월 28일)**: DeepSeek 모델이 "Novita-hosted, BytePlus"에서 처리될 수 있다고 답했고, 모델 페이지 45개 중 38개에 'Third-Party API' 표시가 붙었어요(11월 12일엔 83개 중 3개). FAQ의 ZDR 약속은 Novita 자체 관리 모델에만 적용된다고 바뀌었어요.

글쓴이는 OpenRouter의 지원금이 연구에 도움이 됐다고 밝혔어요.
