---
id: trend-15ab712fb6ecb21c
title: "GLM-5.4 - Z.ai의 첫 루프 트랜스포머 기반 플래그십 모델 가중치 공개"
titleKo: "GLM-5.4 - Z.ai의 첫 루프 트랜스포머 기반 플래그십 모델 가중치 공개"
sourceUrl: https://huggingface.co/zai-org/GLM-5.4
summary: "Z.ai가 루프 트랜스포머 구조로 만든 첫 플래그십 모델 GLM-5.4의 가중치를 Hugging Face에 올렸어요. 파라미터는 754B이고 2T~3T급 모델에 견줄 지능을 내세워요. vLLM·SGLang 등으로 돌릴 수 있지만 모델 카드에 벤치마크 수치는 없어요."
translationStatus: full
sourceShort: true
translatedBy: "Claude"
translatedAt: 2026-12-24
---

Hugging Face 모델 카드를 끝까지 읽고 정리했어요. 카드 자체가 짧아 담긴 내용만 옮겼어요.

### 모델 개요
- GLM-5.4는 Z.ai가 「루프 트랜스포머(Loop Transformer)」 구조로 만든 첫 플래그십 모델이에요. 모델 유형 태그는 `glm_loop`예요.
- 카드에는 구조도가 있지만, 루프가 어떻게 동작하는지 글로 된 설명은 없어요.
- Safetensors 정보 기준 파라미터는 754B이고, BF16·F8_E4M3·F32 텐서를 써요. 소개문은 2T~3T 파라미터 모델에 견줄 만한 지능이라고 주장해요.
- Z.ai는 이 모델을 「일반화된 코딩(Generalized Coding)」의 출발점으로 소개해요. 코드를 더 넓은 작업의 기반으로 삼겠다는 뜻이에요.

### 실행 방법
- SGLang, vLLM, TokenSpeed, Hugging Face Transformers를 지원하고, vLLM·SGLang 실행 명령과 Docker Model Runner 명령 예시가 있어요.
- llama.cpp·Ollama·LM Studio용 양자화 버전도 있어요.

### 카드에 없는 것
- 벤치마크 점수와 컨텍스트 길이는 적혀 있지 않고, 자세한 내용은 Z.ai 블로그로 안내해요.
- 라이선스는 「other」로만 표시돼 있어요.
- 참고 문헌으로 GLM-5 기술 보고서(arXiv 2602.15763)를 인용해요.
