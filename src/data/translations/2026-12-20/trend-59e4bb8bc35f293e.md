---
id: trend-59e4bb8bc35f293e
title: "hagezi/dns-blocklists"
titleKo: "hagezi/dns-blocklists: 광고·추적기·악성 도메인을 막는 DNS 차단 목록 모음"
sourceUrl: https://github.com/hagezi/dns-blocklists
summary: "hagezi/dns-blocklists는 광고·추적기·텔레메트리·피싱·악성코드·사기 도메인을 네트워크 전체에서 막는 DNS 차단 목록 모음이에요. Light부터 Ultimate까지 단계별 목록과 위협 정보 피드(TIF)를 GPL-3.0으로 제공해요."
translationStatus: partial
translatedBy: "Claude"
translatedAt: 2026-12-20
---

저장소 README의 앞부분(개요·목차·주요 목록 설명)과 추천·저장소·업데이트 주기·면책 절을 읽고 정리했어요. README가 8만 자가 넘어 개별 목록 절은 모두 읽지 않았어요.

### 어떤 프로젝트인가요
HaGeZi가 관리하는 DNS 차단 목록이에요. 광고, 추적기, 텔레메트리, 피싱, 악성코드, 사기 등 원치 않는 도메인을 네트워크 전체에서 막고, 지역에 상관없이 흔히 쓰는 DNS 서버·광고 차단기·콘텐츠 차단기에서 쓸 수 있다고 해요. 여러 원본 차단 목록을 바탕으로 최적화하고 직접 항목을 더해 만들어요. 라이선스는 GPL-3.0이에요.

### Multi 목록: 청소 도구 이름의 5단계
Light(손빗자루), Normal(빗자루), Pro(큰 빗자루), Pro++(청소차), Ultimate(최강 청소차) 순으로 강해지고, 셀수록 필요한 것까지 쓸어 버릴 가능성도 커져요. 다섯 개는 서로 포함 관계라 하나만 골라야 해요.
- Light: 약 9.3만 항목, 오작동 위험 최소. Top 1M/10M 순위 목록에 있는 도메인만으로 만든 경량판이에요.
- Normal 약 17.9만, Pro 약 23.7만(권장), Pro++ 약 26.5만, Ultimate 약 29.5만 항목이에요.
- Pro·Pro++·Ultimate에는 크기를 줄인 Mini 버전이 따로 있어요. 항목 수는 빌드마다 바뀌어요.

처음이라면 Multi Pro와 위협 정보 피드(TIF)를 함께 쓰라고 권해요.

### 위협 정보 피드(TIF)와 기타 목록
TIF는 악성코드·크립토재킹·사기·스팸·피싱, 명령제어(C&C) 서버 도메인을 막는 추가 목록으로 약 86.8만 항목이에요. 너무 커서 브라우저 차단기용으로는 권하지 않고 Medium·Mini 버전을 쓰라고 해요. 이 밖에 가짜 사이트, 팝업 광고, 신규 등록 도메인(NRD/DGA), 동적 DNS, 악성 호스팅, 남용이 많은 TLD, DNS 리바인드 방어, DoH/VPN/Tor 우회 차단, 도박, SNS, 성인물, 기기 내장 추적기 목록도 있어요.

### 쓰는 법과 추천
Adblock, DNSMasq, 와일드카드, RPZ 등 형식별로 제공돼요. 네트워크 단위로는 AdGuard Home, Pi-hole, TechnitiumDNS 등을, 여기에 더해 uBlock Origin 같은 브라우저 차단기를 함께 쓰라고 권해요. DNS로는 잡을 수 없는 광고도 있기 때문이에요. AdGuard DNS, ControlD 같은 온라인 DNS 서비스에서도 쓸 수 있어요.

### 업데이트와 주의점
목록은 하루 여러 번 빌드되고, GitHub·GitLab·Codeberg는 매일 UTC 오전 11시에 한 번, 빌드 미러는 약 4~8시간마다 새 버전을 내요. 저장소는 크기 관리를 위해 가끔 재초기화돼 포크와 커밋 기록이 사라질 수 있어요. 면책 조항은 목록이 보증 없이 제공되고, 도메인이 올라간 건 기술적 판단일 뿐 법적 판단이 아니며, 다른 사람이 쓰는 네트워크를 필터링할 때의 법적 책임은 사용자에게 있다고 밝혀요.
