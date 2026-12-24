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

화면(`[slug].astro`)은 `tableMode`로 표 열을 고른다: 영상(기본, t2v·i2v·lmarena·usdPerMin), `subscription`(월 구독, usdPerMonth), `tokens`(텍스트 AI API: aaIndex·usdIn·usdOut·aaTaskCost = AA 평가 과제 하나당 비용, 2026-12-24 4편). 다른 분야를 처음 쓸 때 `PriceRow`에 열을 추가하고 페이지가 분야별로 열을 고르게 바꾼다. 가격 표 필수 규칙은 그대로 둔다.

## 쇼츠

새 채널을 만들지 않고 **OIYO 테크픽** 채널에 올린다. show.oiyo.net 소개는 2026-12-22 결정(show에 더 투자하지 않음)으로 하지 않는다. 한 편당 쇼츠는 가격 비교표 상위 5행과 모델별 한 줄 평을 카드로 보여 주고, 화면 아래에 출처와 확인일을 둔다. 렌더러는 company-brain pet-webtoon/expert-review-shorts.mjs(마케팅팀, PR #293)이고, JSON 경로만 바꾸면 된다.

## 담당과 워크플로 (2026-12-10 세운: "테크픽이나 show에 올리기. 담당자와 워크플로우 만들기")

| 단계 | 담당 | 할 일 | 끝난 표시 |
|---|---|---|---|
| 1. 주제 | 뉴스팀 편집장(빨간펜) | 분야는 영상 → 텍스트 LLM → 이미지 → 음성 → IT 기기 순서로 돈다. 큰 모델이 나오면 특별편으로 끼워 넣는다 | Notion 작품 대장 「전문가 리뷰」 행의 `다음 할 일` |
| 2. 숫자 | 뉴스팀 | 순위표(AA·LMArena)는 Mac Chrome get_page_text로 원문을 읽고, 가격은 공식 가격표에서 가져온다 | JSON `priceTable`·`sources`·`checkedAt` |
| 3. 쓰는 맛 | 뉴스팀 | 독립 리뷰어 기록을 3곳 이상 읽는다. 판매사 글이면 note에 적는다 | `modelReviews`·`scenes`·`claimChecks` |
| 4. 공개 | 뉴스팀 | `npm test`와 `npm run build` → PR → CI 녹색이면 병합. auto mode가 막으면 세운 카드 | news.oiyo.net/expert-review/<slug>/ |
| 5. 쇼츠 | 마케팅팀 CMO(퍼뜨리기 반장) | 병합 알림을 받으면 expert-review-shorts.mjs로 렌더링 → 테크픽 업로드 | Notion 채널별 배포 대장 행 |
| 6. 갱신 | 뉴스팀 | 한 달 뒤 순위·가격을 다시 읽고 `checkedAt`을 올린다. 크게 바뀌면 본문에 업데이트 한 줄을 넣는다 | JSON `checkedAt` |

- 뉴스팀은 병합하면 마케팅팀 스레드에 JSON 경로와 URL을 꼭 알린다. 알리지 않으면 쇼츠가 안 만들어진다.
- 쇼츠 화면에도 "우리가 직접 테스트했다"는 문구는 쓰지 않는다.
- 쇼츠는 표를 새로 그리지 않고 공식 순위표·가격표 화면을 캡처해 형광펜으로 짚으며 비교한다(2026-12-24 세운: "공식사이트에서 그대로 가져오면 더 신뢰감"). 주소와 캡처 날짜를 화면에 적는다.
- 쇼츠에는 평소 쓰는 소희 목소리(맥 Qwen3-TTS Sohee, `scripts/voice/qwen_tts.py`의 NEWS 톤, 빠르기 1.1배) 설명을 넣고 배경음악을 말소리보다 약 10dB 낮게 깐다(2026-12-24 세운). 숫자·영문 이름은 대본에 한글로 풀어 쓰고, 자막에는 숫자로 적는다.
