---
id: trend-b32fb3d6684fbf1f
title: "Show HN: Tracking HN sentiment on AI labs and their models"
titleKo: "Show HN: AI 연구소와 모델에 대한 HN 여론 추적"
sourceUrl: https://www.adriankrebs.ch/hn-lab-sentiment
summary: "Adrian Krebs가 Hacker News 댓글을 분류해 AI 연구소와 모델별 여론을 추적하는 페이지를 만들었어요. 2026년 12월 Anthropic은 -34, OpenAI는 -33으로 연구소 여론은 대체로 부정적이고, Mistral 5·DeepSeek V4.1 Flash 1214 같은 모델은 높은 점수를 받았어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-24
---

원문 페이지를 끝까지 읽고 정리했어요.

### 만든 이유와 방법
- 작성자 Adrian Krebs는 최근 Anthropic에 대한 여론 변화를 수치로 확인하고 싶어 간단한 분류기를 만들었다고 해요(2026년 12월 23일 게시).
- 댓글은 Hacker News API(Algolia)에서 가져와 Jev(typesafe.ai)로 분류했어요. 약 100개를 직접 라벨링해 비교했더니 92%가 일치했어요.
- 순점수(net)는 긍정 비율에서 부정 비율을 뺀 값이에요. 연구소 점수는 회사 자체에 대한 평가이고, 모델 점수는 출시 후 45일 동안 모델이 얼마나 좋은지에 대한 평가예요.
- 연구소별로 매달 최대 1,500개(2025년 이전은 400개) 댓글을 무작위로 뽑고, 중립 댓글도 포함해요. 「Google」이나 「Meta」만 언급한 댓글은 빼고 Gemini·Llama 같은 제품 이름이 있어야 집계해요.

### 연구소 여론
- 2026년 12월 기준 OpenAI -33, Anthropic -34, Google -14, xAI -16, Meta -9, Kimi/GLM/MiniMax -6, Qwen -2, Mistral 0, DeepSeek +4예요.
- OpenAI는 2026년 내내 -21(1월)에서 -40(9월) 사이로 꾸준히 부정적이었어요.
- Anthropic은 2026년 1~3월 -10, -9, -7이었다가 4월 -20으로 떨어졌고, 12월에는 -34로 OpenAI보다 낮아졌어요.

### 모델별 여론(최근 출시 순)
- Kimi K3.2 Flash: +20(평가 5개), 12월 22일 출시
- Claude Sonnet 5.6: +44(23개), 이전 모델보다 +10
- Claude Opus 5.6: -10(150개), 부정 47%·긍정 37%, 이전 모델보다 -57
- Meta Muse Glimmer 1.5: +50(56개), Gemini Helium: +45(53개)
- Mistral 5: +68(96개), DeepSeek V4.1 Flash 1214: +66(177개)
- GPT-6.3 Astra: +42(382개), 이전 모델보다 +44
- MiniMax M4 +33, Amazon Ergo +24, GLM-5.4 -10, Gemini 4 Neon +60(570개), GPT-6.2 -2, Qwen4 +51
- 표에는 약 90개 모델이 있고, 가장 낮은 축에는 Claude Opus 5(-30, 896개)와 GPT-6 Sol(-20)이 있어요.

### 출시 후 변화
- 연구소별 최신 모델의 출시 후 6개월 점수 변화를 따로 보여 줘요. 32개 중 20개가 출시 때보다 최근 점수가 낮다고 해요.
