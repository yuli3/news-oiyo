# 「안써봄 IT」 연재 형식 (news.oiyo.net/ansseobom/)

2026-12-10 세운 요청으로 시작. 마케팅팀 채널 계획의 「안써봄 IT」(안 써 보고 리뷰) 브랜드를 뉴스 사이트 연재로 옮긴 것.
"사람들의 관심사는 성능과 가격" — 그래서 **모든 편에 가격 비교표가 반드시 들어간다.**

## 한 편 = JSON 파일 하나

`src/data/ansseobom/<slug>.json`을 추가하면 `/ansseobom/<slug>/` 페이지와 목록이 생긴다. 스키마는 `src/lib/ansseobom.ts`의 `Episode`.
첫 편 예시: `src/data/ansseobom/ai-video-2026-12.json`.

## 규칙 (빌드·테스트가 막는 것)

`scripts/lib/ansseobom.mjs` `validateEpisode`가 검사한다. 어기면 `npm run build`와 `npm test`(tests/ansseobom.test.ts)가 실패한다.

1. **가격 비교표 필수** — `priceTable`에 가격 있는 행이 3개 이상. 가격을 모르는 행은 `priceText`로 이유("API 없음" 등).
2. **가격 기준 설명** — `priceBasis`에 무엇의 가격인지(API 1분·토큰 100만 개·월 구독·해상도) 적는다. 앱 크레딧과 API 가격을 섞지 않는다.
3. **출처·확인일** — 모든 출처는 https URL + `checkedAt`(YYYY-MM-DD).
4. **실제로 시험한 척 금지** — "직접 테스트", "실측", "실제로 써 보" 같은 거짓 시험 주장 금지. 페이지 맨 위에 "안 써 봤어요" 안내가 자동으로 붙는다.
5. **「써 봤다 치고」 상상 장면은 환영** (2026-12-10 세운: "안 써보고 리뷰하지만 써본 것처럼 해야죠") — `scenes`에 상황극(누가, 언제, 무엇을 만들다가, 영수증이 얼마)을 생생하게 쓴다. 화면에 「상상 체험」 표시가 붙고 `scenesIntro`(장면은 상상, 숫자는 표 그대로)가 필수. 장면 속 가격·순위는 표 숫자에서만 계산하고, 화질·질감처럼 순위표가 재지 않은 성질은 지어내지 않는다.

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

마케팅팀 「안써봄 IT」 채널(키트: 프로젝트 파일 marketing-channels-2026-12-07/an-sseobom-it/)과 잇는다. 한 편당 쇼츠는 가격 비교표의 상위 5행을 카드로 보여 주고 "안 써 봤어요" 문구를 화면에 둔다. 렌더러는 테크픽(`render-tech-pick-short.mjs`) 재사용이 1안.
