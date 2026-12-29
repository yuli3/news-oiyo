# 소셜 직접 배포 (유튜브·인스타, 2026-12-16)

세운 12-16: 「유튜브·인스타는 직접 올리고, 로컬 저장소는 빨리 비우고 싶다」. Buffer 무료 채널당 예약 10개 상한을 벗어난다.

## 흐름
1. 제작 스레드: 영상을 공개 주소(GitHub raw 등)에 올리고 `social/direct-queue.json`에 항목 추가 → 맥 로컬 파일은 바로 지워도 된다.
2. 유튜브: `social-direct.yml`이 대기열이 바뀔 때·매일 10:10 KST에 아직 안 올린 항목을 올리고 `publishAt`(그날 19:00 KST)을 건다. 유튜브가 그 시각에 공개. 하루 최대 3편(할당량 1편 1,600, 경제 속보·테크픽과 10,000 공유).
3. 인스타: API에 예약이 없다. 맥 Hermes가 매일 09:01·12:01·18:31·19:00·20:01·21:01 KST에 `gh workflow run social-direct.yml -R yuli3/news-oiyo -f target=instagram` → 그 시각이 지난 항목을 계정마다 하나 게시(영상은 `video_url` 공개 주소). GitHub cron은 6~7시간씩 늦어 대비용으로만 쓴다(매시간).
4. 기록: `social-direct-log` 브랜치 `state.json`. 있는 항목은 다시 올리지 않는다. 기록을 못 읽으면(내려받기 실패·깨진 JSON·브랜치 없음) 아무것도 올리지 않고 멈추며 옛 기록도 덮어쓰지 않는다(`scripts/load-social-state.sh`).

## 항목
`slug, title, text, tags, url(없으면 oiyo.net/ko/<slug>/), video(유튜브·기본), reelVideo(인스타 우선), dates{youtube,instagram}, time(기본 19:00), times{youtube,instagram}(플랫폼마다 시각이 다를 때), ytChannel(oiyo|jipsa|giun), igAccount(oiyo|giun|checkfirst), images(인스타 카드 뉴스: 공개 JPEG 1~10장, 2장 이상이면 캐러셀 · video 대신), utm_campaign`.
`youtube{title,description,longform,containsSyntheticMedia}` / `instagram{caption}`로 문구를 통째로 바꿀 수 있다. 롱폼은 `thumbnail`(공개 이미지 주소, 1280×720 jpg·png, 2MB 이하)을 적으면 맞춤 섬네일도 넣는다. 이미 올라간 영상에도 된다. 테스트 `tests/social-direct.test.ts`가 같은 채널·같은 날 겹침을 막는다.

## 비밀값 (Settings → Secrets → Actions)
| 이름 | 무엇 | 받는 법 |
|---|---|---|
| `YT_OIYO_REFRESH_TOKEN` | OIYO 채널 | `docs/senior-story-youtube.md` 2번(OAuth Playground)과 같다. 채널 고르는 화면에서 「OIYO」 |
| `YT_JIPSA_REFRESH_TOKEN` | 집사 공감툰 UCjhM7iAyQ1EZLyl4_gze_cw | 같음, 「집사 공감툰」 |
| `YT_GIUN_REFRESH_TOKEN` | 오늘의 기운 OIYO UC_TQYo5AkOXnzH1Kh5HAsbg | 같음, 「오늘의 기운 OIYO」 |
| `IG_OIYO_TOKEN`·`IG_OIYO_ID` | oiyo_net 릴스 | Meta 개발자 앱(유형 비즈니스) → Instagram API with Instagram Login → 계정 추가 → 장기 토큰(60일, 아래 갱신) · IG 사용자 ID |
| `IG_GIUN_TOKEN`·`IG_GIUN_ID` | oneul.giun | 같음 |
| `IG_CHECKFIRST_TOKEN`·`IG_CHECKFIRST_ID` | checkfirst.82 「꼭 챙기세요」 카드 뉴스 | 같음 (앱 OIYO Publisher → 역할에서 Instagram 테스터로 먼저 초대·수락) |
| `IG_JIPSA_TOKEN`·`IG_JIPSA_ID` | jipsa_toon 「집사 공감툰」 | 같음 (12-29 대기열에 추가, 비밀값이 들어올 때까지 건너뜀) |

토큰 채널 이름·ID가 대기열 `accounts`와 다르면 멈춘다(엉뚱한 채널 방지). 비밀값이 없는 계정은 로그만 남기고 건너뛴다.
인스타 장기 토큰은 60일 만료 → 50일마다 `GET graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token` (Hermes 월 1회 작업에 둔다).

## 인스타 계정 연결 링크 (2026-12-28)
맥 앞에 없어도 휴대폰에서 토큰을 만드는 길. Worker `news-ig-connect`(`workers/ig-connect.mjs`, `wrangler.ig-connect.jsonc`, 주소 https://news-ig-connect.861106.workers.dev/start). 통합 로그인(비즈니스용 Facebook 로그인, 앱 OIYO Publisher 구성 2258793515017582)으로 로그인 → 공유한 인스타 계정 중 `ALLOWED`에 있는 것만 KV `news-ig-connect`의 `token:<계정>`에 7일 남는다. 맥 작업이 꺼내 `IG_<P>_TOKEN`·`IG_<P>_ID`에 넣고 KV 키를 지운다. 이 토큰은 비즈니스 시스템 사용자 토큰이라 `graph.facebook.com`에서 쓰고(`igBase()`가 토큰 앞글자로 고른다), 만료는 구성이 정한다. 리디렉션 URI `…/callback`은 앱 대시보드에 등록돼 있다. 비밀값 `META_APP_SECRET`은 Worker에만 둔다.

## 손으로
Actions → Social direct publish → Run workflow (`target`, `dry_run`). 로컬 확인: `node scripts/social-direct.mjs youtube --dry-run --max 40 --state /tmp/s.json`.

## 날짜 바꾸기

이미 올린 유튜브 항목도 `dates.youtube`(또는 `time`)만 고쳐 머지하면 된다. 다음 youtube 실행이 예약 공개 시각을 새 날짜로 옮긴다(아직 공개 전인 예약만, videos.update 50 단위).

## 큐에서 빼거나 채널을 옮길 때
이미 예약 업로드된 항목을 큐에서 지우거나 `ytChannel` 을 바꾸면, 다음 실행이 예전 영상을 **비공개로 내린다**(삭제하지 않음, state 에 `withdrawnAt`). 공개가 이미 지난 영상은 건드리지 않는다.

## 하루 업로드 한도
`uploadLimitExceeded` 가 나면 그 채널만 이번 실행에서 멈추고 다른 채널은 계속 올린다. 작업은 실패로 끝나지 않고, 다음 실행(10:10 KST 등)이 이어 올린다.
- 12-21 실측: 미인증 OIYO 채널이 24시간 안에 10개를 올린 뒤 11번째에서 `uploadLimitExceeded`(같은 날 Buffer 업로드도 같은 한도로 실패). 한도는 채널 단위라 스튜디오 수작업 업로드도 같이 센다.
- 그래서 스크립트는 채널마다 최근 24시간 8개(`YT_DAILY_MAX`, 계정별 `dailyMax` 로 바꿈)까지만 올리고 나머지는 다음 실행으로 넘긴다. 남은 2개는 스튜디오 수작업용 여유.
- 막힌 항목의 공개가 30시간 안이면 로그에 「스튜디오 수작업 업로드 검토」가 찍힌다 → 배포 담당이 스튜디오에서 올리고 예약한다.
- 12-22: OIYO 채널 전화 인증 완료(support@ 계정) → `accounts.youtube.oiyo.dailyMax` 20. 다른 채널은 기본 8.

## 품질 게이트 (2026-12-24~)

세운 12-24 「테스트를 통과한 작품만 내놓는다」. 게시일이 **2027-01-01 이후**인 항목은 `quality: {"verdict": "pass", "score": 85 이상, "ref": "<quality-scores.jsonl 시각>"}`이 있어야 올린다. 없으면 올리지 않고 실행 로그에 「품질 게이트 보류」로 남긴다. 이미 올린 항목은 건드리지 않는다. 채점은 company-brain `scripts/quality-gate.py score`, 기준표 `projects/company-brain/quality-gate/rubrics.json`.

## 올린 유튜브 영상의 제목·설명만 바꾸기 (metaRev)

대기열 항목의 글을 고치고 `"metaRev": 2`(다음엔 3)를 넣으면, 다음 유튜브 실행이 제목·설명·태그만 바꾼다. 영상과 공개 시각은 그대로다. OIYO 말고 다른 채널은 토큰 권한이 없어 스튜디오에서 손으로 고친다.

## 예약해 둔 유튜브 영상을 새 파일로 바꾸기 (rev)

대기열 항목에 `"rev": 2`(다음엔 3)를 넣으면, 옛 영상이 아직 공개 전일 때 **옛 예약을 먼저 풀어 비공개로 내리고** 같은 날짜로 새 파일을 올린다. 옛 판은 상태 파일에 `<slug>#rev1@<채널>`로 남는다. OIYO 말고 다른 채널은 토큰 권한이 없어 자동으로 못 내린다. 그러면 새 판을 올리지 않고 GitHub 이슈 「유튜브 옛 예약을 스튜디오에서 내려야 해요」를 연다. **배포 담당이 스튜디오에서 옛 판을 비공개로 바꾸면** 다음 유튜브 실행이 확인하고 새 판을 올린다. 그대로 두면 옛 판 하나만 공개된다.

### 연습 편 (2026-12-25~)

세운 12-25 「올릴 수 있는 건 다 올리고 만들면서 연습」. 채점 기록이 없는 옛 재고는 `practice: "<승인 메시지 id>"`가 있으면 1월 1일 이후에도 올린다. `quality`가 미달이면 `practice`가 있어도 막는다. 새로 만드는 편에는 쓰지 않는다(채점받고 `quality`를 넣는다).

`hook`(선택)은 첫 3초 문구의 종류다: `질문`(묻는 말) · `숫자`(금액·개수를 앞세움) · `상황`(장면·이야기). 새로 만드는 편에 적으면 주간 성적표가 종류별 조회를 비교한다. 안 적으면 제목으로 어림한다. 비교 방법은 company-brain `scripts/reel_formats.py`.

인스타는 실행 한 번에 계정마다 한 편이라, 하루 여러 편이면 게시 시각마다 도는 실행이 이른 것부터 하나씩 올린다. 빠지면 매시간 cron과 유튜브·스레드 실행이 따라잡고, 2시간 넘게 밀리면 GitHub 이슈가 열렸다가 다 올라가면 닫힌다. 올리기 전에 인스타 최근 30개와 글을 비교해 이미 있으면 기록만 채운다(두 번 게시 방지).

## 재생목록

유튜브 업로드 뒤마다 `scripts/youtube-playlists.mjs`가 `social/playlists.json` 규칙(대기열 slug·영상 제목)으로 시리즈별 재생목록을 만들고 빠진 영상을 넣어요. 쇼츠와 롱폼을 함께 묶어요. 새 시리즈는 규칙 한 줄을 더하면 돼요. 어디에도 안 맞는 영상은 로그 「시리즈 없음」에 나와요. 쓰기에는 `youtube` 또는 `youtube.force-ssl` 범위 토큰이 필요해요(12-25 기준 OIYO만 있음, 나머지는 스튜디오에서).

## 스레드 (Threads, 2026-12-26)

기안서 ① 「돈·혜택 한 줄」(세운 12-26 「나머지는 괜찮네요」). 계정은 인스타 oiyo_net에 붙는 스레드 프로필 @oiyo_net. Buffer는 X 전용이라 쓰지 않는다.

- 대기열 `social/threads-queue.json`(영상 대기열과 따로). 항목: `slug, dates.threads, times.threads(기본 19:00), text(500자, 이모지는 UTF-8 바이트), reply(첫 댓글: 우리 도구 링크 + 공식 원문 + 창구 전화), image(공개 https, 있으면 IMAGE 글) + alt(대체 텍스트, 필수), link(그림 없는 글만 link_attachment), topic(주제 태그 1개), card, quality, utm_campaign`. 본문·댓글의 *.oiyo.net 링크에는 `utm_source=threads`가 자동으로 붙는다.
- 게시: `node scripts/social-direct.mjs threads` → 게시 시각이 지난 항목을 계정마다 실행 한 번에 하나(컨테이너 → 30초 대기 → threads_publish → 댓글). **36시간 넘게 늦은 항목은 올리지 않는다**(「이번 주 마감」 글이 늦게 나가지 않게). 날짜를 고쳐 다시 넣는다. 품질 게이트·state는 영상과 같다(`state.threads`).
- 시각: 맥 Hermes가 08:10·12:40·20:10 KST에 `gh workflow run social-direct.yml -R yuli3/news-oiyo -f target=threads`. 20:40 KST cron은 대비용. 푸시로는 돌지 않는다.
- 카드 그림: 항목의 `card` 칸 → `node scripts/threads-cards.mjs --fonts <pretendard dist/web/static/woff2>` → `social/media/threads/<slug>.png`(1080×1350, OIYO 통장 결). 그림을 고치면 같은 이름으로 다시 그려도 된다(아직 안 올린 글만). 올린 글의 그림은 바꾸지 않는다.
- 비밀값: `TH_OIYO_TOKEN`(장기 토큰 60일) · `TH_OIYO_ID`(스레드 사용자 ID). 받는 법: Meta 개발자 앱(인스타 앱과 같은 앱) → 사용 사례 「Threads API 이용」 추가(threads_basic, threads_content_publish) → 앱 역할에 @oiyo_net을 Threads 테스터로 초대 → 스레드 앱 설정 → 계정 → 웹사이트 권한에서 수락 → 토큰 생성기에서 단기 토큰 → `GET graph.threads.net/access_token?grant_type=th_exchange_token`으로 장기 토큰. 맥 `~/.config/oiyo/threads-oiyo.json`에도 같은 값(`access_token`, `user_id`). 우리 계정에만 올리므로 앱 검수(advanced access)는 필요 없다.
- 갱신: 맥 Hermes 월 1회 `scripts/threads-token-refresh.sh`(파일과 Actions 비밀값을 같이 바꿈, 값은 찍지 않음).
- 확인: `node scripts/social-direct.mjs check`가 스레드 토큰의 계정 이름과 24시간 게시 수(250 한도)를 찍는다. 미리보기 `node scripts/social-direct.mjs threads --dry-run --state /tmp/s.json`.
- 근거: [Threads 게시 공식 문서](https://developers.facebook.com/docs/threads/posts) — 500자, 서로 다른 링크 5개(2025-12-22부터 넘으면 실패), 주제 태그 1~50자(마침표·& 금지), 24시간 250개.
