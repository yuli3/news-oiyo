---
id: trend-e1d2abc85f0a8f1a
title: "A-poc/RedTeam-Tools"
titleKo: "A-poc/RedTeam-Tools: 레드팀·모의해킹 도구와 기법 모음"
sourceUrl: https://github.com/A-poc/RedTeam-Tools
summary: "레드팀 활동에 쓸 수 있는 150개 넘는 도구와 자료를 MITRE ATT&CK 단계별로 정리한 GitHub 저장소예요. 정찰부터 권한 상승, 측면 이동, C2, 유출까지 분류하고 실전 팁 19개를 담았으며, 교육·정보 목적이라고 밝혀요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-12-03
---

README가 매우 길어(약 18만 자) 소개, 목차, 분류별 도구 목록과 팁 일부만 읽고 옮겼어요. 개별 도구의 사용법 전체는 옮기지 않았어요.

### 어떤 저장소인가

"Tools and Techniques for Red Team / Penetration Testing"이라는 설명이 붙은 저장소로, 레드팀 활동에 쓸모 있는 **150개 이상의 도구와 자료**를 모았어요. 일부는 레드팀 전용이고, 일부는 범용 도구지만 레드팀 맥락에 맞게 쓸 수 있다고 해요. 블루팀이라면 자매 저장소 BlueTeam-Tools를 보라고 안내해요. 페이지 기준으로 별 10.7k, 포크 1.4k개예요.

> 이 저장소의 자료는 정보 제공과 교육 목적일 뿐이며, 불법 활동에 쓰려는 것이 아니에요.

### 구성

목차는 MITRE ATT&CK 전술 순서를 따라요. 분류와 항목 수는 이래요.

- Red Team Tips 19개
- Reconnaissance(정찰) 24개: spiderfoot, nuclei, gobuster, feroxbuster, truffleHog, Shodan.io 등
- Resource Development 12개: msfvenom, Chimera, OffensiveVBA 등
- Initial Access 10개: Hydra, The Social-Engineer Toolkit, EvilGoPhish 등
- Execution 13개: Responder, evil-winrm, Rubeus, PowerSploit 등
- Persistence 4개: Impacket, Empire, SharPersist, ligolo-ng
- Privilege Escalation 11개: LinPEAS, WinPEAS, Certify 등
- Defense Evasion 8개: Invoke-Obfuscation, ScareCrow, AMSI Fail 등
- Credential Access 11개: Mimikatz, hashcat, John the Ripper, LaZagne 등
- Discovery 6개: PingCastle, Seatbelt, ADRecon 등
- Lateral Movement 12개: crackmapexec, kerbrute, Coercer 등
- Collection 3개: BloodHound, Snaffler, linWinPwn
- Command and Control 9개: Havoc, Covenant, Merlin, Metasploit Framework 등
- Exfiltration 6개: Dnscat2, Cloakify, goshs 등
- Impact 4개: SlowLoris, usbkill, Keytap 등

### 항목 형식

각 항목은 명령이나 코드 예시, 설명, 출처(Credit), 원 링크로 구성돼요. 팁 항목은 주로 보안 연구자들의 X(Twitter) 게시글에서 가져왔고, 예를 들어 프록시 환경을 고려한 PowerShell 다운로드 방법, 브라우저 북마크에서 내부 엔드포인트 찾기, 스캔 대신 DC/DNS 서버에 DNS 레코드를 직접 질의하는 방법 등이 있어요. 각 섹션에서 🔙 아이콘을 누르면 목록으로 돌아가요.
