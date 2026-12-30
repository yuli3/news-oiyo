# 아침 브리핑·주간 정리 (2026-12-30)

세운 요청: "프로덕트 헌트의 데일리·위클리 뉴스레터 본받기. WSJ, TechCrunch, The Decoder, Fortune, NYT 등 출처에서 1차 소스, 2차 소스 가져옴."

`/brief/` = 매일 아침 브리핑(`/brief/<날짜>/`) + 매주 일요일 주간 정리(`/brief/week/<일요일>/`) + `/brief/rss.xml`.
정본 검사 `scripts/lib/briefing.mjs`(빌드와 `npm test`가 막는다), 초안 `npm run brief:draft`.

## 프로덕트 헌트에서 가져온 것

| 프로덕트 헌트 | 우리 |
|---|---|
| The Leaderboard(매일): 재치 있는 짧은 헤드라인, "Today:" 세 줄, 오늘의 런치 3개 | 아침 브리핑: 헤드라인(32자) → **오늘 3줄** → 주요 이야기 1편 → 짧은 소식 3~7개 → 숫자 하나 → 새로 나온 것 0~3개 |
| The Roundup(매주 일요일): 한 주 요약 한 문장 + 상위 런치 | 주간 정리(일요일): 헤드라인 → 들어가는 말 → **5대 소식**(왜 중요해요 포함) → 이번 주 숫자 → 새로 나온 것 → 그 주 아침 브리핑 목록 → AI로 만든 놀라운 것 링크 |
| 친근한 말투 | 쉬운 해요체. 지어낸 말·번역투 금지(company-brain `plain-language.md`) |

## 출처 세 층

| 층 | 화면 표시 | 무엇 | 예 |
|---|---|---|---|
| `primary` | 원문 | 발표한 당사자의 글 | 회사 블로그·보도자료, 정부·중앙은행, 논문, 저장소, 연구자 본인 글 |
| `secondary` | 보도 | 언론 기사 | WSJ, NYT, TechCrunch, The Decoder, Fortune, AI타임스, ZDNet, 한경, 매경 |
| `community` | 토론 | 커뮤니티 글타래 | Hacker News, GeekNews, Lobsters, Reddit |

- 주요 이야기와 주간 5대 소식은 **원문이 반드시 하나** 있어야 한다. 기사만 있으면 원문(발표문·논문)을 찾아 붙이거나 짧은 소식으로 내린다.
- 짧은 소식은 보도만 있어도 되고, 화면에 「보도 기준」이 자동으로 붙는다.
- 언론·커뮤니티 주소를 원문으로 적으면 검사가 막는다(`PRESS_HOSTS`·`COMMUNITY_HOSTS`). 새 매체는 그 목록에 더한다.
- WSJ·NYT·Fortune·FT·Bloomberg는 「유료」 표시가 자동으로 붙는다(`PAYWALL_HOSTS`).

## 새 보도 피드 (수집기)

`collect-news.mjs` `PRESS_FEEDS`: The Decoder(`the-decoder`, AI 전문지라 AI 범위), Fortune(`fortune`), NYT 기술(`nyt-tech`), WSJ 기술(`wsj-tech`). 매체당 4~5건, 36시간 안, AI·금융 키워드 필터. TechCrunch AI(`techcrunch`)는 원래 받고 있었다.
레지스트리(`news-pipeline-sources.json`)에서 셋은 `paywall: true`다. 유료 기사는 본문을 옮기지 않고, 피드 설명과 공개된 부분으로 짧은 요약만 쓴다(번역 파일 머리말 `sourceShort: true`, `fetchStatus: partial`).
클라우드 세션은 이 매체들에 접속이 막혀 있다. 피드가 실제로 들어오는지는 맥 수집(Hermes 06:30) 첫 회차 결과로 확인한다.

## 매일 하는 일 (매일 뉴스 확인 뒤, 같은 회차)

1. 그날 뉴스가 main에 들어간 뒤 `npm run brief:draft -- --date <날짜> --write`.
2. 초안의 후보 순서는 점수 순일 뿐이다. 그날 가장 중요한 원문 있는 소식을 주요 이야기로 고른다.
3. `TODO` 칸을 그날 확인한 번역·요약에 있는 사실로만 채운다. 새 숫자·인용을 지어내지 않는다. 회사 주장은 "~라고 밝혔어요"로.
4. `guess: true`가 붙은 원문은 열어 보고 당사자 글이 맞으면 `guess`를 지운다. 이름(`name`)도 "github.com" 대신 "OpenAI 발표"처럼 고친다.
5. 같은 소식을 다룬 보도(WSJ·TechCrunch 등)가 그날 목록이나 `mentions`에 있으면 `secondary`로 붙인다.
6. `npm test` → PR(뉴스 PR과 같이 가도 된다).

## 매주 하는 일 (일요일 또는 월요일 아침)

`npm run brief:draft -- --week-end <일요일> --write` → 5대 소식 고르기(모두 원문 필수, 날짜는 그 주 안) → `candidates` 칸은 지운다 → 같은 주 AI로 만든 놀라운 것 호가 있으면 `wowWeek`.

## 메일

주 1회 소식 메일(`/subscribe/`, Resend 발송)은 운영 중이다. 2026-12-30 세운 카드 「주간 정리를 주간 메일로」: 일요일 주간 정리 호가 그 주 메일 본문이 된다.

1. 주간 정리 JSON을 합친 뒤 `npm run brief:mail -- --week-end <일요일> --out <company-brain>/drafts/mailing/` → `mailing-<월요일>.md` (review_status `needs-review`, reviewer 빈칸).
2. 다른 눈(owner와 다른 담당)이 링크·숫자를 다시 보고 `reviewer`와 `review_status: checked-<날짜>`를 채운다.
3. 발송은 예전 그대로 `npm run mailing-list:digest -- --draft=<초안> --confirm=<id> --send`. 검토 전 초안은 발송기가 거부한다. UTM·(광고)·수신 거부·바닥글은 발송기가 붙인다.
