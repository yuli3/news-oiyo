---
id: trend-546f5dba777c43ed
title: "AI agent cracks HDMI's HDCP 2.x encryption with keys from 303 monitors"
titleKo: "AI 에이전트가 모니터 303개 모델의 키로 HDMI HDCP 2.x 암호를 뚫었어요"
sourceUrl: https://mlq.ai/news/ai-agent-cracks-hdcp-2x-hdmi-encryption-using-private-keys-from-303-monitor-models
summary: "Vector 35의 Xusheng Li가 AI 에이전트로 모니터 303개 모델의 공개 펌웨어 814개에서 HDCP 2.x 개인 키 12개를 찾아내고, FPGA 수신기로 4K Netflix까지 복호화했어요. 키를 폐기하면 정품 모니터가 막혀 DCP가 딜레마에 빠졌어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

MLQ.ai 뉴스룸이 2026년 12월 12일 낸 짧은 기사로, Li의 Binary Ninja 블로그 글과 Tom's Hardware 기사를 출처로 들어요.

### 펌웨어에서 키 추출
- Vector 35의 Xusheng Li는 처음에 모니터가 외부로 통신하는지 확인하려고 ChatGPT를 썼고, 이후 작업은 "AI 에이전트"가 했다고 기사는 설명해요.
- 에이전트는 Samsung, LG, Asus, Gigabyte 등 303개 모델을 아우르는 공개 모니터 펌웨어 814개를 분석해 HDCP 2.x 개인 키 12개를 복구했어요.
- 에이전트는 중고 OnePlus 7 Pro를 약 5.5시간 만에 루팅하고, 알려진 버그로 16바이트 LC128 비밀값을 한 바이트씩 무차별 대입해 찾아냈어요. 같은 비밀값은 나중에 펌웨어 파일 627개에서 다시 나왔어요.

### AI가 만든 FPGA 복호기, 4K Netflix 통과
- 에이전트는 24시간 넘게 들여 AMD/Xilinx ZCU104 보드에 HDCP 2.x 수신기를 새로 작성했어요.
- 키 12개가 모두 검증을 통과했고, 보호된 HDMI 영상을 복호화했어요. Chrome에서 Blender의 Sintel, Safari에서 4K Netflix 스트림이 재생됐어요.
- 실제 테스트에서 시판 Samsung U32J590과 Pixio PX278 Wave가 노출된 펌웨어 키를 쓰고 있음을 확인했어요. Pixio는 문제를 인정하고 펌웨어 다운로드를 내렸어요.

### 최대 303개 모델의 폐기 딜레마
- Li는 해당 디스플레이 제조사와 HDCP 라이선스 기관 Digital Content Protection(DCP)에 보고했어요.
- DCP는 키를 유출한 라이선시에게 최대 100만 달러의 손해배상을 물릴 수 있고, 손상된 수신기 ID를 차단 목록에 올릴 수 있어요. 하지만 공개된 HDCP 2.x 폐기 목록에는 항목이 하나도 없어요.
- 공유 키를 폐기하면 최대 303개 모델의 정품 사용자가 합법적인 4K 재생을 못 하게 될 수 있어요.
- Li는 원시 키를 공개하지 않았어요.
