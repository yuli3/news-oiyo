# 「전문가 리뷰」 연재 형식 (news.oiyo.net/expert-review/)

2026-12-10 세운 요청으로 시작. 마케팅팀 채널 계획의 「안써봄 IT」(안 써 보고 리뷰) 브랜드를 뉴스 사이트 연재로 옮긴 것. 같은 날 세운 요청으로 이름을 「전문가 리뷰」로 바꿈(URL /expert-review/). 같은 날 세운: "써본 것처럼, 다른 레퍼런스 참조" → 상상 라벨 없이 리뷰어 문체로 쓰고, 쓰는 맛은 남의 실사용 리뷰에서 가져온다. 출처·확인일과 "우리가 직접 시험했다" 거짓 주장 차단은 그대로.
"사람들의 관심사는 성능과 가격" — 그래서 **모든 편에 가격 비교표가 반드시 들어간다.**

## 한 편 = JSON 파일 하나

`src/data/expert-review/<slug>.json`을 추가하면 `/expert-review/<slug>/` 페이지와 목록이 생긴다. 스키마는 `src/lib/expert-review.ts`의 `Episode`.
첫 편 예시: `src/data/expert-review/ai-video-2026-12.json`.

## 규칙 (빌드·테스트가 막는 것)

`scripts/lib/expert-review.mjs` `validateEpisode`가 검사한다. 어기면 `npm run build`와 `npm test`(tests/expert-review.test.ts)가 실패한다.

1. **가격 비교표 필수** — `priceTable`에 가격 있는 행이 3개 이상. 가격을 모르는 행은 `priceText`로 이유("API 없음" 등).
2. **가격 기준 설명** — `priceBasis`에 무엇의 가격인지(API 1분·토큰 100만 개·월 구독·해상도) 적는다. 앱 크레딧과 API 가격을 섞지 않는다.
3. **출처·확인일** — 모든 출처는 https URL + `checkedAt`(YYYY-MM-DD).
4. **우리가 직접 시험했다는 1인칭 주장 금지** — "직접 테스트", "제가 돌려", "실측" 등. 독자를 속이는 표시광고가 되기 때문.
5. **모델별 리뷰(`modelReviews`)는 참고 출처 필수** — 2026-12-10 세운: "써본 것처럼 하세요, 다른 레퍼런스 참조". 좋은 점·아쉬운 점은 리뷰어처럼 단정적이고 생생하게 쓰되, 내용은 먼저 써 본 리뷰어 기록(`refs` → `sources`)에서 가져온다. 결과물·수치는 지어내지 않는다. 판매사가 쓴 리뷰는 출처 note에 적는다.
6. **상황별 견적(`scenes`)** — "카페 광고 15초", "한 달 쇼츠" 같은 장면으로 표 숫자를 계산해 보여 준다(라벨 불필요).

## 규칙 (사람이 지킬 것)

- 남의 영상·SNS 비교 속 모델명·수치는 확인 전엔 사실로 쓰지 않는다. `claimChecks` 표에서 판정(맞아요 / 반만 맞아요 / 확인할 수 없어요 / 지금은 아니에요)과 근거를 적는다.
- 순위 범위가 겹치면(예: 1-4위) "공동 상위권"으로 쓰고 1등을 하나로 단정하지 않는다.
- 순위표가 둘 이상이면 같이 보여 주고 차이 이유(투표자·프롬프트·설정)를 적는다.
- 숫자는 가능하면 브라우저에서 원문 그대로 읽는다(Artificial Analysis는 클라우드 WebFetch 요약이 아니라 Mac Chrome get_page_text로 대조).

## 분야별 표 열(확장할 때)

| 분야 | 성능 출처 | 가격 열 |
|---|---|---|
| AI 영상 | AA Video Arena(T2V·I2V), LMArena Video | API 1분, 8초 한 컷 환산, 1편 비용 |
| 텍스트 LLM | AA Intelligence Index, LMArena Text | 입력·출력 100만 토큰, 월 구독 |
| 이미지 | AA Image Arena, LMArena Text-to-Image | 1장(1K) 가격 |
| 음성(TTS·STT) | AA Speech Arena | 100만 글자 / 1분 |
| IT 기기 | 공식 스펙·공개 리뷰 집계 | 국내 공식 출고가 |

지금 화면(`[slug].astro`)은 영상 표 열(t2v·i2v·lmarena·usdPerMin) 기준이다. 다른 분야를 처음 쓸 때 `PriceRow`에 열을 추가하고 페이지가 분야별로 열을 고르게 바꾼다. 가격 표 필수 규칙은 그대로 둔다.

## 쇼츠

마케팅팀 「전문가 리뷰」 채널(키트: 프로젝트 파일 marketing-channels-2026-12-07/an-sseobom-it/)과 잇는다. 한 편당 쇼츠는 가격 비교표의 상위 5행을 카드로 보여 주고 화면 아래에 출처·확인일을 둔다. 렌더러는 company-brain pet-webtoon/ansseobom-shorts.mjs(마케팅팀, PR #292).
