---
id: trend-865470584dd3eaec
title: "orjson의 패치되지 않은 심각한 취약점"
sourceUrl: https://blog.trailofbits.com/2026/12/10/unpatched-critical-vulnerabilities-in-orjson
summary: "Trail of Bits와 OpenAI가 파이썬 JSON 라이브러리 orjson에서 임의 코드 실행과 역직렬화 캐시 오염 취약점을 각각 찾아냈지만 메인테이너가 응답하지 않아 패치 없이 공개했어요. 표준 json이나 pydantic_core로 옮기거나 임시 포크 meteorjson을 쓰라고 권해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-11
---

### 어떤 취약점인가요
- Trail of Bits(Alexis Challande, William Tan)와 OpenAI(Predrag Gruevski)가 2026년 12월 10일 공동으로 공개한 글이에요.
- 신뢰할 수 없는 데이터를 **직렬화**하면 임의 코드 실행이 가능하고, 신뢰할 수 없는 JSON을 **파싱**하면 공격자가 애플리케이션이 읽는 데이터를 바꿀 수 있어요. 두 팀이 독립적으로 발견했고 양쪽 모두 코드 실행을 입증했어요.
- OpenAI 연구진은 orjson의 키 캐싱 최적화에 쓰이는 약한 해시 함수를 악용해, 한 번의 역직렬화 안에서는 물론 여러 역직렬화에 걸쳐 지속적으로 JSON 내용을 위조·변경할 수 있음을 찾았어요. 권한 상승 경로가 될 수 있어요.
- orjson에 직접 의존하는 패키지는 약 3,000개, 간접 의존은 17,000개이며 하루 약 800만 번 다운로드돼요.

### 영향 범위
- 최신 3.13.0, 3.12.x와 3.11.x 전체, 최소 3.10.6(2024년 7월)까지 영향을 받아요. 그보다 오래된 버전도 영향받을 수 있어 다운그레이드는 해결책이 아니라고 해요.
- 업스트림 패치 릴리스는 없어요.

### 공격 방식
- **JWT 위조**: 공격자가 JWT 페이로드의 키 이름 일부라도 조종할 수 있으면 유효하게 서명된 토큰을 얻을 수 있어요. 같은 페이로드를 표준 `json`은 기대대로 읽지만 orjson은 관리자 권한이 참인 것으로 읽는 예를 보여줘요.
- **캐시 오염**: 역직렬화 캐시가 작업 사이에 유지되기 때문에, 공격자가 키 충돌·축출·덮어쓰기를 유도할 수 있어요. 앞선 요청에서 캐시된 키가 이후 무관한 키를 가진 요청에 나타나, 공격자 자신뿐 아니라 다른 사용자의 요청에도 영향을 줄 수 있어요.
- 두 팀은 GPT-5.6, GPT-6, GPT-6 Cyber를 써서 취약점을 찾았다고 밝혀요.

### 메인테이너 대응과 공개 경위
- Trail of Bits, OpenAI, CERT, 파이썬 소프트웨어 재단(PSF)의 Seth Larson이 거듭 연락했지만 메인테이너는 2026년 8월 26일 한 번만 답했고, 취약점을 확인하지도 위협 모델을 공유하지도 않았어요.
- 그 사이 나온 3.12.0(8월 14일)과 3.13.0(10월 7일)은 문제를 고치지 않았어요.
- 7월 25일 Trail of Bits 발견, 8월 6일 첫 제보, 8월 19일 OpenAI 독립 발견, 9월 8일 Larson이 11월 17일 공지 기한 설정, 10월 15일 OpenAI CNA가 CVE 3건 할당, 11월 2일 CERT가 CVE 2건 추가 할당 후 메인테이너 연락 불가 보고, 11월 17일 기한 경과, 12월 10일 공개 순서예요.

### 권장 사항
- 가능하면 파이썬 표준 `json` 모듈이나 `pydantic_core`로 옮기라고 권해요.
- 당장 바꾸기 어렵다면 Trail of Bits가 만든 임시 포크 **meteorjson**을 쓰면서 장기 이전을 계획하라고 해요. orjson은 표준 라이브러리보다 약 10배 빠르고 NumPy 타입을 지원해서 이런 대안을 만들었다고 해요.
- meteorjson은 orjson 3.13 API를 유지하고 취약점 수정과 일부 CI 개선만 담았으며, 2027년 5월 31일까지 확인된 보안 취약점을 고칠 예정이에요. 이후 지원은 보장되지 않아요.

### 이전 방법
- Trail of Bits 스킬 저장소의 `migrate-orjson-to-meteorjson` 스킬을 쓰거나, 안내된 `sed` 명령으로 `import orjson`을 `import meteorjson as orjson`으로 바꾸고 `uv add meteorjson`, `uv remove orjson`을 실행하라고 해요.
- 간접 의존성은 `uv tree --frozen --invert --package orjson` 등으로 확인하고, 임시로 `meteorjson[orjson]` 임포트 훅을 쓸 수 있어요. 다만 이 훅은 orjson을 지우지 않으므로 uv 설정의 `exclude-dependencies`로 제거하라고 안내해요.
