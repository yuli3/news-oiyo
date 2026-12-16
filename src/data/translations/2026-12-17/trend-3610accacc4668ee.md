---
id: trend-3610accacc4668ee
title: "Making Agentic Artifact Distribution More Secure with Verifiable, OCI-Packaged Skills"
titleKo: "NVIDIA, 에이전트 스킬을 서명된 OCI 패키지로 배포해 보안 강화"
sourceUrl: https://developer.nvidia.com/blog/making-agentic-artifact-distribution-more-secure-with-verifiable-oci-packaged-skills
summary: "NVIDIA가 코딩 에이전트용 스킬·플러그인을 서명된 OCI 패키지로 NGC 카탈로그에 배포하기 시작했어요. 기업은 승인한 버전만 내부 레지스트리로 나눠줄 수 있고, NVIDIA는 이 형식을 Agent Package Specification으로 오픈소스 공개했어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

NVIDIA 기술 블로그(2026년 12월 16일) 글 전체를 읽고 정리했어요.

### 왜 필요한가요

스킬이나 플러그인을 설치하면 코딩 에이전트가 읽고 실행하는 내용이 바뀌고, 실행 스크립트가 들어 있을 수도 있어요. 그래서 팀은 승인 전에 누가 배포했는지, 파일이 배포자가 서명한 것과 같은지, 개발자가 승인된 정확한 버전을 설치하는지 확인해야 해요.

### NVIDIA가 내놓은 것

- **검증된 스킬**: 스킬의 품질·보안·성능을 시험하는 SkillEvaluator를 오픈소스로 공개했고, 이를 거쳐 서명한 스킬을 GitHub로 배포해요.
- **검증된 플러그인**: DOCA, FLARE 플러그인은 묶음 전체 서명, 플러그인 카드, 서명된 벤치마크 보고서를 함께 줘요. 여러 코딩 에이전트가 격리된 환경에서 플러그인 유무에 따라 실제 작업을 하고 보안, 정확성, 효율 등을 채점한 뒤 서명해요.
- **OCI 기반 배포**: 규제가 엄격하거나 외부망이 끊긴 기업은 에이전트가 GitHub에 접근하지 못하게 해야 해요. 그래서 컨테이너 이미지 표준인 OCI 형식으로 스킬을 버전별 패키지로 만들어 NGC 카탈로그 레지스트리에 올려요. 서명, 평가 보고서, 소프트웨어 구성 목록(SBOM), 알려진 취약점 영향 여부(VEX)도 연결할 수 있어요.
- **Agent Package Specification**: 다른 레지스트리와 마켓플레이스, 에이전트 도구도 같은 형식을 쓰도록 초안 사양을 오픈소스로 공개했어요.

### cuOpt 스킬로 해 본 과정

글은 cuOpt 수치 최적화 API 스킬(릴리스 26.10.00)을 예로 들어요.

1. ORAS로 고정된 다이제스트의 패키지를 받아 매니페스트 다이제스트를 확인해요.
2. Cosign으로 OCI 패키지 서명을 검증해요.
3. 압축을 풀고 NVIDIA 에이전트 루트 인증서로 스킬 자체 서명을 검증해요.
4. 두 검증이 모두 통과하면 `npx skills add`로 설치해요.

두 서명은 대상이 달라요. OCI 서명은 패키지 매니페스트를, 스킬 서명은 안에 든 스킬 내용을 확인하고, 둘 중 하나라도 실패하면 멈춰야 해요.

설치 뒤 에이전트에게 작은 생산 계획 문제(제품 A·B, 기계 시간 4시간, A는 단위당 3달러·B는 2달러, A 수요 최대 2개)를 맡겼더니, cuOpt로 A 2개·B 2개, 총 10달러라는 최적해를 내고 모든 제약 조건을 확인했어요(NVIDIA L40S GPU, cuOpt 26.10.1).

### 다음 단계

NVIDIA는 Red Hat, JFrog와 함께 기업이 서명과 SBOM, 출처 정보를 보고 버전을 승인한 뒤 개발자 에이전트에 배포하는 방법을 만들고 있다고 밝혔어요.
