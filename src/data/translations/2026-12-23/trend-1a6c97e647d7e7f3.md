---
id: trend-1a6c97e647d7e7f3
title: "Not cool Claude, I'm just trying to audit the security of my own website"
titleKo: "내 웹사이트 보안 점검을 하려는데 Claude가 도와주지 않았어요"
sourceUrl: https://www.comentr.com/aiml/01MAE52ZVHW781P059B8JC3B27
summary: "Ian이 자기 웹사이트 보안 점검에 Claude를 쓰려다 막혔다는 글을 올렸어요. 테스트로 버그를 증명하게 하는 TDD 방식이 원인인지 물었고, 보안 작업용 접근 신청서를 냈다가 얼굴 스캔과 신분증 확인을 거쳐 승인됐다고 전했어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-23
---

comentr 글과 댓글 4개를 모두 읽고 정리했어요. 원글 제목은 "Not cool Claude, I'm just trying to audit the security of my own website"예요. 원문에는 XSS나 ‘Defense Access’라는 이름이 나오지 않아서 그 부분은 빼고 옮겼어요.

### 원글
- 작성자 Ian은 자기 웹사이트의 보안을 점검하려고 Claude를 썼는데 도와주지 않았다고 했어요.
- 그래서 어떻게 하면 접근 권한을 받을 수 있는지 알아봤다고 해요.

### 다른 이용자의 의견
- vanyle은 Claude가 취약한 코드는 짚어 주지만, 익스플로잇 스크립트를 만들어 달라고 하지 않는 한에서라고 했어요.
- 웹사이트 소스 코드를 로컬에 갖고 있으면 사이트 주인이라는 점을 Claude가 더 믿을 수도 있다고 덧붙였어요.

### TDD 방식이 원인일까
- Ian은 자신이 쓴 TDD 방식이 원인일 수 있는지 물었어요.
- 이 방식은 기본적으로 적대적이에요. 먼저 버그를 테스트 코드로 증명하게 하고, 그다음 버그를 고친 뒤 테스트를 다시 돌려 고쳐졌는지 확인해요.
- LLM이 무언가가 버그라고 끝까지 우기다가 막상 테스트로 증명하지 못한 일이 자주 있어서 이렇게 한다고 설명했어요.

### 접근 신청과 승인
- gloom은 신청해 보고 솔직한 이유를 적으면 받을 수도 있다며, Claude가 신청서 작성도 분명히 도와줄 거라고 했어요.
- Ian은 처음엔 망설였어요. 사이트 문구가 마치 Mythos 수준 접근을 신청하는 것처럼 들렸기 때문이에요.
- 신청서에는 "직원이 Claude로 고객을 위한 보안 작업을 하고, 고객은 직원이 검토한 완성 결과물만 받는다"는 식의 문구가 있었다고 해요. Ian은 자신이 팀도 회사도 아닌, 이 사이트를 혼자 만드는 한 사람이라고 했어요.
- 결국 신청했고, 얼굴 스캔과 신분증 확인을 거쳐야 했는데 마음에 들지 않았다고 했어요. 그 뒤 승인됐다고 전했어요.
