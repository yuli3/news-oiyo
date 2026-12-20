---
id: trend-fcddd4cbfb2253dd
title: "LibreTranslate/LibreTranslate"
titleKo: "LibreTranslate: 직접 호스팅하는 무료 오픈소스 기계 번역 API"
sourceUrl: https://github.com/LibreTranslate/LibreTranslate
summary: "LibreTranslate는 구글이나 Azure 같은 독점 서비스에 기대지 않고 직접 운영할 수 있는 무료 오픈소스 기계 번역 API예요. 번역 엔진은 오픈소스 Argos Translate이고, pip로 설치해 로컬 서버로 돌리거나 유료 관리형 서비스를 쓸 수 있어요."
translationStatus: full
sourceShort: true
translatedBy: "Claude"
translatedAt: 2026-12-20
---

GitHub 저장소 README와, README가 안내하는 공식 문서 첫 페이지를 읽고 정리했어요. README 자체는 짧은 소개 글이에요.

### 어떤 프로젝트인가요
**LibreTranslate**는 무료 오픈소스 기계 번역 API로, 전부 직접 호스팅할 수 있어요. 다른 번역 API와 달리 구글이나 Azure 같은 독점 소프트웨어에 기대지 않고, 오픈소스 라이브러리 **Argos Translate**가 번역 엔진을 맡아요. 프로젝트는 이 작업이 대부분 Argos Translate 덕분에 가능했다고 밝혀요.

### 쓰는 방법
- **직접 호스팅**: 문서의 빠른 시작에 따르면 `pip install libretranslate`로 설치하고 `libretranslate`를 실행하면 로컬에서 서버가 떠요. `http://localhost:5000/translate`에 원문(q), 원본 언어(source), 대상 언어(target)를 POST로 보내면 `translatedText`로 결과가 와요. 예시로 영어 "Hello"를 스페인어 "Hola"로 바꿔요.
- **관리형 호스팅**: 설치가 번거롭다면 적은 월 비용으로 libretranslate.com의 관리형 서비스를 쓸 수 있어요. 포털에서 API 키를 받아 같은 방식으로 호출해요.
- 웹사이트에서 바로 써 볼 수도 있고, API 문서와 커뮤니티 포럼, Bluesky 계정이 있어요.

### 참여와 라이선스
문서에는 설치, 기본 사용법, API 레퍼런스와 함께 문서·소프트웨어 현지화, 새 언어 모델 학습 방법 안내가 있어요. 라이선스는 **GNU AGPL v3**이고, 상표 사용 지침이 따로 있어요. Python 버전 배지와 테스트, Docker 이미지·패키지 배포 워크플로 배지가 README에 붙어 있어요.
