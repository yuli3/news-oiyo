---
id: trend-7b86c4d3929dcade
title: "Clairic and Clairic-flash are now open-weight"
titleKo: "Clairic과 Clairic-flash, 오픈 웨이트로 공개"
sourceUrl: https://blog.cloudflare.com/open-clairic
summary: "Cloudflare가 정보 추출 모델 Clairic(27B)과 새 경량 모델 Clairic-flash(9B)를 오픈 웨이트로 공개했어요. Workers AI에서 쓸 수 있고 가중치는 Hugging Face에 올라가 있으며, 입력 토큰만 과금해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-02
---

Cloudflare 블로그에 Alex Reneau, Michelle Chen, Kevin Flansburg가 쓴 글로, 문서에서 정보를 뽑아내는 추출 모델 두 개를 오픈 웨이트로 공개한다는 발표예요.

### 두 모델

- **Clairic**: 프리뷰를 졸업한 업데이트 버전이에요. 이제 27B 모델이며 `@cf/cloudflare/clairic`로 호출해요. 이미지와 PDF를 포함한 복잡한 문서에서 추출 성능이 좋아졌고(이미지·PDF 지원은 새 기능), 표·목록·날짜 처리가 더 안정적이 됐다고 해요.
- **Clairic-flash**: 새로 나온 90억 파라미터 경량 모델이에요. `@cf/cloudflare/clairic-flash`로 쓸 수 있고 더 가볍고 빨라요.

두 모델 모두 Workers AI에서 호스팅되고, 가중치는 Hugging Face에 공개돼요.

### 구조 변화

텍스트와 숫자 필드를 한 번의 순전파로 처리하던 방식 대신 "병렬 슬롯 자기회귀 생성(parallel slot autoregressive generation)"을 쓰도록 다시 설계했어요. 추정치, 예측, 기간, 계산된 날짜, 산술 처리를 위한 전용 헤드도 붙였어요. API는 기존처럼 신뢰도 점수, 문자 위치(span), 확률을 그대로 돌려줘요.

### 정확도(자체 평가)

- 추적 중인 고객 검증 항목: Clairic 1,263/1,263, 프리뷰 모델 1,033/1,263
- 합성 영수증 필드: Clairic 576/576, 프리뷰 모델 369/576

다만 공개된 추출 벤치마크가 아직 없어서, 저자들은 이 평가가 방향을 보여주는 정도라고 밝혔어요.

### 지연 시간

응답은 보통 1초 안에 와요. 새 텍스트 필드 기준으로 Clairic-flash는 p50 155ms, p95 328ms였고, Clairic은 p50 358ms, p95 736ms였어요.

### 가격과 제한

- Clairic(27B): 프로모션 이후 입력 100만 토큰당 0.24달러
- Clairic-flash(9B): 입력 100만 토큰당 0.10달러
- 2026년 12월 1일까지는 프로모션으로 두 모델 모두 100만 토큰당 0.10달러
- 입력 토큰에만 과금하고 출력 토큰 생성에는 비용을 받지 않아요.

요청 하나에 이미지·PDF 페이지는 최대 4개까지 넣을 수 있어요. API 스키마는 프리뷰 때와 같아서 기존 연동을 그대로 쓸 수 있어요. 글 끝에는 Workers AI Superintelligence 팀 채용 안내도 실려 있어요.
