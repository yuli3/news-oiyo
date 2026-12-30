# news.oiyo.net 작업 진입

공통 계약은 `/Users/seuncho/coding/AGENTS.md`다. 이 파일은 이 repo에만 있는 것을 적는다.

## "news 업데이트 해줘" — 어느 런타임에서든 이것 하나

```bash
npm run update
```

`update` = `collect` → `collect:market` → `audit:trends` → `sync`. 뉴스 수집·증시 시세·검사·반영이 한 명령이고, Claude·Codex·Grok·Grok Bot 어디서 실행하든 같은 결과가 나온다. 셸을 쓸 수 있으면 되고 특정 런타임의 스킬·플러그인·크론을 요구하지 않는다. 당일 트렌드 노트가 이미 있으면 collect 는 건너뛰고(덮어쓰려면 `--force`) 시세는 매번 갱신한다.

그 다음 배포는 별도 승인이다:

```bash
git add src/data/news.json && git commit -m "sync $(date +%F)" && git push
```

푸시하면 Cloudflare Pages가 자동 배포한다. **즉 푸시가 곧 공개 발행이다** — 배치별 명시 승인 없이는 하지 않는다.

## 회원·댓글·커뮤니티 (2026-10-13)

`functions/`(Cloudflare Pages Functions) + D1. 켜는 법·개인정보·운영은 **[docs/community-setup.md](docs/community-setup.md)**. 꺼져 있으면 날짜 페이지는 giscus로 돌아간다. 입력·스팸 규칙은 `server/rules.ts`(`npm test`). 사용자 글은 화면에 `textContent`로만 넣는다.

## 「전문가 리뷰」 연재 (2026-12-10, 옛 이름 안써봄 IT)

`/expert-review/` = 공개 순위표·공식 가격표·리뷰어 실사용 기록으로 쓰는 성능·가격 리뷰. **모든 편에 가격 비교표 필수**(빌드가 막음). 형식·규칙: **[docs/expert-review-series.md](docs/expert-review-series.md)**.

## 아침 브리핑·주간 정리 (2026-12-30, 세운)

`/brief/` = 프로덕트 헌트 데일리·위클리를 본뜬 매일 아침 브리핑(오늘 3줄·주요 이야기·짧은 소식·숫자 하나·새로 나온 것)과 일요일 주간 정리(5대 소식). 주간 정리는 `npm run brief:mail`로 주간 메일 검토 초안이 된다(세운 12-30). 자료 `src/data/briefing/{daily,weekly}/`, 검사 `scripts/lib/briefing.mjs`(빌드가 막음: 원문 없는 주요 이야기, 언론 주소를 원문으로 적은 것, 채우지 않은 TODO·guess). 출처는 원문·보도·토론 세 층. 보도 피드 The Decoder·Fortune·NYT·WSJ를 수집기가 받는다. 매일·매주 절차: **[docs/briefing.md](docs/briefing.md)**.

## AI 지식 시간선 (2026-12-22, 세운)

`/ai/timeline/` = AI를 만든 발견을 1차 원문과 함께 점으로, 선행 관계를 선으로 이은 시간선. 정본 자료 `src/data/knowledge-timeline/ai.json`, 계산·검사 `scripts/lib/knowledge-timeline.mjs`(빌드가 `validate`로 막음: 원문 없는 점, 거꾸로 된 선행, 막힌 이유 없는 미해결 점).
- **자동**: 점별 "관련 뉴스"와 다음 칸의 "최근 90일 뉴스 수"는 빌드 때 `news.json`에서 다시 센다(점의 `match` 낱말). 새 점 후보(논문·연구소 원문, 모델 공개)는 빌드 때 최근 30일 뉴스에서 다시 골라 화면·JSON에 "검토 전"으로 보인다(수집 경로와 무관). `npm run update` 마지막 단계 `timeline:inbox`는 같은 후보를 `inbox.json`에 `pending`으로 저장한다.
- **매일 업데이트 때 할 일**: `inbox.json`의 pending을 훑어 시간선에 남을 일(새 능력·첫 공개·법·풀린 문제)만 원문을 읽고 `ai.json` events에 점으로 올리고 선을 잇는다 → 후보 `status: "added"`, `eventId`. 나머지는 `"rejected"`. 원문 없이 보도만 있는 것은 점으로 올리지 않는다.

## 왜 이 능력이 repo 안에 있나

앞 세대 수집기는 Hermes 스킬 `oiyo-news-feed`였다. 2026-08-29 Hermes가 퇴장하자 **능력이 런타임과 함께 사라졌고 피드는 그날 멈췄다.** 09-01에야 발견됐다. 교훈은 하나다 — 능력은 런타임이 아니라 repo가 소유한다. 스킬·플러그인·크론에 능력을 두면 그 런타임이 사라질 때 같이 죽는다.

폐기된 `trend_scout` 복원과 혼동하지 말 것. 소스 목록·재시도·실패 판정은 `company-brain/AI-Sessions/wiki/decisions/trend-scout-retired-2026-08-20.md`가 규정한 흡수본 그대로다.

## 파이프라인

```
collect-news.mjs   → company-brain/AI-Sessions/wiki/sources/trends/<date>.{md,sources.json}
collect-market.mjs → company-brain/reports/market-latest.json
                   → sync-news.mjs → src/data/news.json → Cloudflare Pages
```

| 파일 | 소관 |
|---|---|
| `scripts/collect-news.mjs` | 수집·선별·노트 작성 |
| `scripts/collect-market.mjs` | 미국·한국 증시 시세 |
| `scripts/audit-trend-notes.mjs` | 노트 형식 게이트 |
| `scripts/sync-news.mjs` | 노트+시세 → `news.json` |
| `scripts/lib/fetch-article.mjs` | 원문 fetch·excerpt, GitHub README, 큐레이터 판별 (HN 요약·detail seed 공유) |
| `src/components/RepoList.astro` | "오늘의 저장소"(GitHub Trending) 별도 섹션 |
| `scripts/list-pending-details.mjs` | detailSummary 대기 목록 (agent-batch) |
| `scripts/apply-detail-summaries.mjs` | `{id, detailSummary}` 적용 |
| `scripts/daily-publish.sh` | 발행(입력 나이 보고 포함) |
| `scripts/lib/news-pipeline-sources.json` | **소스 이름 SSOT** |
| `scripts/sync-showcase-weekly.mjs` | `https://show.oiyo.net/weekly.json`의 검증된 주간 자료 → `src/data/showcase-weekly.json` (`npm run showcase:sync`). 로컬 Show 불필요. 실패하면 기존 자료 보존. `SHOW_WEEKLY_PAYLOAD_PATH`는 검증된 JSON 파일 입력, `SHOW_SUBMISSIONS_PATH`는 명시적 로컬 시험용 |

## 지켜야 할 계약

- **`## Summary` 절은 필수다.** `sync-news.mjs`가 이 헤딩으로 사이트 리드 문단을 뽑는다. 없으면 그 날 페이지에 요약이 통째로 빠지고 아무 에러도 안 난다 — 2026-08-23~09-01에 실제로 일어났다. `audit:trends`가 이제 막는다.
- **공개 `## Summary`에 내부 작업 메모를 넣지 않는다** (audit 2026-10-05 S5). "빈 배열을 반환합니다", "당사/우리 서비스/오이요에 적용할 아이디어", 수집 공백·운영 메모, `[[위키링크]]`는 뉴스가 아니다. 사이트는 `src/lib/feed.ts` `publicDaySummary()`로 그런 문단을 렌더 시점에 거르고(`news.json`은 그대로), `audit:trends`가 2026-10-07 이후 노트에서 막는다. 패턴 목록은 두 파일이 같아야 한다. `## 도출된 아이디어`는 brain 용이며 사이트에 공개하지 않는다.
- **소스 이름은 레지스트리를 따른다.** 미등록 `src`는 sync가 조용히 버린다. 새 이름을 쓰지 말고 레지스트리의 `id` 또는 `aliases`를 쓴다. `r-localllama` 같은 변형이 15개 항목을 버리게 만들었다.
- **URL은 https만.** 어댑터가 거부한다.
- **GeekNews는 원본 URL만.** `news.hada.io` 토픽 링크가 아니라 그 글의 원본 주소를 쓴다. `collect-news.mjs`가 자동 해석한다.
- **추측성·YMYL 제외.** 확인되지 않은 루머와 의료·건강은 이 파이프라인이 검증할 수 없다.
- **본문 번역·직접 요약 (2026-10-13~).** 그날 항목마다 직접 쓴 요약과 GeekNews식 본문 번역을 `src/data/translations/<date>/<id>.md`에 둔다. sync가 overlay하고, 이 요약이 아래 2026-09-23 정책보다 우선한다. 절차, 스키마, 스타일, `npm run translations:pending` / `translations:check`: **[docs/translation-workflow.md](docs/translation-workflow.md)**. 2026-12-28부터 글은 Hermes(무료 모델)가 쓰고 Claude가 원문과 견줘 확인한 것만 올린다(`docs/translation-workflow.md`).
- **한국어 제목 `titleKo` (2026-11-28 세운).** 원제에 한글이 없으면 번역 파일 머리말에 `titleKo`를 쓴다. 화면·RSS·검색은 한국어 제목을 먼저 보이고 원제는 작게 남긴다. `title`(원제)은 중복 제거·묶기 기준이라 바꾸지 않는다. 2026-11-29 이후 날짜는 `translations:check`가 막는다. 토큰 절약 절차도 같은 문서에 있다.
- **항목 설명(`summary`) 정책 (2026-09-23).** 길이는 240자에서 자르고, URL 한 줄은 설명이 아니므로 버린다.
  - **GeekNews:** 피드 Atom `<content type="html">`만 `summary`로 쓴다(원문). 지어내지 않는다. `news.hada.io` 토픽은 계속 원본 URL로 해석한다.
  - **그 외 소스:** description / story_text / repo description 등 소스가 준 텍스트가 있으면 그걸 우선한다. **없으면** Grok Bot(또는 지정 요약 패스)이 한국어 1–2문장·최대 240자로 요약할 수 있다. 근거는 제목·공개 메타만. 추측·과장 금지.
  - **기존 항목 자동 소급 백필은 기본 안 함.** 세운/Planner가 지정한 날짜만 채운다.
- **이전 날짜에 실린 항목은 다시 뽑지 않는다 (2026-10-07).** sync는 같은 URL·제목의 최신 등장만 남기므로, 재수집하면 항목이 어제 페이지에서 사라지고 오늘로 옮겨 간다(10-06 → 10-07 23건). `collect-news.mjs`가 trends 폴더의 이전 날짜 `sources.json`(URL·토론 URL·제목)과 대조해 뺀다. GitHub 저장소만 예외로 **14일**(`REPO_REPEAT_DAYS`)이 지나면 다시 오를 수 있다.
- **GitHub Trending은 그날의 별(stars today)로 센다.** 누적 스타로 정렬하면 오래된 대형 저장소가 늘 위에 온다. 선별은 제목이 아니라 `제목 + 설명`으로 판정한다 — `github.com/foo/bar` 이름만으로는 AI 신호인지 알 수 없다.
- **구글·엔비디아 개발자 블로그 (2026-11-24).** `google-developers`(RSS)·`nvidia-developer`(Atom, `atomFeed`)를 1차 출처로 직접 받는다. 일반 글이 많아 `AI_SOURCES`가 아니고 키워드 필터를 거친다. A2UI 1.0(11-11)이 이 경로가 없어 빠졌던 것이 계기.
- **금융 데스크는 수집기가 직접 모은다 (2026-10-16).** `FINANCE_FEEDS`(한경·매경·한국은행·재정경제부·Fed·SEC·CoinDesk·CNBC)와 `FINANCE_SCOPE`/`FINANCE_SOURCES`가 정본이다. company-brain `sources.json`을 손으로 고치지 않는다. 소스 검증표: **[docs/finance-desk.md](docs/finance-desk.md)**.
- **`raw == 0`만 실패다.** 소스 일부가 429/403이어도 조용한 날과 구분해 계속 진행한다.

## 편집 요약

`collect-news.mjs`가 새로 쓰는 노트의 공개 `## Summary`는 그날 한국어 제목·요약이 있는 선별 항목에서 뽑은 사건 문장(최대 3문장)이다. 한글 항목이 없으면 지정 폴백 한 문장만 쓴다. 건수·소스 분포 로그는 `## 수집 기록`에만 둔다 — 공개 Summary·메타·JSON-LD에 넣지 않는다. 이미 있는 날짜 노트는 소급하지 않는다(`--force`로 과거를 덮어쓰지 않는다). 사람·에이전트가 공개 Summary를 손볼 때는 새 고유명·숫자·인용을 지어내지 말고, 그날 항목에 있는 사실만 다듬는다. `## Summary` 헤딩 자체는 필수다(없으면 사이트 리드가 통째로 빠진다).


## 상세 읽기 (detail pages, agent-batch)

- 라우트: `/item/<id>/` (`id` = `trend-<hash>`). 목록의 **자세히 읽기**가 여기로 간다. 한국어 `detailSummary`가 있을 때만 생긴다(`audit:details`).
- **Pages 런타임 LLM 없음.** Grok/에이전트가 `detailExcerpt`+제목·URL을 보고 한국어 `detailSummary`를 쓴 뒤 `apply-detail-summaries.mjs`로 넣는다. excerpt가 없으면 지어내지 않는다. 전문 HTML 재게시 금지.
- 워크플로: `npm run collect` → `node scripts/list-pending-details.mjs` → 에이전트가 요약 JSONL 작성 → `node scripts/apply-detail-summaries.mjs summaries.jsonl` → `npm run sync`(소스 반영 확인용, apply가 news.json도 패치함).
- 1698건 일괄 백필은 기본 안 함. 새 collect + (선택) 해당 날짜 enrich만. 같은 날 `npm run collect`를 다시 돌리면 노트는 두고 기존 `sources.json`의 excerpt만 보강한다(아래 원문 우선 규칙 포함).

### 원문(1차 출처) 우선 — 2026-10-07

HN·GeekNews·Lobsters·Reddit은 **큐레이터**다. "어디서 화제인지"만 알려 주고, 요약은 그들이 가리키는 원문(공식 블로그·기사·논문·릴리스 노트)으로 쓴다.

- **`url` = 원문, `discussionUrl` = 큐레이터 스레드.** HN은 Algolia `url`/`objectID`, Lobsters는 `url`/`comments_url`. GeekNews는 토픽 페이지의 제목 링크(`a.topic-title-link`)를 원본으로 해석하고 토픽 주소는 `discussionUrl`로 남긴다. 원본이 HN 스레드면 HN item API로 한 번 더 따라간다. Reddit 링크 글은 RSS `[link]`의 외부 주소를 `url`로, 스레드를 `discussionUrl`로 둔다.
- **`detailOrigin`이 요약 근거를 밝힌다.** `primary` = 원문 페이지, `readme` = GitHub README, `curator` = 원문을 못 읽어(403·404·X 등 skip·자기 글) 큐레이터 텍스트(GeekNews 피드 요약, HN `story_text`, Reddit 본문)로 대신한 경우. 큐레이터 텍스트는 `sources.json`의 `curatorExcerpt`에만 두고 원문이 있으면 쓰지 않는다. `list-pending-details.mjs`가 `detailOrigin`·`discussionUrl`을 함께 내보낸다 — `curator` 항목은 "소개글 기준"임을 알고 쓰고, 원문에 없는 사실을 보태지 않는다.
- 사이트: 목록 메타는 "Hacker News에서 화제"처럼 큐레이터를 출처 표기로만 보여 주고 토론 링크를 단다. 상세 페이지는 "원문을 바탕으로 요약했어요 / 저장소 README를 바탕으로 / 원문을 읽지 못해 … 소개글을 바탕으로"를 밝힌다.
- YouTube·X/Twitter는 계속 skip. `github.com` HTML도 skip이지만 **저장소 홈 URL**(`owner/repo`)이면 GitHub REST `GET /repos/{repo}/readme`(raw, 무인증 60회/시)로 README를 읽는다. PR·이슈·파일 링크는 저장소 README로 대신하지 않는다. 사설망 SSRF 차단은 `fetch-article.mjs`에 있다.

### 오늘의 저장소 (GitHub Trending)

- GitHub Trending(`sourceId: github`)은 뉴스 흐름에서 빠지고 날짜 페이지와 홈(최신 저장소가 있는 날)에 **"오늘의 저장소"** 카드 섹션으로 따로 나온다(`RepoList.astro`, `splitDayItems()`/`isRepoItem()`). 홈 보드·`/page/N/`의 `flattenFeed()`는 저장소를 기본 제외하고, 상세 라우트만 `{ includeRepos: true }`로 포함한다.
- **선별은 뉴스 AI 필터와 별개다.** `pickRepos()`가 Trending(daily → weekly 순, 각각 별 많은 순)에서 `REPO_REPEAT_DAYS`(14일) 안에 소개한 저장소를 빼고 위에서 `REPO_MAX`(6)개를 고른다. `REPO_MIN`(3)개가 안 되면 반복 창 안의 저장소 중 가장 오래전에 실린 것부터 채운다. `EXCLUDE`(추측·YMYL)는 그대로 적용.
- 점수는 그날의 별(★ 오늘). 상세 요약은 README 기반(`detailOrigin: readme`)이며 요약이 있을 때만 "README 요약 읽기" 링크가 붙는다.
- HN·GeekNews 등에서 저장소 링크가 화제가 된 경우는 뉴스 흐름에 남되, 상세 근거는 README다.

## 검증

```bash
npm run audit:trends   # 노트 형식·소스 이름·URL
npm run lint           # type-check + shadcn lint
npm run build          # 2026-10-07 기준 243페이지
npm run audit:details  # 상세 페이지 = 한국어 요약 있는 항목
```

`npm run type-check`(astro check)와 `npm run build`가 CI 검증 게이트다.

- **shadcn lint(2026-10-06 세운 결정, 모든 에이전트 공통)**: 규칙의 정본은 `eslint.config.mjs`이고 기계가 강제한다. `npm ci`를 하면 `.githooks/pre-commit`이 켜져 커밋할 때 바뀐 `src` 파일을 검사하고, CI `lint:shadcn`이 다시 막는다. news는 Tailwind·shadcn 컴포넌트가 없어 `no-unknown-classes`·`no-inline-styles`는 끄고(의미 클래스와 scoped `<style>`을 전부 잡기 때문), raw 팔레트 색·임의값·동적 클래스·컴포넌트 restyle 규칙만 켠다. Tailwind v4를 도입하면 `components.json`을 추가하고 두 규칙을 다시 켠다. 위반은 테마 토큰·컴포넌트 variant로 고친다. 기준선(`eslint-suppressions.json`)을 `--suppress-*`로 늘리거나 `OIYO_SKIP_HOOKS=1`로 훅을 건너뛰어 통과시키지 않는다. 기존 위반을 고쳤으면 `npm run lint:shadcn:prune`.
- **테스트 연결(2026-11-30)**: 새 `*.test.*` 파일은 CI가 부르는 곳(테스트 스크립트, 또는 dist를 읽으면 CI 빌드 다음 단계)에 적어야 커밋·CI를 통과한다(`scripts/check-test-wiring.mjs`). 그날 4개 저장소에서 한 번도 돌지 않던 테스트 53개가 나왔고 그중 3개는 이미 깨져 있었다(blog).

- `public/_headers`를 건드리면 `npm run audit:headers-collision`을 함께 돌린다. **Cloudflare Pages는 매칭되는 규칙을 전부 적용하고 같은 헤더를 이어 붙인다**(교체가 아니다). 넓은 규칙(`/*`)에 Cache-Control을 두면 자산별 정책과 충돌해 `max-age`가 두 개인 헤더가 나가고, RFC 9111이 반복 지시어 처리를 구현에 맡기므로 실효 정책이 모호해진다. 2026-09-01에 다섯 사이트 전부 그 상태였고 해시 자산의 1년 불변 캐시가 무효화돼 있었다. 캐시 정책은 좁은 경로에만 건다. 스크립트 정본은 `shared/scripts/`다.

## 카드뉴스 제작 초안 (2026-10-29)

`npm run cards:render -- --input <검토된-deck.json> --out <새-폴더> --dry-run`으로 먼저 확인한 뒤 `--dry-run`을 빼면 SVG3~8장·출처 링크가 있는 HTML·draft manifest를 만들어요. `npm run test:cardnews`로 공개 CLI를 검사해요. 입력 스키마는 `scripts/render-cardnews.mjs`의 validateDeck이 정본이며 schemaVersion1·language·checkedOn·title·OIYO landingUrl·cards(heading/body/sourceLabel/sourceUrl)가 필요해요. 네트워크·게시·발송·기존폴더 덮어쓰기는 하지 않아요. 실제 게시·법률 설명·권리는 기존 담당과 검수 흐름을 따르세요.

## RSS·MCP (2026-11-14)
- `/rss.xml`(최신 50건)과 `/mcp`(Pages Function `functions/mcp.ts`, 로직 `server/news-mcp.ts`)는 빌드 산출물 `/search-index.json`만 읽는다. 제목·한 줄 설명·출처 도메인·일일판 링크만 내보내고 원문 본문은 내보내지 않는다.
- `server.json`이 공식 MCP Registry 등록 정보(`io.github.yuli3/oiyo-news`)다. 바꾸면 `version`을 `SERVER_INFO.version`과 같이 올린다(테스트가 확인). main에서 바뀌면 `.github/workflows/publish-mcp-registry.yml`이 OIDC로 게시한다.
- `/finance/live/`·`/api/wire`·MCP `get_econ_wire`(2026-11-14): 경제 헤드라인 와이어. 공개 RSS 제목·링크만, 엣지 60초 캐시, 규칙 분류. 정본 `server/econ-wire.ts`, 설명은 [docs/finance-desk.md](docs/finance-desk.md).

## 언급 출처 배지 (2026-11-17)
- 같은 원문 URL·같은 제목은 예전처럼 한 항목만 남기되, 버리던 쪽을 남은 항목의 `mentions`(kind `same-link`)로 옮긴다(`collect-news.mjs` select, `news-pipeline-adapter.mjs`). 남는 항목·id·상세 페이지는 그대로다.
- **같은 소식 묶기 (2026-11-24, 세운 "비슷한 것끼리는 원본을 남기고 나머지는 출처로").** 같은 날 다른 기사가 같은 소식이면(제목 단어 3개+·자카드 0.4+, 짧은 제목은 2개+·0.6+, 한·영 고유명 맞춤, `[연재 꼬리표]` 무시) 대표 기사 하나만 목록에 남기고 나머지는 대표의 `mentions`(kind `same-story`) 출처 배지로 묶는다(`sync-news.mjs` → `clusterSameStories`). 대표는 `storyRank`: 공식 블로그·기관 > 언론 > 큐레이터, 한국어 상세 요약·본문 번역이 있으면 크게 더함, 같으면 먼저 나온 기사. 비교는 대표 제목하고만 한다(사슬 금지). 묶인 기사는 지우지 않고 `storyOf: <대표 id>`만 단다 — 목록·RSS·검색·메일·쇼츠·토픽 집계에서 빠지고, `/item/<id>/`는 남아 대표로 canonical·안내. 기준은 `scripts/lib/mentions.mjs` 하나다. 기준을 바꾸면 `npm run cluster`로 기존 `news.json`에 다시 적용한다(멱등, trends 폴더 불필요).
- 화면: 제목 끝 각주 숫자 + 번호 매긴 출처 배지 줄(원문 → 자기 출처 → 같은 원문 출처 → 같은 소식). 배지마다 분류(원문·뉴스·블로그·커뮤니티·기관·저장소), 같은 출처는 배지 하나. 묶은 기사가 있으면 "같은 소식 N건 · 출처 M곳"과 "함께 묶은 기사 보기" 펼침(제목·링크). `src/lib/mentions.ts`·`Mentions.astro`, 테스트 `tests/mentions.test.ts`.
- 큐레이터 항목의 토론 링크가 다른 큐레이터 스레드면(옛 `enrichExisting` 버그: URL만 보고 Lobsters 스레드·점수를 덮어씀) sync가 걷어 낸다. 보강은 이제 출처까지 같아야 한다.

## AI로 만든 놀라운 것 N선 (2026-11-25)
- 주간 호 `src/data/ai-wow/<YYYY-Www>.json` → `/ai/wow/<week>/`·`/ai/wow/`(빌드 때 `validateIssue` 검사, 정본 `scripts/lib/ai-wow.mjs`). 근거: company-brain `projects/research/ai-builders-video-social-2026-11-25.md` 적용 2번(모음 포맷이 조회수 증폭기).
- **규칙**: 항목마다 만든 사람(handle·플랫폼)과 원문 https 링크 필수. 원작 영상·이미지·스크린샷은 다시 올리지 않는다(`media` 필드는 검사가 막는다). 조회수·비용·시간은 `claim` 칸에만, 화면에 "주장"으로 표시. 원문을 직접 못 열었으면 모음 기사를 `via`로 밝힌다. 기기 잠금 해제·몰카 탐지처럼 법적 회색지대는 싣지 않는다. 빼 달라는 요청(support@oiyo.net)은 바로 뺀다.
- 쇼츠: 새 호가 main 에 들어오면 `.github/workflows/ai-wow-shorts.yml`이 앞 7개를 글자 카드 58초 쇼츠로 렌더(`scripts/render-ai-wow-short.mjs`, 경제 쇼츠의 music.py·narrate.py 공용) → 봇 브랜치 `ai-wow-shorts`의 `latest.json`(videoUrl·유튜브/인스타/X 문구). 게시는 Buffer(유튜브 「OIYO」 쇼츠·인스타 릴스·X)로 큐레이션 세션이 한다. 경제 속보 채널에는 올리지 않는다.
- 주간 절차(수요일): 지난 월~일 X·Reddit·HN·GeekNews·유튜브에서 "AI로 처음 해 본 것" 8~10개 → 새 JSON → `npm test` → PR·merge → 워크플로 성공 확인 → Buffer 게시.

## 소셜 직접 배포 (2026-12-16)
- 카드·쇼츠 렌더 공통 명령: `npm run social:render -- <threads|ai-wow> [기존 옵션]`. 기존 명령도 유지한다. 첫 이관 범위·전후 그림 비교: [docs/social-render.md](docs/social-render.md).
- 스레드(@oiyo_net) 글도 같은 스크립트 `threads` 대상(`social/threads-queue.json`, 2026-12-26).
- 유튜브(OIYO·집사 공감툰·오늘의 기운)·인스타(oiyo_net·oneul.giun) 숏폼은 Buffer 대신 `social/direct-queue.json` → `.github/workflows/social-direct.yml`(`scripts/social-direct.mjs`)이 직접 올린다. 유튜브는 publishAt 예약, 인스타는 맥 Hermes가 19:00 KST에 워크플로를 부른다. 설정·비밀값: **[docs/social-direct.md](docs/social-direct.md)**. 규칙 원본: company-brain `projects/social/publishing-runbook.md`.
