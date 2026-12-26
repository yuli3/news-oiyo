# 「OIYO 테크픽」 기술 소개 쇼츠 (2026-12-01)

깃허브 저장소·에이전트 스킬·MCP 하나를 48초 안팎 세로 쇼츠로 소개한다. 계획·레퍼런스 분석은
company-brain `projects/social/plans/tech-shorts-channel-2026-12-01.md`, 수익원 상태는 company-brain
`projects/ops-dashboard/products.json`의 `techshorts` 줄.

## 한 편 쓰기 (에이전트)

1. 고르기: 그날 `src/data/news.json`의 「오늘의 저장소」(GitHub Trending)·AI 위클리·OIYO 자체 스킬/MCP 중
   **클로드 코드·코덱스 쓰는 사람이 오늘 바로 깔아 볼 수 있는 것** 하나. 같은 저장소는 30일 안에 다시 안 한다.
2. README를 직접 읽고 `src/data/tech-picks/<YYYY-MM-DD>-<slug>.json`을 쓴다(예: `2026-12-01-superpowers.json`).
   - `hook` 30자 안: "누가 무엇을 얻나". `hookEm`은 강조할 말(훅 안 글자).
   - `steps` 2~4개: README에 있는 것만. `say`는 소리 내어 읽을 짧은 문장(장면 7.5초).
   - `install.cmd`: README 설치 안내 그대로.
   - `caveat` 필수: 한계·비용·주의 하나. 과장 문구(미친·충격·불법·끝났다·ㄷㄷ·치트키…)는 검사기가 막는다.
   - `repo.stars` 등은 대략 넣어도 된다. Actions가 렌더 직전에 GitHub API로 다시 읽어 바꾼다(`scripts/refresh-tech-pick-facts.mjs`).
   - `repo.nameKo`: 이름 읽는 법(나레이션용).
3. `npm test` → PR → CI 초록이면 머지. 머지되면 워크플로가 렌더한다.

### 「직접 재 봤다」 (kind `test`, 2026-12-23)

이미 구독 중인 도구로 직접 잰 결과. 먼저 news.oiyo.net 에 과제·정답·회차별 결과를 실은 기사를 올리고, 편에는 `test`(task·subjects·date·url)와
`tip`(따라 할 한 줄), `steps[].bars`(name·ok·of 막대)를 쓴다. 비교 대상인 AI 가 채점했으면 `caveat` 에 밝힌다. 예: `2026-12-26-ai-bakery-test.json`.

## 「새 모델 첫날」 편 (kind `launch`, 2026-12-23)

세운 12-23 카드 「이벤트 방식으로 바꾸기」: 테크픽은 정해진 요일보다 새 AI 모델이 나온 날에 낸다.
감지는 company-brain `projects/ai-workenv/runbooks/new-model-routine.md`의 새 모델 루틴이 하고, 예약 작업이 하루 2번(07:43·13:43 KST) 확인한다.

- `model` {name, nameKo, company, released, announcement(공식 발표 https), docs?}, `test` {ranAt, where, label?, also?, say?}.
- 발표 뒤 2일 안에만. `steps`에 tag 「직접 해 봄」 하나 이상, `sources` 첫 줄은 공식 발표. 소문·유출 낱말은 검사기가 막는다.
- 숫자는 우리가 잰 것만. 직접 돌려볼 수 없는 모델은 첫날 편을 만들지 않고 루틴 2회차(3~10일 뒤 사례)로 넘긴다.
- 하루 최대 1편. 월요일 「대담 한 줄」은 지난 7일 안에 새 모델 편이 없을 때만 낸다.
- 목소리 relay가 당일 편만 읽으니 그날 20:05 KST 전에 머지한다.

## 파이프라인

```
src/data/tech-picks/<id>.json  (main 에 머지)
  → .github/workflows/tech-picks-shorts.yml
      refresh-tech-pick-facts.mjs  (별·라이선스·언어 다시 읽기, 보관/없는 저장소면 멈춤)
      render-tech-pick-short.mjs   (글자 카드 → Playwright → ffmpeg, music.py 배경음 + 맥이 만든 Qwen3-TTS 나레이션(voice-relay))
  → 봇 브랜치 tech-picks-shorts: <id>.mp4·<id>.json·latest.json (최근 14편)
  → 게시: latest.json 의 videoUrl·youtube·instagram 문구
```

장면: 훅 4초 → 저장소 카드 7 → 단계마다 7.5 → 설치 7 → 솔직 한 줄 6.5 → 끝 4.5 (단계 3개 48초, 4개 55초).
로컬: `NODE_PATH=$(npm root -g) node scripts/render-tech-pick-short.mjs --id <id> --out /tmp/tp`.
나레이션은 맥 Qwen3-TTS(CustomVoice Sohee)가 `scripts/voice/mac-relay.mjs` 로 voice-relay 브랜치에 먼저 만들고, 새로 만들면 이 워크플로를 다시 돌린다(맥은 그날 날짜 편만 읽는다).
목소리가 없으면 올리지 않는다(`scripts/tech-pick-voice-gate.mjs`): 머지 직후 실행은 기다리고, 다시 돌린 실행에도 없으면 실패한다. 20:40 KST 점검이 오늘·어제 편이 안 올라갔으면 실패로 알린다. 날짜가 지난 편은 맥이 읽지 않으니 편 날짜를 오늘로 바꿔 다시 머지한다.

## 게시

- 12-01 세운 결정: 새 유튜브 채널 「OIYO 테크픽」에 **직접 업로드(무료)**. 경제 속보와 같은 OAuth 앱(`YT_CLIENT_ID`·`YT_CLIENT_SECRET`)을
  쓰고, 새 채널로 로그인해 받은 갱신 토큰만 비밀값 `YT_TECH_REFRESH_TOKEN`, 채널은 토큰 채널 이름이 「OIYO 테크픽」인지로
  확인한다(변수 `YT_TECH_CHANNEL_ID`는 선택). 이름이 다르면 올리지 않는다. 토큰 받는 법은 `docs/econ-shorts-youtube.md`와 같다(OAuth Playground, 계정만 새 채널).
- 구글 API 심사 전에는 비공개로 올라간다. 통과하면 변수 `YT_TECH_PRIVACY=public`. 인스타그램은 나중에 붙인다.
- 첫 공개 게시는 세운님 확인 뒤. 이후 하루 1편.
- 화면은 OIYO 글자 카드만. 남의 영상·이미지·인터뷰 클립은 쓰지 않는다(`media` 칸 금지).
- 유튜브: 제목 `<훅> | <저장소 이름> #shorts`, categoryId 28, AI 음성이면 containsSyntheticMedia=true.
