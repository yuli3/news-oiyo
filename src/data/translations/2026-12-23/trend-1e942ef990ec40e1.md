---
id: trend-1e942ef990ec40e1
title: "pydantic/pydantic"
titleKo: "Pydantic: 파이썬 타입 힌트로 하는 데이터 검증"
sourceUrl: https://github.com/pydantic/pydantic
summary: "Pydantic은 파이썬 타입 힌트로 데이터를 검증하는 라이브러리예요. 파이썬 3.10 이상 표준 문법으로 데이터 모양을 정의하면 검증과 타입 변환을 해줘요. V2는 처음부터 다시 쓴 버전이며 V1도 함께 들어 있어 단계적으로 옮길 수 있어요. 라이선스는 MIT예요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-23
---
GitHub 저장소 페이지와 README 전문을 읽고 정리했어요.

### Pydantic은 어떤 라이브러리인가요
- 파이썬 타입 힌트를 이용한 데이터 검증 라이브러리예요.
- 파이썬 3.10 이상의 표준 문법으로 데이터가 어떤 모양이어야 하는지 정의하면 Pydantic이 검증해줘요.
- 빠르고 확장 가능하며, 린터·IDE·개발자 모두에게 친화적이라고 소개해요.

### Logfire 소개
- README는 AI 애플리케이션과 에이전트용 관측·평가 플랫폼인 Pydantic Logfire도 소개해요. 에이전트 실행 추적, AI 출력 평가, AI 게이트웨이를 통한 모델 호출 관리를 다뤄요.

### V1과 V2
- V2는 처음부터 다시 쓴 버전으로 새 기능과 성능 개선이 있지만 일부 호환되지 않는 변경도 있어요.
- V1 사용자는 V1.10 문서와 `1.10.X-fixes` 브랜치를 참고하면 돼요.
- V2 안에 V1이 함께 들어 있어 `from pydantic import v1 as pydantic_v1`로 불러와 단계적으로 업그레이드할 수 있어요.

### 설치와 예시
- `pip install -U pydantic` 또는 `conda install pydantic -c conda-forge`로 설치해요.
- README 예시의 `User` 모델은 정수 `id`, 기본값이 "John Doe"인 `name`, 선택적 datetime `signup_ts`, 정수 리스트 `friends`를 가져요. 문자열이나 바이트로 들어온 값도 선언한 타입으로 바꿔서 `id`는 123, `friends`는 `[1, 2, 3]`이 돼요.

### 기여·보안·현황
- 개발 환경 설정과 기여 방법은 온라인 문서에 있어요. 보안 취약점은 프로젝트 보안 정책에 따라 제보해요.
- 저장소에는 `pydantic`과 함께 `pydantic-core` 폴더도 있어요.
- 라이선스는 MIT이고, 페이지 기준 스타 약 2.91만 개, 포크 약 3,000개예요.
