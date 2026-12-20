---
id: trend-91351cadcffee85d
title: "Muse Glimmer 1.5"
titleKo: "메타, 로컬에서 돌리는 30B 오픈 모델 Muse Glimmer 1.5 공개"
sourceUrl: https://dev.meta.ai/models/muse-glimmer
summary: "메타가 300억 매개변수 밀집 멀티모달 모델 Muse Glimmer 1.5를 Apache 2.0 오픈 웨이트로 공개했어요. 소비자용 GPU 한 장이나 호환 Mac에서 돌아가며, 같은 크기에서 에이전트·코딩 성능이 가장 좋다고 밝혀요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

메타 개발자 사이트의 Muse Glimmer 1.5 모델 소개 페이지 전문을 읽고 정리했어요. 페이지에서 링크한 별도 소개 블로그 글은 읽지 않았어요.

### 어떤 모델인가요
메타는 Muse Glimmer 1.5를 "지금까지 가장 강력한 로컬 오픈 모델"이라고 소개해요. 300억(30B) 매개변수의 밀집(dense) 멀티모달 언어 모델로, 소비자용 GPU 한 장을 단 PC나 호환되는 Mac에서 돌릴 수 있고, 같은 크기 모델 중 에이전트·코딩 성능이 가장 좋다고 해요.

### 내세우는 특징
- **상시 동작 에이전트용**: 안정적인 도구 호출, 재시작해도 유지되는 상태, 스스로 관리하는 메모리로 몇 시간짜리 세션도 버티게 했다고 해요.
- **화면과 문서 읽기**: 화면에 뜬 내용을 분석하고 연결된 도구로 행동할 수 있어요. 앱을 쓰고 문서에서 중요한 내용을 뽑는 일을 모두 내 기기에서 해요.
- **오픈 웨이트**: Apache 2.0 라이선스로 가중치를 내려받아 미세조정·양자화·배포를 자유롭게 할 수 있어요.

### 벤치마크 (페이지 표 일부)
페이지는 이전 버전 Muse Glimmer 1.0, Inkling 2 Mini, Qwen 3.8-27B, Qwen4-35B-A3B와 비교한 표를 실었어요.
- DeepSWE v1.1: 74.1 (1.0은 4.4, Qwen4-35B-A3B는 63.0)
- Terminal-Bench 4.1-AA: 34.9 (Qwen4-35B-A3B 21.2)
- AA-Briefcase v1.1 Elo: 1,547 (Qwen4-35B-A3B 1,485)
- AutomationBench-AA: 65.0 (Qwen4-35B-A3B 57.9)
- OSWorld v2.1: 32.1 (Qwen 3.8-27B 22.4)
- VideoMME v2: 66.0
- HLE Diamond-AA: 24.7
모든 항목에서 앞선 건 아니에요. ScreenSpot Pro(72.6/83.9)와 일부 항목은 Inkling 2 Mini(76.5/87.7)가 더 높았고, AA-Omniscience v1.1은 -5.9로 Qwen4-35B-A3B(2.0)보다 낮았어요.

### 쓰는 방법
페이지는 프롬프트 가이드(올바른 채팅 템플릿), 양자화, 더 작은 초안 모델을 쓰는 추측 디코딩 안내와 함께 vLLM(OpenAI 호환 API), llama.cpp(CPU·혼합·GPU 실행), ExecuTorch(휴대폰·태블릿·엣지 기기) 배포 문서를 제공해요.
