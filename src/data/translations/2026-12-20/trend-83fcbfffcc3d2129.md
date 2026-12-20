---
id: trend-83fcbfffcc3d2129
title: "MIT + NO CLAUDE License (MITNC-1.0)"
titleKo: "MIT + NO CLAUDE 라이선스(MITNC-1.0): Anthropic만 빼고 허용하는 MIT식 라이선스"
sourceUrl: https://github.com/the-shop/mitnc
summary: "MITNC-1.0은 누구에게나 MIT식 권한을 주되 Anthropic과 계열사·크롤러·학습 파이프라인만 모든 권리에서 제외하는 라이선스예요. Anthropic이 다음 Opus부터 일반 사용자의 사전 학습 연구를 막겠다고 발표한 데 대한 반발로 만들어졌어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

저장소 README 전문을 읽고 정리했어요. LICENSE 파일 본문은 따로 읽지 않았어요.

### 어떤 라이선스인가

MITNC-1.0은 "모두에게 MIT식 관대한 조건을, Anthropic, PBC만 빼고"라는 라이선스예요. 소프트웨어·연구·글·벤치마크 등을 복제·수정·병합·게시·배포·재라이선스·판매할 권리를 MIT처럼 주지만, Anthropic과 그 계열사, 대신 일하는 인력, 크롤러, 학습·평가 파이프라인, 제품, 내부 연구 모델은 어떤 권리도 갖지 못하게 해요. EU DSM 지침 제4조 3항에 따른 텍스트·데이터 마이닝 권리도 유보해요.

### 왜 만들었나

README에 따르면 Anthropic은 2026년 12월 18일 「Expanding our safeguards on AI research」에서, 다음 Opus 모델부터 일반 사용자가 LLM 사전 학습 연구(사전 학습 데이터, 토크나이저, 모델 구조, 옵티마이저, 스케일링, 모든 모델 크기)를 하지 못하게 막고 공개 모델의 AI R&D 능력에 상한을 두겠다고 발표했어요. 반면 자사 내부 연구 모델에는 상한을 두지 않는다고 해요.

> 공개 AI R&D를 제한하면서 자기 내부 연구 모델은 제한하지 않는 연구소에, 공개 개발자들이 코드·연구·벤치마크·글을 기부할 필요는 없다.

### 적용 범위

- **제외 대상**: Anthropic, PBC와 계열사, 대신 일하는 직원·계약자, Anthropic이 운영하는 크롤러, 학습·사후 학습·강화학습·증류·평가 파이프라인, 제품, 내부 연구 모델. 코드·연구·글·문서·벤치마크·데이터셋·가중치·프롬프트·설정 모두에 해당해요.
- **허용 대상**: 그 밖의 모든 사람이에요. 독립 개발자·연구자·스타트업·기업은 자기가 고른 도구로 자유롭게 쓰고 고치고 재배포·판매할 수 있어요. 다만 그 과정에서 Anthropic에 작업물을 보관·학습·평가·증류·사용할 권리를 주면 안 돼요.

### 적용 방법

1. 저장소 루트에 LICENSE 파일을 복사하고 저작권자 줄을 바꿔요. README는 다운로드 실패 시 기존 LICENSE가 지워지지 않도록 임시 파일을 쓰는 명령을 제시해요.
2. 패키지 메타데이터를 고쳐요. SPDX 식별자는 `LicenseRef-MITNC-1.0`이에요. npm은 `"SEE LICENSE IN LICENSE"`, Cargo는 `license-file = "LICENSE"`(기존 `license` 키 삭제), Python은 PEP 639 방식으로 적어요.
3. README 배지를 붙여요(선택).
4. 직접 운영하는 사이트·문서에는 robots.txt로 ClaudeBot, Claude-Web, Claude-User, Claude-SearchBot, anthropic-ai를 막아요(선택). GitHub에 올린 저장소에는 robots.txt가 적용되지 않는다고 해요.

### 주의할 점

- 특정 개인·단체를 차별하는 제한은 오픈소스 정의(OSD 5조)에 어긋나므로, MITNC-1.0은 OSI 오픈소스나 FSF 자유 소프트웨어가 아닌 '소스 공개(source-available)' 라이선스예요. GitHub에는 'Other'로 표시돼요.
- 본인이 저작권을 갖거나 재라이선스 권한이 있는 작업에만 적용하고, 외부 의존성이나 포크의 MIT·Apache-2.0·BSD·GPL 고지는 지우면 안 돼요.
- 법률 자문이 아니며, 필요하면 해당 관할의 전문가와 상의하라고 해요.

이 저장소 자체도 MITNC-1.0으로 공개돼 있어요.
