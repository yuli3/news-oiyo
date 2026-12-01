---
id: trend-3b381244b4aeeb9d
title: "apache/superset"
titleKo: "apache/superset: 오픈소스 BI·데이터 탐색 플랫폼"
sourceUrl: https://github.com/apache/superset
summary: "Apache Superset은 Apache 2.0 라이선스의 오픈소스 비즈니스 인텔리전스·데이터 탐색 플랫폼이에요. 코드 없는 차트 빌더, 웹 SQL 편집기, 가벼운 시맨틱 레이어를 갖추고 SQL을 쓰는 거의 모든 데이터베이스와 연결돼요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-02
---

이 글은 GitHub 저장소의 README를 기준으로 정리했어요.

### Superset은 무엇인가요

Apache Superset은 오픈소스 비즈니스 인텔리전스(BI)이자 데이터 탐색 플랫폼이에요. 라이선스는 Apache 2.0이에요.

### 주요 기능

- 코드 없이 차트를 만드는 차트 빌더
- 웹 기반 SQL 편집기(SQL Lab)
- 사용자 정의 차원과 지표를 위한 가벼운 시맨틱 레이어
- SQL을 쓰는 거의 모든 데이터베이스·엔진 지원
- 간단한 막대 차트부터 지리 공간 지도까지 다양한 시각화
- 데이터베이스 부하를 줄이는 설정 가능한 캐시
- 맞춤형 보안 역할과 인증
- 프로그램에서 쓸 수 있는 REST API
- 규모 확장을 고려한 클라우드 네이티브 구조

### 지원 데이터베이스

Python DB-API 드라이버와 SQLAlchemy 방언이 있는 SQL 엔진이라면 연결할 수 있어요. README에는 약 65개 로고가 실려 있고, 대략 이렇게 묶여요.

- 클라우드 웨어하우스·레이크하우스: Snowflake, BigQuery, Redshift, Databricks, Azure Synapse 등
- 쿼리 엔진·분석 저장소: Trino, Presto, Druid, Pinot, ClickHouse, Hive, Spark SQL 등
- 전통·임베디드 데이터베이스: PostgreSQL 호환 시스템, MySQL/MariaDB, SQL Server, Oracle, Db2, SQLite, DuckDB 등

전체 목록과 설정 방법은 공식 문서 사이트에 있다고 해요.

### 문서와 커뮤니티

문서는 세 갈래로 나뉘어요. 분석가를 위한 사용자 가이드, 설치와 운영을 다루는 관리자 가이드, 기여하거나 REST API·확장 프레임워크로 개발하려는 사람을 위한 개발자 가이드예요.

커뮤니티 채널로는 StackOverflow의 `apache-superset` 태그, Slack, 개발자 메일링 리스트, 정기 타운홀 회의 등이 있어요. README는 이 밖에 Superset을 쓰는 조직 목록, 기능 플래그 상태, 표준 RBAC 역할, 개선 제안(SIP), 공식 Docker 이미지와 Helm 차트, 시각화 플러그인 가이드 등을 안내해요.
