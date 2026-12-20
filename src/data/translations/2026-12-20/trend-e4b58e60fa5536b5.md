---
id: trend-e4b58e60fa5536b5
title: "openbq-org/OpenBB"
titleKo: "OpenBB: 금융 데이터를 한 번 연결해 AI 에이전트·대시보드·엑셀에서 쓰는 오픈소스 플랫폼"
sourceUrl: https://github.com/openbq-org/OpenBB
summary: "OpenBB의 Open Data Platform(ODP)은 유료·공개 금융 데이터를 한 번 연결해 파이썬, OpenBB Workspace, 엑셀, AI 에이전트용 MCP 서버, REST API에서 함께 쓰게 해 주는 오픈소스 도구예요. pip install openbb로 설치하고 Apache 2.0으로 배포돼요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

저장소 README 전문을 읽고 정리했어요. 참고로 README 안의 링크와 배지는 모두 `OpenBB-finance/OpenBB`를 가리키고, 이 저장소는 GitHub API상 포크가 아닌 원본 저장소(2020년 생성, 별 약 7만6천 개)로 나와요.

### 무엇인가

Open Data Platform by OpenBB(ODP)는 데이터 엔지니어가 사내 데이터, 라이선스 데이터, 공개 데이터를 AI 코파일럿이나 리서치 대시보드 같은 서비스에 붙일 수 있게 해 주는 오픈소스 도구 모음이에요.

README는 ODP를 "한 번 연결하고 어디서나 쓴다(connect once, consume everywhere)"는 인프라 층으로 소개해요. 한 번 연결한 데이터를 여러 곳에 동시에 내보내요.

- 퀀트를 위한 파이썬 환경
- 애널리스트를 위한 OpenBB Workspace와 엑셀
- AI 에이전트를 위한 MCP 서버
- 다른 앱을 위한 REST API

### 써 보기

`pip install openbb`로 설치하고, 예를 들어 `obb.equity.price.historical("AAPL")`로 주가 이력을 불러와 데이터프레임으로 바꿀 수 있어요. 지원하는 데이터 연동 목록은 공식 문서에 있어요. 명령줄에서 쓰는 ODP CLI는 `pip install openbb-cli`로 따로 설치해요.

### OpenBB Workspace와 연결

ODP가 오픈소스 데이터 연동의 바탕이라면, OpenBB Workspace는 애널리스트가 데이터를 시각화하고 AI 에이전트를 쓰는 기업용 UI예요.

1. 파이썬 3.11~3.14 환경에서 `pip install openbb`를 설치해요.
2. `openbb-api`를 실행하면 FastAPI 서버가 Uvicorn으로 `127.0.0.1:6900`에서 떠요.
3. OpenBB Workspace에 로그인해 Apps 탭 → Connect backend에서 이름(Open Data Platform)과 URL을 넣고 Test → Add를 누르면 끝이에요.

데이터 추가와 AI 에이전트 추가 방법은 각각 별도 오픈소스 저장소(backends-for-openbb, agents-for-openbb)에 정리돼 있어요.

### 기여·라이선스·면책

- 기여는 개발자 문서 참고, 버그 신고·개선 제안·기능 요청 이슈, Discord 피드백의 세 가지 방법이 있어요.
- 라이선스는 Apache License 2.0이에요.
- README 면책 조항은 금융상품 거래에는 투자금 일부나 전부를 잃을 수 있는 높은 위험이 있고, ODP 데이터가 꼭 정확하지는 않으며, 거래나 정보 의존으로 생긴 손실에 OpenBB와 데이터 제공자가 책임지지 않는다고 밝혀요.

이 글은 정보 제공용이며 투자 권유가 아니에요. 투자 판단과 책임은 본인에게 있어요. 수치는 지연·종가 기준이며 정확성을 보장하지 않아요.
