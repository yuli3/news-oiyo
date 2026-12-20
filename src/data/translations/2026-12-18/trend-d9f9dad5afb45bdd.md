---
id: trend-d9f9dad5afb45bdd
title: "PowerShell/PowerShell"
titleKo: "PowerShell: 윈도우·리눅스·macOS용 크로스플랫폼 자동화 셸"
sourceUrl: https://github.com/PowerShell/PowerShell
summary: "PowerShell은 윈도우·리눅스·macOS에서 도는 자동화·설정 도구로, JSON·CSV·XML 같은 구조화 데이터와 REST API 처리에 강해요. 이 저장소는 PowerShell 7 이상을 다루며 MIT 라이선스로 공개돼 있어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

GitHub 저장소 README를 읽고 정리했어요.

### PowerShell이란

PowerShell은 윈도우·리눅스·macOS에서 쓰는 크로스플랫폼 자동화·설정 도구이자 프레임워크예요. 기존 도구와 잘 어울리고, JSON·CSV·XML 같은 구조화 데이터, REST API, 객체 모델을 다루는 데 최적화돼 있어요. 명령줄 셸, 스크립트 언어, cmdlet 처리 프레임워크를 함께 담고 있어요.

### Windows PowerShell과의 관계

이 저장소는 Windows PowerShell 코드베이스를 포크해서 시작했지만, 여기서 바뀐 내용은 Windows PowerShell 5.1로 다시 옮겨지지 않아요. 그래서 이 저장소의 이슈는 PowerShell 7.x 이상만 다뤄요. Windows PowerShell 문제는 윈도우 '피드백 허브' 앱에서 "앱 > PowerShell" 분류로 보내야 해요.

### 시작하기와 설치

- 처음이라면 공식 문서의 시작 가이드를 먼저 보라고 권해요.
- 윈도우, macOS, 여러 리눅스 배포판을 지원해요.
- 업그레이드할 때는 처음 설치한 방법과 같은 방법을 쓰는 게 가장 좋아요. 플랫폼과 설치 방법마다 업데이트 방식이 달라요.

### 커뮤니티

- PowerShell·Azure·PowerBI로 만든 커뮤니티 기여·프로젝트 현황 대시보드가 있어요.
- GitHub Discussions는 코드와 관련 없는 주제를 이슈 밖으로 빼서, 이슈를 팀이 처리할 수 있는 상태로 유지하려는 실험이에요. PowerShell 팀원이 늘 참여하리라 기대하지 말고 커뮤니티가 이끌어 가길 바란다고 적혀 있어요.
- Discord, Libera.Chat IRC, Slack에 주제별 채널이 수십 개 있는 PowerShell 가상 사용자 모임이 있어요.

### 개발과 기여

- 기여하려면 기여 가이드부터 읽으면 돼요. PowerShell Core를 대상으로 .NET Core C# 앱을 만든다면 PowerShell SDK NuGet 패키지 관련 FAQ를 보라고 안내해요.
- 설계 제안은 PowerShell-RFC 저장소에서 RFC 문서로 내고 의견을 받아요.
- 리눅스·윈도우·macOS별 빌드 안내가 따로 있고, 문제가 생기면 개발자 FAQ를 먼저 보라고 해요.
- 소스는 `git clone https://github.com/PowerShell/PowerShell.git`으로 받을 수 있어요.

### 라이선스와 기타

- MIT 라이선스예요.
- PowerShell 컨테이너 이미지는 이제 .NET 팀이 관리하고, `mcr.microsoft.com/powershell`의 컨테이너는 현재 관리되지 않는다고 공지하고 있어요.
- 수집하는 원격 측정(telemetry) 정보는 about_Telemetry 문서에 설명돼 있어요.
- 거버넌스 정책, 행동 강령, 보안 정책 문서도 저장소에 따로 있어요.
