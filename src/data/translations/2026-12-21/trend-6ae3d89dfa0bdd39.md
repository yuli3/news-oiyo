---
id: trend-6ae3d89dfa0bdd39
title: "Block Anthropic traffic from your websites"
titleKo: "웹사이트에서 Anthropic 트래픽 차단하기"
sourceUrl: https://github.com/LEXUGE/robotic
summary: "LEXUGE/robotic은 알려진 Anthropic 출발지 네트워크(등록된 ASN과 공개된 크롤러·서비스 주소)를 nftables나 Cloudflare로 차단하는 규칙 모음이에요. 업데이트 스크립트로 목록을 새로 받아 내보낼 수 있고, 적용 전에 규칙을 직접 검토하라고 안내해요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-21
---

GitHub 저장소 README를 읽고 정리했어요.

### 무엇을 하나요
- 저장소 설명은 「Block known Anthropic source networks」, 즉 알려진 Anthropic 출발지 네트워크를 막는다는 거예요.
- 차단 대상은 Anthropic에 등록된 ASN과 공개된 크롤러·서비스 주소예요.
- 적용 방법은 두 가지예요. 서버에서 직접 막는 nftables 방식과 Cloudflare WAF 방식이에요.
- 저장소에는 `.github/workflows/`, `cloudflare/`, `data/`, `README.md`, `anthropic.nft`가 들어 있어요.

### nftables로 막기
- 먼저 `anthropic.nft`를 직접 읽어 보고, `nft --check`로 검사한 뒤 불러오라고 해요.
- 이 파일은 `inet block_anthropic` 테이블만 바꾸고, 호스트로 들어오는 트래픽(차단 주소에서 오는 응답 포함)만 걸러요. 포워딩되는 트래픽은 거르지 않아요.
- 문제가 생길 때 되돌릴 방법을 꼭 남겨 두라고 당부해요.
- 계속 유지하려면 파일을 `/etc/nftables.d/`에 복사하고 nftables 설정에서 include하면 돼요. 없애려면 include를 지우고 테이블을 삭제해요.

### Cloudflare로 막기
- 방법 1: 인라인 WAF 사용자 규칙(`rule-inline.txt`)을 붙여 넣고 동작을 Block으로 두어요. 호스트 이름 조건을 따로 넣지 않으면 그 존의 프록시된 모든 호스트에 적용돼요.
- 방법 2: 계정 단위 IP 목록 `anthropic_sources`를 만들어 `sources.csv`를 가져오고 `rule.txt`와 함께 써요.
- 인라인 규칙이 Cloudflare 크기 제한을 넘으면 목록 방식을 쓰라고 해요. 목록 한도는 요금제에 따라 달라요.

### 목록 갱신
- `python3 data/update.py`를 실행하면 `data/anthropic.json`과 두 가지 내보내기 파일을 새로 만들어요(Python 3.10 이상, curl 필요). 방화벽은 건드리지 않아요.
- 배포 전에 변경 내용을 검토하라고 해요. `--render`는 로컬 데이터로 다시 만들고, `--check`는 새로 받지 않고 내보내기 파일이 맞는지만 확인해요.
- CSV 가져오기는 항목을 추가·갱신만 하므로, 더 이상 쓰이지 않는 주소는 직접 지워야 한다고 적혀 있어요.
