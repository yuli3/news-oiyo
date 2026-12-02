# 「소문난썰방」 → 유튜브 자동 업로드 설정 (2026-12-01)
n2026-12-03 세운님 결정: 우선 「소문난썰방」 채널에 올린다(영상 인사말·도장·해시태그도 소문난썰방).

화·금 19:00 KST에 GitHub Actions(`.github/workflows/senior-story.yml`)가 `story/uploads.json` 순서대로 한 편씩
낭독·화면을 만들어 세운님의 「소문난썰방」 채널에 **비공개**로 올린다. 올린 편은 `senior-story-log` 브랜치
`uploaded.json`에 적혀 다시 올리지 않는다. 토큰 채널 이름이 「소문난썰방」가 아니면 올리지 않는다.

경제 속보 채널과 같은 구글 OAuth 앱(`oiyo-econ-shorts`)을 쓴다. 새로 필요한 것은 **이 채널로 허용한 갱신 토큰 하나**뿐이다.
전부 브라우저에서 한다(터미널 없음). 토큰은 채팅에 붙이지 말고 GitHub 비밀값 화면에만 넣는다.

## 1. 클라이언트 비밀번호 준비 (2분)
1. https://console.cloud.google.com/apis/credentials (프로젝트 `oiyo-econ-shorts`)
2. OAuth 2.0 클라이언트 ID(경제 속보 업로더) 클릭 → 클라이언트 ID 복사
3. 보안 비밀번호가 안 보이면 **「Add secret」(보안 비밀번호 추가)**로 하나 더 만들고 복사한다.
   기존 비밀번호는 지우지 않는다(경제 속보 업로드가 계속 쓴다). 새로 만든 것도 GitHub에 다시 넣을 필요는 없다.

## 2. 갱신 토큰 받기 (OAuth Playground, 3분)
1. https://developers.google.com/oauthplayground → 오른쪽 위 톱니바퀴 → **Use your own OAuth credentials** → ID·비밀번호 붙여넣기
2. 왼쪽 맨 아래 입력칸에 `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly` → **Authorize APIs**
3. 구글 계정 선택 다음 화면에서 채널을 **「소문난썰방」**로 고른다 (경제 속보 채널 아님) → "확인되지 않은 앱"이면 고급 → 이동 → 허용
4. **Exchange authorization code for tokens** → **Refresh token** 복사

## 3. GitHub에 넣기 (1분)
https://github.com/yuli3/news-oiyo/settings/secrets/actions/new
- Name: `YT_STORY_REFRESH_TOKEN`, Secret: 방금 복사한 Refresh token → Add secret

끝. Claude에게 "넣었어"라고만 하면 첫 편을 올려 확인한다. (선택) Variables 탭 `YT_STORY_CHANNEL_ID`에 채널 ID(UC…)를 넣으면 ID로도 확인한다.

## 공개로 바꾸기
- 구글 API 심사 전에는 API로 올린 영상이 비공개로 잠긴다. 경제 속보 채널용 심사 신청(`docs/econ-shorts-youtube.md` 5번)에
  이 채널도 함께 적는다: "운영자 본인 채널 2개(OIYO 경제 속보, 소문난썰방)에 각자 하루 1편 이하 업로드".
- 심사 전에도 스튜디오에서 직접 「공개」로 바꿀 수 있는지 확인하고, 안 되면 심사를 기다린다.
- 심사 뒤 Variables `YT_STORY_PRIVACY=public`.

## 손으로 돌리기
Actions → Senior story (소문난썰방) → Run workflow
- `episode`: 특정 편(예 `ep003`), 비우면 다음 편
- `dry_run`: 업로드 없이 영상·썸네일을 아티팩트로만

## 새 편 추가
`story/episodes/epNNN-*.md`(대본 규칙은 `story/render/narrate.py` 머리말) + `story/uploads.json`에 제목·설명 한 줄.
테스트(`tests/senior-story.test.ts`)가 창작 안내·AI 음성 안내가 빠진 편을 막는다.
기획·정책 규칙 원본: oiyo-company-brain `projects/content-business/senior-story-channel/README.md`.

## 할당량
업로드 1,600 + 썸네일 50 + 채널 확인 1 단위. 같은 OAuth 앱의 하루 10,000 단위를 경제 속보(1,601)와 나눠 써도 넉넉하다.
썸네일 설정은 채널 전화번호 인증 전이면 실패하지만 영상은 그대로 올라간다.
