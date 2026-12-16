---
id: trend-d2d2810ce5b97c0e
title: "Pushing the frontier of natural conversations with Gemini Live 1 and Gemini Live Duplex 1"
titleKo: "Gemini Live 1과 Gemini Live Duplex 1로 자연스러운 대화의 한계를 넓혀요"
sourceUrl: https://deepmind.google/blog/introducing-gemini-live-duplex-1-and-gemini-live-1
summary: "구글이 보고 듣고 말하기를 동시에 하는 첫 풀듀플렉스 모델 Gemini Live Duplex 1과, 70개 이상 언어·2,000개 이상 음성을 지원하는 실시간 음성 에이전트 모델 Gemini Live 1을 공개했어요. AI Studio와 Gemini API에서 쓸 수 있어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

구글 블로그 글(2026년 12월 16일) 전문을 읽고 정리했어요. 글쓴이는 Google DeepMind의 Slav Petrov(연구 부사장)와 Tara Sainath(Distinguished Research Scientist)예요.

### 발표 내용
구글이 오디오·비디오 대화 모델 두 가지를 공개했어요. Gemini Live Duplex 1은 보고, 듣고, 말하기를 동시에 하는 구글의 첫 풀듀플렉스 모델이고, Gemini Live 1은 전 세계 규모 서비스를 위한 실시간 대화 엔진 업그레이드판이에요. 두 모델 모두 Gemini 4 Live 모델을 공통 기반으로 해요.

### 벤치마크 성과
- Artificial Analysis Speech-to-Speech Index에서 Gemini Live Duplex 1이 전체 1위, Gemini Live 1이 3위를 했어요.
- Hume Real World VoiceEQ 리더보드에서도 두 모델이 선두라고 밝혔어요(본문에 점수는 없어요).
- 두 모델 모두 암묵적 컨텍스트 캐싱을 지원하고, 캐시된 입력 토큰은 95% 할인돼요.

### Gemini Live Duplex 1: 대화의 흐름을 함께 나눠요
- 사용자가 말을 끊거나 멈춰도 자연스럽게 이어 가고, "mm-hmm" 같은 맞장구를 치며, 필요하면 먼저 끼어들어 의견을 내요. 비평과 토론 예시가 소개됐어요.
- Full-Duplex-Bench v1.5에서 사용자 끼어들기, 맞장구, 배경 음성, 옆 대화 4개 과제 평균 88.4%로 1위를 했어요.
- 말하는 동안에도 영상을 계속 봐요. 오디오·비디오·음성이 세 갈래 병렬 스트림으로 돌아가요. 해적선 스케치나 아이작 뉴턴 그림 맞히기 예시가 나와요.
- 실시간 오디오·비디오 모델용 새 벤치마크 LiveAV-Bench도 내놨어요. 차례 주고받기, 끼어들기 처리, 시각 질의응답, 화면 이해, 시각적 환각을 다루고, 연구 논문이 함께 공개됐어요.
- 주로 영어에 최적화돼 있고 2,000개 이상 음성을 지원해요.

### Gemini Live 1: 음성 에이전트 확장
- 음성 품질이 구글의 텍스트 음성 변환(TTS) 모델과 비슷한 수준이 됐어요.
- 여러 단계 함수 호출 중에도 자연스럽게 상황을 말로 안내해요.
- 다국어 작업 완료 능력이 좋아져 Tau-Bench 3.0 Voice 작업 완료율이 이전 모델의 79.2%에서 88.0%로 올랐어요.
- 70개 이상 언어와 2,000개 이상 음성을 지원해요.

### Gemini 앱
Gemini 앱의 Gemini Live도 Gemini Live 1로 업데이트돼요. 보여 준 것에 대해 행동하거나 통화를 끊은 뒤에도 일을 마무리하는 비동기 작업이 가능해지고, 모바일에 순차 배포 중이에요.

### 안전
연속 대화에 맞게 안전 평가와 가드레일을 조정했어요. 모든 오디오 스트림에 들리지 않는 SynthID 워터마크를 넣고, 두 모델의 모델 카드도 공개했어요.

### 시작하기
- Gemini Live Duplex 1: Google AI Studio와 Live Interactions API(모델 ID `gemini-live-duplex-1`)에서 쓸 수 있고, 비동기 도구 호출과 Google 검색 그라운딩을 지원해요.
- Gemini Live 1: Google AI Studio와 Gemini API(모델 ID `gemini-live-1`)에서 쓸 수 있어요. 개발자 문서, 모델 비교 가이드, 가격 정보가 연결돼 있어요.
- Agora, Fishjam, LiveKit, Pipecat, Stream Agents, Vercel 같은 개발 플랫폼과 연동돼요.
- 기능과 제공 범위는 지역·기기에 따라 다르고 일부는 구독이 필요하며, 18세 이상 대상이에요.
