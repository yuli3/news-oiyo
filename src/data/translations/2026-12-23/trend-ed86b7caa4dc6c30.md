---
id: trend-ed86b7caa4dc6c30
title: "Claude Opus 5.6, 예외 대상이 아니면 데이터 보관 필수"
titleKo: "Claude Opus 5.6, 예외 대상이 아니면 데이터 보관 필수"
sourceUrl: https://claude.com/changelog/claude-opus-5-6-data-retention
summary: "Anthropic이 Claude Opus 5.6의 기업용 데이터 보관 방식을 설명했어요. 소비자 플랜은 그대로이고, 셀프서브 Claude Platform 고객 데이터는 30일 보관 후 삭제돼요. 기업 고객은 무보관(ZDR)을 쓸 수 있고, 자체 암호화 저장 방식(EFS)도 권장해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-23
---
Claude 변경 기록(changelog) 항목 전문을 읽고 정리했어요. 12월 21일에 처음 올라왔고 12월 22일에 내용이 보강됐어요.

### 바뀌지 않는 것
- Claude Free, Pro, Max, Ultra 플랜은 데이터 보관 방식이 바뀌지 않아요. Claude Code도 마찬가지예요.

### 기업 고객과 무보관(ZDR)
- 기업 고객은 Claude Platform에서, 또는 Anthropic·파트너와 관계가 있는 클라우드 플랫폼을 통해 Opus 5.6을 무보관(Zero Data Retention) 조건으로 쓸 수 있어요.
- 아직 담당 계정 팀이 없는 회사는 Verification Portal에서 ZDR을 신청할 수 있어요.

### 셀프서브 Claude Platform 고객
- Opus 5.6은 데이터 보관 조건으로 제공돼요.
- 데이터는 Anthropic이나 클라우드 제공업체가 30일 동안 저장한 뒤 삭제해요. 지원 문서에 설명된 제한적인 예외는 따로 있어요.

### 왜 보관이 필요한가
- 요청 하나하나는 무해해 보여도 여러 세션에 걸쳐 이어지는 정교한 공격을 찾아내고 막으려면 데이터 보관이 필요하다고 설명해요.
- Anthropic은 명시적 허락 없이 상업 고객 데이터로 Claude를 학습시키지 않는다고 밝혔어요. 다만 법·계약·내부 규정 때문에 외부 업체가 데이터를 저장하면 안 되는 고객이 있다는 점도 인정했어요.

### Enterprise Frontier Safeguards(EFS)
- 고객이 자기 데이터를 직접 암호화해 저장하고, 자동화 시스템이 오남용을 감시하는 방식이에요.
- Anthropic 직원도, 클라우드 제공업체 직원도 입력과 출력에 접근할 수 없다고 해요.
- Anthropic은 EFS 도입을 시작하라고 권하지만, Opus 5.6을 쓰는 데 필수는 아니에요.

### 업데이트 기록
- 12월 22일: 영향받는 대상을 더 분명히 하고 세부 내용을 보강했어요.
- 처음 올라온 12월 21일 판은 "Opus 5.6은 기본적으로 데이터 보관이 필요하고, ZDR 대상이 아니면 보관을 켤 때까지 API 요청이 오류를 낸다"는 짧은 안내였어요.
