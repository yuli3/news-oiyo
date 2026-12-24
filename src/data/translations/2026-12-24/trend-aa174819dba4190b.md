---
id: trend-aa174819dba4190b
title: "Show HN: MesmerTools 무료 TTS 생성기 - 내 기기에서 10가지 목소리로 텍스트 읽기"
titleKo: "Show HN: MesmerTools 무료 TTS 생성기 – 내 기기에서 10가지 목소리로 텍스트 읽기"
sourceUrl: https://mesmer.tools/free-tools/tts-generator
summary: "MesmerTools의 무료 TTS 생성기는 미국·영국식 목소리 10개를 브라우저 안에서만 돌려요. 가입 없이 WAV로 받을 수 있고, Heart v4는 데스크톱 CPU 코어 하나에서 1326배 실시간 속도라고 해요. 같은 목소리를 쓰는 무료 크롬 확장 Onda도 있어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-24
---

원문 도구 페이지를 끝까지 읽고 정리했어요.

### 어떤 도구인가요
- 브라우저에서 돌아가는 무료 텍스트 음성 변환(TTS) 도구예요. 목소리는 10개이고, 가입이 필요 없으며 결과를 WAV로 내려받을 수 있어요.
- 페이지는 「모든 처리가 이 탭 안에서 이뤄져 텍스트가 기기를 떠나지 않는다」고 밝혀요.
- 각 목소리는 처음 고를 때 한 번만 내려받아요.

### 목소리 10개
- 미국·여성: Heart(원조, Kokoro-82M af_heart 기반, 930 kB), Wren(Phonon 내장 목소리), Everly(부드러움), Hadley(차분함)
- 영국·여성: Bryony(따뜻함), Maeve(밝음)
- 미국·남성: Miles(울림 있음), Trevor(활기참)
- 영국·남성: Edwin(또렷함, 5.9 MB), Hugh(온화함)
- Heart와 Edwin을 뺀 나머지는 각각 4.8 MB예요.

### 엔진과 속도
- Heart는 WebAssembly 엔진 「pdn v3」에서 돌아가요. Heart v4 모델은 0.58 MB이고, 압축한 앱 전체는 0.74 MB예요.
- 작성자 벤치마크(데스크톱 i7-14700K 코어 1개) 기준으로 Heart v4는 1326배 실시간, 브라우저에서 Paradee v1.1보다 최대 73배 빠르다고 해요. Heart v3는 약 990배예요.
- 나머지 9개 목소리는 Phonon-31m-en을 쓰고 80배 실시간이에요(Edwin은 55배).
- 작성자 자체 평가(문장 200개)에서 Heart v4는 UTMOS 4.417·WER 5.39%로, Kokoro-82M(4.520·5.67%), Paradee v1.1(4.391·5.85%)과 비교돼요. 새 목소리들은 자연스러움에서 Phonon 원본보다 조금 낮다고 밝혀요(예: Edwin 4.22 대 4.39).

### 데모
- 『이상한 나라의 앨리스』 첫 부분(약 5분 분량)을 읽어 주고, 렌더 시간과 엔진 속도를 보여 줘요.
- 네 목소리가 9줄짜리 라디오극 「The Case of the Last Croissant」를 연기하고, 배역을 바꿔 볼 수 있어요.
- 내 기기에서 여러 Heart 버전과 Paradee v1.1을 겨루는 레이스도 있어요. 첫 실행에 약 26 MB, 선택형 Kokoro-82M 실행에 93 MB를 내려받아요.

### 크롬 확장 Onda와 라이선스
- 무료 크롬 확장 Onda는 같은 10개 목소리로 기사·PDF·구글 문서를 읽어 주고 단어를 하이라이트해요. 계정이 필요 없고 읽는 내용을 업로드하지 않는다고 해요. 지금은 Heart v2를 쓰고 v4 이상은 나중에 적용될 예정이에요.
- 모델은 Apache-2.0이고 Paradee-8M v1.1과 Kokoro-82M에서 파생됐어요. 합성 음성이니 실제 사람처럼 속이는 데 쓰지 말라는 안내도 있어요.
