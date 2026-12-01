---
id: trend-e88ad1dfb0a72ed4
title: "Show GN: vcc-hybrid - 연쇄 압축범, 새 세션 헤이터들을 위한 Pi context 압축"
sourceUrl: https://github.com/choam2426/vcc-hybrid
summary: "vcc-hybrid는 규칙 기반 요약에 모델이 쓴 '상태 인덱스'를 더해 AI 에이전트 대화를 압축하는 방법이자 Pi 확장이에요. CompactBench Practice 기본 설정에서 93.85점으로 Pi 기본 요약(86.88)과 pi-vcc(72.72)보다 높았어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-01
---

GitHub README를 읽고 정리했어요. MIT 라이선스로 공개된 저장소예요.

### 무엇인가

대화가 컨텍스트 창을 넘으면 오래된 메시지를 줄이는데(compaction), vcc-hybrid는 규칙 기반 요약에 모델이 쓴 **상태 인덱스(state index)**를 더하는 방법이에요. 저장소에는 벤치마크 결과와 Pi용 확장이 들어 있어요.

### 풀려는 문제

- Claude Code, Codex, Pi는 기본적으로 모델이 요약을 써요. 읽기는 좋지만 빠진 세부를 되찾기 어려워요.
- `pi-vcc`는 모델 호출 없이 규칙으로 요약하지만, 에이전트가 원문을 찾아봐야 할 때를 알아채야 해요. CompactBench Practice에서 기본 `pi-vcc`는 답이 대화에 있는데도 "언급되지 않음"이라고 2,575번 답했고, 그중 2,234번은 원문을 아예 참조하지 않은 경우였어요.
- 검색이 엉뚱한 메시지를 찾기도 해요. 원래 출시 계획은 찾고 나중의 연기 결정은 놓치는 식이에요.

### 동작 방식

- 상태 인덱스는 주제마다 한 줄로 현재 상태와 근거 메시지 번호를 적어요. 예를 들어 금요일에서 월요일로 미뤄진 출시는 `(#412)`로 끝나는 줄로 기록돼요.
- 압축할 때마다 오래된 메시지는 규칙으로 요약하고 최근 대화는 그대로 둬요. 이어서 모델이 이전 인덱스와 새로 압축된 메시지를 읽고 32,000자(약 8K 토큰) 안에서 인덱스 전체를 다시 써요.
- 답할 때 모델은 규칙 요약, 인덱스, 최근 대화를 보고, 빠진 세부가 답을 바꿀 수 있으면 인용된 메시지를 열거나 원문을 검색해요.

### 결과 (모두 Pi에서 측정)

- **CompactBench Practice**(48개 대화, 3회, DeepSeek V4.1 Flash): 기본 설정에서 Pi 86.88, `pi-vcc` 72.72, vcc-hybrid **93.85**점이에요. 전부 압축한 설정에서는 vcc-hybrid 90.75점으로 `pi-vcc`(90.62)보다 0.13점 높으면서 recall 호출은 약 1/16, 비용은 약 1/7이었어요.
- **압축 후 코드 수리**(22건, GPT-6.1 Terra): 8회 응답 안 통과율은 전체 이력 89%, Pi 요약 76%, `pi-vcc` 79%, vcc-hybrid 85%였지만 차이는 보정된 유의 기준을 넘지 못했어요.
- **BEAM 1M**(100만 토큰 대화 35개): Pi 기본 0.436, `pi-vcc` 0.498, vcc-hybrid 0.540이에요. 대신 압축 1회에 $0.150·118초가 들어 `pi-vcc`($0·0.08초)보다 느리고 비싸요. 답변은 질문당 9.8초로 14.3초보다 빨랐어요.

README는 세 벤치마크가 서로 다른 것을 재므로 점수를 합치면 안 된다고 적어요.

### 설치와 명령

`pi-vcc`를 먼저 지워야 하고, 설치는 `pi install git:github.com/choam2426/vcc-hybrid`예요.

- `/compact keep:N`: 마지막 N개 사용자 턴을 압축하지 않아요.
- `/compact <focus text>`: 인덱스에서 강조할 내용을 지정해요.
- `/vcc-hybrid state`: 현재 인덱스를 보여줘요.
- `/vcc-hybrid recall <query>`: 압축된 메시지를 검색해요.

인덱스 작성 모델과 thinking 수준은 `settings.json`의 `vccHybrid`로 바꿀 수 있어요. 한계로는 Claude Code·Codex 압축과는 비교하지 않았고, 압축할 때 모델 호출·비용·지연이 더해진다는 점을 들었어요.
