---
id: trend-60bafcbb7c6e1f42
title: "AI software factories still need human help, says Sonar CEO Tariq Shaukat"
titleKo: "Sonar CEO 타리크 샤우캇 \"AI 소프트웨어 공장에도 여전히 사람 손이 필요하다\""
sourceUrl: https://techcrunch.com/2026/12/02/ai-software-factories-still-need-human-help-says-sonar-ceo-tariq-shaukat
summary: "Sonar CEO 타리크 샤우캇이 AI Dev 콘퍼런스에서, 코드는 넘쳐나지만 그 코드에 대한 확신은 부족하다고 말했어요. 같은 코드베이스를 Claude Code로 검사할 때마다 찾은 문제 수가 40, 11, 18개로 달랐다며 사람의 맥락과 검증 역할을 강조했어요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-03
---
원문은 웹 읽기 도구를 거쳐 정리된 형태로 읽어 전문을 한 줄씩 대조하지는 못했어요. 그래서 원문에서 확인한 내용만 옮겼어요.

### 배경
TechCrunch의 Russell Brandom이 DeepLearning.ai가 뉴욕에서 연 AI Dev 콘퍼런스에서 전한 기사예요. 행사 내내 AI가 만든 코드의 신뢰성이 반복된 주제였어요. 전 Google Cloud 사장이자 Sonar CEO인 Tariq Shaukat은 이제 코드는 넘쳐나지만 그 코드에 대한 확신은 부족하다고 말해요.

### 핵심 주장
- **어려운 건 검증이에요.** 데모는 깨끗한 환경에서 AI 코딩을 보여 주지만, "코드 백만 줄, 코드베이스 전체를 검증하는 건 훨씬, 훨씬 어려운 일"이라고 해요.
- **AI 판정은 일관되지 않아요.** 같은 코드베이스에 Claude Code를 돌렸더니 처음엔 문제 40개를 찾았고, 다시 돌리니 11개, 또 돌리니 18개를 찾았다고 해요.
- **에이전트를 더 붙인다고 해결되지 않아요.** 에이전트를 검사하는 에이전트를 추가하면 토큰과 시간이 더 들고 늘 문제를 풀지도 못한다고 해요. 대신 좋은 결과가 어떤 모습인지 에이전트에게 가르치고, 사람의 전문성을 하니스에 담으라고 권해요.

### 위험도에 따른 자동화
위험이 낮은 부분은 완전 자동화("dark factory")할 수 있지만, 규제받는 코드는 사람 검토가 필요한 "light factory"여야 한다고 해요. Sonar는 사람이 모든 줄을 확인하지는 않되 작업을 감독하는 "dim factories"라는 말을 써요. 확신은 증거에서 나온다며, 세탁기를 매번 확인하지 않고 결과가 달라질 때 확인하는 것에 비유해요.

### 사람의 역할
사람은 무엇을 만들지, "좋음"과 "완료"가 무엇인지, 결과를 어떻게 검증할지를 정해요. 에이전트는 가장 짧은 길을 택하는 경향이 있어서, 기존 아키텍처에 맞게 작업하도록 챙기는 것도 사람 몫이에요. Shaukat은 개발자가 코드는 거의 쓰지 않게 되겠지만, 특히 미션 크리티컬한 애플리케이션에서는 맥락 제공, 검증, 리뷰에 여전히 필수일 거라고 봐요. 그는 "적어도 가까운 미래에는 코딩 에이전트가 올바른 정보와 맥락을 갖도록 하는 데 사람의 역할이 크다"고 말했어요.
