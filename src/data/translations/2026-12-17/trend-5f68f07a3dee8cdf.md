---
id: trend-5f68f07a3dee8cdf
title: "Gemini Live 1 and Gemini Live Duplex 1"
titleKo: "구글, 보고 듣고 동시에 말하는 실시간 대화 모델 Gemini Live 1·Live Duplex 1 공개"
sourceUrl: https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1
summary: "구글이 실시간 음성·영상 대화 모델 Gemini Live 1과 Gemini Live Duplex 1을 공개했어요. Duplex 1은 보고 듣고 말하기를 동시에 하는 첫 풀듀플렉스 모델이고, Live 1은 70개 넘는 언어와 2000개 넘는 음성을 지원하는 상용 음성 에이전트용 모델이에요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

구글 블로그(2026년 12월 16일) 글 전체를 읽고 정리했어요.

### 두 모델의 역할

두 모델 모두 Gemini 4 Live를 개선한 공통 기반 위에 만들어졌고, 더 따뜻하고 자연스러운 목소리와 실시간 영상·화면 이해를 갖췄어요.

- **Gemini Live 1**: 대규모 음성 에이전트용 상용 모델이에요. 70개 넘는 언어와 2000개 넘는 음성을 지원하고, 다국어 작업 수행과 여러 단계 도구 호출 중의 말 이어가기가 좋아졌어요.
- **Gemini Live Duplex 1**: 구글의 첫 풀듀플렉스 모델로, 차례를 기다리지 않고 보고 듣고 말하기를 동시에 해요. 주로 영어에 맞춰져 있고 역시 2000개 넘는 음성을 지원해요.

두 모델 모두 Google AI Studio와 Live Interactions API에서 바로 쓸 수 있고, Live 1은 Gemini 앱 모바일 Gemini Live에도 들어갔어요.

### 성능

Artificial Analysis 음성 대화 지수에서 Duplex 1이 종합 1위, Live 1이 3위에 올랐어요. 두 모델 모두 까다로운 조건에서 대화 품질을 재는 Hume의 Real World VoiceEQ 순위에서도 앞섰어요. 캐시된 입력 토큰은 95% 할인돼 긴 음성 세션 비용을 줄일 수 있어요.

### Duplex 1이 다른 점

기존 음성 AI는 말을 끝내고 답을 기다리는 방식이라, 중간에 "응" 같은 맞장구만 쳐도 말이 끊기곤 했어요. Duplex 1은 다음처럼 대화를 함께 나눠 가져요.

- 사용자가 생각을 소리 내 말하거나 문장 중간에 멈춰도 흐름을 잃지 않아요.
- 듣는 동안 "음", "맞아요" 같은 짧은 반응을 보내요.
- 실수를 잡거나 토론에서 반박할 때 먼저 끼어들기도 해요.

끼어들기와 맞장구, 배경 소음 처리를 재는 Full-Duplex-Bench v1.5에서 평균 88.4%로 1위였어요. 말하는 동안에도 카메라 영상을 계속 보기 때문에, 그려지는 해적선 스케치나 사과나무 아래 사람 그림을 보며 실시간으로 추측(아이작 뉴턴)을 바꾸는 시연도 공개했어요. 실시간 음성과 영상을 함께 평가하는 새 벤치마크 LiveAV-Bench도 내놨어요.

### Live 1의 개선점

음성 품질이 구글의 TTS 모델 수준으로 좋아졌고, 도구 호출 중에 "찾아볼게요" 같은 말을 반복하지 않아요. Tau-Bench 3.0 Voice 작업 완수율은 이전 모델 79.2%에서 88.0%로 올랐어요. Gemini 앱에서는 통화를 끊은 뒤에도 일을 마무리하는 등 비동기 작업 처리가 가능해졌어요.

### 안전

맞장구가 해로운 내용을 긍정하는 것처럼 들리지 않도록 평가와 안전장치를 조정했고, 두 모델이 만드는 모든 음성에는 귀에 들리지 않는 SynthID 워터마크가 들어가요.
