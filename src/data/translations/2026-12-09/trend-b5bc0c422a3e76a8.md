---
id: trend-b5bc0c422a3e76a8
title: "vinta/awesome-python"
titleKo: "Awesome Python: 최고의 Python 프레임워크·라이브러리·도구를 고른 주관적 안내서"
sourceUrl: https://github.com/vinta/awesome-python
summary: "Awesome Python은 Python 프레임워크·라이브러리·도구를 분야별로 골라 소개하는 큐레이션 목록이에요. AI·에이전트부터 웹, 데이터, DevOps, 보안까지 범주를 나눴고, 맨 앞 AI 섹션에는 에이전트 스킬·MCP·LLM 서빙 도구가 실려 있어요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-09
---
README가 아주 긴 목록이라 앞부분(소개·범주 목차, AI & ML 섹션과 NLP 섹션 일부)까지만 읽고 정리했어요.

### 어떤 저장소인가요

Awesome Python은 스스로를 "최고의 Python 프레임워크, 라이브러리, 도구에 대한 주관적인(opinionated) 안내서"라고 소개해요. 웹사이트에서 프로젝트를 검색·필터링할 수도 있어요. 스폰서 안내에는 이 저장소가 GitHub에서 별이 열 번째로 많은 저장소라고 적혀 있고, 스폰서 자리는 월 99달러부터라고 해요.

### 범주 구성

목차는 큰 묶음 아래 세부 범주로 나뉘어요.

- **AI & ML**: AI와 에이전트, 딥러닝, 머신러닝, 자연어 처리, 컴퓨터 비전, 추천 시스템
- **웹 개발**: 웹 프레임워크, 웹 API, 서버, WebSocket, 템플릿 엔진, 인증, 관리자 패널, CMS, 정적 사이트 생성기 등
- **HTTP·스크래핑**, **데이터베이스·저장소**, **데이터·과학**(분석, ETL, 검증, 시각화, 양자 컴퓨팅 등)
- **개발 도구**, **DevOps**(분산 컴퓨팅, 작업 큐, 로깅 등), **CLI·GUI**, **텍스트·문서**, **미디어**
- **Python 언어**(구현체, 함수형·비동기 프로그래밍, 날짜·시간), **Python 툴체인**(환경·패키지 관리, 배포)
- **보안**(암호화, 침투 테스트, 공급망 보안, 웹 보안), **기타**

### AI와 에이전트 섹션

맨 앞 섹션은 AI 애플리케이션, LLM 통합, 자율 에이전트용 라이브러리를 모아요.

- **에이전트 스킬**: django-ai-plugins, scientific-agent-skills, sentry-skills, trailofbits-skills 등
- **오케스트레이션**: langchain, langgraph, pydantic-ai, crewai
- **벤더 에이전트 SDK**: claude-agent-sdk, openai-agents, google-adk
- **MCP**: 공식 Python SDK `mcp`와 `fastmcp`
- **데이터 계층**: instructor, llama-index, mem0 등
- **로컬 추론·서빙**: ollama, llama-cpp-python, mlx-lm, vllm, sglang
- **파인튜닝**: peft, trl, unsloth, axolotl
- **음성**: faster-whisper(openai-whisper보다 최대 4배 빠르다고 소개), openai-whisper, gTTS, funasr

### 딥러닝·머신러닝·NLP

딥러닝에는 pytorch, jax, keras, tensorflow와 강화학습용 gymnasium, stable-baselines3가 있어요. 머신러닝에는 scikit-learn, xgboost·lightgbm·catboost, 시계열 예측용 prophet·sktime·timesfm, 하이퍼파라미터 최적화용 optuna, 실험 추적용 mlflow가 실려 있어요. NLP에는 nltk, spacy, gensim, stanza와 중국어용 jieba, pypinyin, OpenCC 등이 있어요.
