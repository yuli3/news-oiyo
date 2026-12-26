---
id: trend-dad4e6671b179afd
title: "DovAmir/awesome-design-patterns"
titleKo: "DovAmir/awesome-design-patterns: 소프트웨어·아키텍처·에이전트 설계 패턴 큐레이션 목록"
sourceUrl: https://github.com/DovAmir/awesome-design-patterns
summary: "소프트웨어, 아키텍처, 에이전트 엔지니어링 설계 패턴 자료를 모은 큐레이션 목록이에요. 에이전트 설계·멀티에이전트·컨텍스트·코딩 에이전트·평가·보안부터 클라우드·마이크로서비스·데이터·DB·DevOps·보안, 추천 도서까지 다루고, 각 항목에 유형과 발행 연도 태그를 붙여요. CC0로 공개돼 있어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-26
---

### 목록 소개

원래 제목은 「Awesome Agentic Software and Architectural Design Patterns」예요. 소프트웨어, 아키텍처, 에이전트 엔지니어링을 위한 설계 패턴 자료를 모은 큐레이션 목록이에요. 소프트웨어 설계 패턴은 특정 맥락에서 자주 생기는 문제에 대한 일반적이고 재사용 가능한 해법이에요. 이 목록은 고전적인 객체지향 설계부터 AI 에이전트를 만들고 함께 일하는 방법까지, 그런 패턴을 정리한 카탈로그를 모아요. 각 자료는 패턴 하나가 아니라 여러 패턴을 다뤄요.

### 항목 읽는 법

- ⭐는 각 섹션에서 시작하기 좋은 자료예요.
- 첫 번째 태그는 유형이에요: catalog, guide, paper, case study, book, spec, tool.
- 두 번째 태그는 발행 연도이고, living은 계속 업데이트되는 자료라는 뜻이에요.

### 에이전트 엔지니어링

- 에이전트 설계 패턴: 단일 에이전트의 루프, 계획, 성찰, 도구 사용, 그리고 단순한 워크플로로 충분한 경우를 다뤄요. ⭐는 Anthropic의 「Building Effective Agents」(2024)이고, 약 200개 패턴을 담은 Awesome Agentic Patterns, OpenAI의 「A Practical Guide to Building Agents」, AWS 패턴 카탈로그, Chip Huyen의 「Agents」 챕터, 「12-Factor Agents」가 있어요.
- 멀티에이전트 오케스트레이션: 오케스트레이터와 워커, 슈퍼바이저, 핸드오프, 스웜, 병렬 팬아웃을 다뤄요. ⭐는 Google Cloud의 의사결정 가이드이고, Anthropic의 다섯 가지 조정 패턴(2026), LangChain·Strands Agents·Google ADK 자료, 프로덕션에서 무엇이 통하는지 다룬 Cognition의 글(2026)이 있어요.
- 에이전트 프로토콜과 도구 설계: ⭐는 Model Context Protocol 공식 아키텍처 개요예요. Anthropic의 도구 작성 원칙, MCP 클라이언트 모범 사례, Block이 60개 넘는 MCP 서버를 만들며 얻은 플레이북, A2A 프로토콜 문서, Agent Skills 작성 모범 사례가 실려 있어요.
- 컨텍스트 엔지니어링과 메모리: ⭐는 Anthropic의 컨텍스트 엔지니어링 가이드(2025)예요. 쓰기·선택·압축·격리 전략, 네 가지 컨텍스트 실패 모드와 여섯 가지 대응 전술, Manus 구축에서 얻은 여섯 가지 교훈, Anthropic 쿡북, LangGraph 메모리 개요가 있어요. 프롬프트 패턴으로는 58가지 기법을 분류한 「The Prompt Report」와 Claude 프롬프팅 모범 사례가 있어요.
- 에이전트와 함께 코딩하기: 계획, 지시 파일, 스킬, 서브에이전트, 테스트 우선 루프, 리뷰를 다뤄요. ⭐는 Simon Willison의 「Agentic Engineering Patterns」이고, Claude Code·Codex 모범 사례와 스펙 주도 개발(Kiro, spec-kit, Tessl) 비교 등이 있어요.
- 소프트웨어 팩토리와 하네스 엔지니어링: 사람이 세션에 없이 코딩 에이전트를 돌리는 시스템이에요. OpenAI와 Anthropic의 하네스 글, StrongDM Software Factory, GitHub Actions용 16개 패턴이 있고, Stripe의 Minions, Spotify의 백그라운드 코딩 에이전트, Cursor의 클라우드 에이전트, Uber의 비용 관리 사례 연구가 실려 있어요.
- 평가와 신뢰성: ⭐는 Hamel Husain과 Shreya Shankar의 「AI Evals FAQ」예요. Anthropic의 에이전트 평가 가이드, OpenAI 평가 모범 사례, LLM 판정자 조사, 14가지 멀티에이전트 실패 모드 논문, OpenTelemetry GenAI 시맨틱 컨벤션이 있어요.
- LLM 애플리케이션 패턴: 검색, 라우팅, 캐싱, 가드레일, 파인튜닝 판단을 다뤄요. 32개 패턴을 담은 O'Reilly 「Generative AI Design Patterns」, 40개 넘는 RAG 기법 노트북, Neo4j GraphRAG 카탈로그, 30개 패턴의 「Machine Learning Design Patterns」 등이 있어요.
- 에이전트 보안: ⭐는 프롬프트 인젝션에 맞서는 여섯 가지 설계 패턴과 열 개 사례를 담은 논문(2025)이에요. OWASP 에이전트 보안 치트시트, NVIDIA AI Red Team의 샌드박싱 지침, Anthropic의 세 가지 격리 패턴, CoSAI 백서, MCP 보안 모범 사례, OWASP 에이전트·LLM Top 10이 있어요.

### 소프트웨어와 아키텍처

- 프로그래밍 언어 패턴: 언어마다 대표 자료 하나씩 골랐어요. 모든 언어용 ⭐ Refactoring.Guru, C++의 More C++ Idioms, Java Design Patterns, Addy Osmani의 JavaScript 패턴 책, Brandon Rhodes의 Python 가이드, Rust Design Patterns가 있어요.
- 일반 아키텍처: ⭐ System Design Primer, Martin Fowler의 아키텍처 가이드와 엔터프라이즈 애플리케이션 패턴, 레거시 교체 패턴, DDD 레퍼런스, C4 모델, 아키텍처 결정 기록(ADR) 등이 있어요.
- 클라우드와 서버리스: ⭐ AWS Cloud Design Patterns(서킷 브레이커, 사가, 스트랭글러 피그 등), Google Cloud Well-Architected Framework, Serverless Land, Cloudflare 레퍼런스 아키텍처, AWS SaaS Lens가 있어요.
- 마이크로서비스와 분산 시스템: ⭐ Microservices.io, 65개 메시징 패턴의 Enterprise Integration Patterns, 분산 시스템 패턴, Amazon Builders' Library, Jepsen 일관성 모델, 44개 API 설계 패턴, Google AIP, Twelve-Factor App이 있어요.
- 데이터와 분석: ⭐ Patterns of Data Engineering, Confluent 이벤트 스트리밍 패턴, Apache Beam 파이프라인 패턴, dbt 모범 사례, 약 80개 Kimball 차원 모델링 기법, 데이터 메시가 있어요.
- 데이터베이스: ⭐ Use The Index, Luke, Modern SQL, PostgreSQL 안티패턴 목록, Strong Migrations, MongoDB·DynamoDB·Redis 패턴이 있어요.
- DevOps·컨테이너·플랫폼: ⭐ Kubernetes Patterns, 지속적 배포 가이드, 브랜치 관리 패턴, Infrastructure as Code 3판, GitOps 패턴, SLSA, CNCF 플랫폼 백서, Google SRE 책이 있어요.
- 보안: ⭐ OWASP Cheat Sheet Series, OWASP ASVS와 Top 10, NIST 800-53에 매핑된 50개 넘는 보안 아키텍처 패턴, Google의 「Building Secure and Reliable Systems」, NIST 제로 트러스트 아키텍처, AWS 보안 필러가 있어요.

### 추천 도서

⭐는 입문용 「Head First Design Patterns」예요. 23개 패턴의 원전인 「Design Patterns」(1994), 21개 에이전트 패턴을 다룬 Antonio Gulli의 「Agentic Design Patterns」, 「Fundamentals of Software Architecture」 2판, 「Designing Data-Intensive Applications」 2판(2026), 「Release It!」, 「Building Microservices」, 「SQL Antipatterns」 등이 실려 있어요.

### 기여와 라이선스

기여는 언제든 환영하고, 먼저 기여 가이드를 읽어 달라고 해요. 목록은 CC0로 공개돼 있어서 Dov Amir가 법이 허용하는 범위에서 저작권과 관련 권리를 모두 포기했어요.
