---
id: trend-04627b08ff1ad2b7
title: "langchain-ai/langchain"
titleKo: "LangChain: 에이전트와 LLM 앱을 만드는 프레임워크"
sourceUrl: https://github.com/langchain-ai/langchain
summary: "LangChain은 에이전트와 LLM 기반 애플리케이션을 만드는 프레임워크예요. 서로 맞물리는 구성 요소와 서드파티 통합을 이어 AI 앱 개발을 단순하게 하고, 기술이 바뀌어도 선택을 유지할 수 있게 돕는다고 소개해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

### LangChain은 무엇인가요
README는 LangChain을 "에이전트 엔지니어링 플랫폼"이라고 소개해요. 에이전트와 LLM 기반 애플리케이션을 만드는 프레임워크로, 상호운용되는 구성 요소와 서드파티 통합을 연결해 AI 앱 개발을 단순하게 해 줘요. 기반 기술이 바뀌어도 지금의 선택이 유효하도록 돕는다고 설명해요. 처음 시작한다면 계획·서브에이전트·파일 시스템 같은 기능을 갖춘 상위 패키지 Deep Agents부터 보라고 권해요.

### 빠른 시작
- `uv add langchain`으로 설치해요.
- 예시는 `from langchain.chat_models import init_chat_model`로 불러와 `model = init_chat_model("openai:gpt-5.5")`, `result = model.invoke("Hello, world!")`를 실행해요.
- 더 세밀한 에이전트 오케스트레이션이 필요하면 LangGraph, JS/TS용은 LangChain.js, 개발·디버깅·배포에는 LangSmith를 보라고 안내해요.

### LangChain 생태계
- **Deep Agents**: 계획, 서브에이전트, 파일 시스템을 쓰는 복잡한 작업용 에이전트를 만들어요.
- **LangGraph**: 복잡한 작업을 안정적으로 처리하는 에이전트를 위한 저수준 오케스트레이션 프레임워크예요.
- **Integrations**: 채팅·임베딩 모델, 도구와 툴킷 등을 제공해요.
- **LangSmith**: 에이전트 평가, 관측성, 디버깅을 맡아요.
- **LangSmith Deployment**: 오래 실행되는 상태 유지형 워크플로를 위한 에이전트 배포·확장 플랫폼이에요.

### LangChain을 쓰는 이유
- **실시간 데이터 연결**: 모델 제공자, 도구, 벡터 저장소, 검색기 등 통합 라이브러리로 LLM을 여러 데이터 소스와 내부·외부 시스템에 이어요.
- **모델 교체**: 실험하며 모델을 바꿔 가장 맞는 것을 고를 수 있고, 추상화 덕분에 흐름을 잃지 않고 적응해요.
- **빠른 프로토타이핑**: 모듈식 구조로 처음부터 다시 만들지 않고 여러 접근을 시험해요.
- **프로덕션 기능**: LangSmith 같은 통합으로 모니터링·평가·디버깅을 지원해요.
- **커뮤니티와 생태계**: 통합, 템플릿, 커뮤니티 구성 요소가 풍부해요.
- **유연한 추상화**: 고수준 체인부터 저수준 구성 요소까지 필요한 수준에서 작업할 수 있어요.

### 자료
- 문서(개념·가이드), 생태계 개요, API 레퍼런스, 커뮤니티 토론 포럼, 무료 강좌 LangChain Academy, 기여 가이드, 행동 강령 링크가 있어요.

### 저장소 정보
- 라이선스는 MIT예요. 주제 태그는 agents, ai-agents, anthropic, deepagents, framework, gemini, generative-ai, langgraph, llm, multiagent, openai, python, rag, typescript 등이에요.
