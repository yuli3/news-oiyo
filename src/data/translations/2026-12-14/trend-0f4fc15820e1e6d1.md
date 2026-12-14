---
id: trend-0f4fc15820e1e6d1
title: "Mygod/VPNHotspot"
titleKo: "VPN Hotspot: 핫스팟·리피터로 VPN 연결을 공유하는 안드로이드 앱(루트 필요)"
sourceUrl: https://github.com/Mygod/VPNHotspot
summary: "VPN Hotspot은 VPN 연결을 핫스팟이나 리피터로 공유하는 안드로이드 앱이에요(루트 필요). 회사 방화벽 뒤에서 VPN을 지원하지 않는 기기를 연결하거나, 클라이언트를 모니터링·차단하거나, 테더링 제한을 우회하는 데 쓸 수 있다고 소개해요."
translationStatus: partial
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

README 앞부분을 읽고 옮겼어요. 뒤쪽의 긴 비공개 API 목록은 일부만 확인했어요.

### VPN Hotspot 소개
"VPN에 기기를 연결하는 일을 간단하게" 해 주는 앱이에요. VPN 연결을 핫스팟이나 리피터로 공유하고, 루트가 필요해요. 이런 데 유용하다고 해요.
- 회사 방화벽 뒤에서 Chromecast처럼 VPN을 지원하지 않는 기기 연결
- 회사 방화벽 뒤에서 gapps 설정
- 내 기기에 VPN을 따로 설정하기 귀찮을 때 모바일 핫스팟으로 연결
- (원치 않는) 클라이언트 식별·모니터링·차단
- 테더링 제한 우회: 실제 VPN·socksifier와 함께 쓰는 방법(권장), 시스템 VPN API를 쓰는 광고 차단·DNS 앱(가짜 VPN)과 함께 쓰는 방법, 그냥 앱만 써 보는 방법

Windows, Mac, iOS에서도 비슷한 일을 할 수 있다고 덧붙여요.

### 시스템 앱 설치가 필요한 기능
일부 기능은 제한된 권한이 필요해 `/system/priv-app`에 설치해야 해요. Magisk용 App systemizer를 쓰는 방법이 있어요.
- (Android 8–10, 앱 v2.4.0부터) `android.permission.OVERRIDE_WIFI_CONFIG`: 시스템 Wi-Fi 핫스팟 설정 읽기·쓰기
- 시스템 앱으로 설치하면 아래 특권 권한 덕분에 루트 데몬을 덜 자주 띄우는 부수 효과도 있어요: `CONNECTIVITY_USE_RESTRICTED_NETWORKS`, `LOCAL_MAC_ADDRESS`, `MANAGE_USB`, `OVERRIDE_WIFI_CONFIG`, `READ_WIFI_CREDENTIAL`, `TETHER_PRIVILEGED`, `WRITE_SECURE_SETTINGS`
- 앱을 업데이트할 때 새 보호 권한이 추가됐다면(마지막 추가는 v2.17.1) 시스템에 설치한 앱도 함께 업데이트해야 권한이 부여돼요.

### Q&A
**이 앱이 시스템에 남기는 영구 변경은?**
- 시스템 API를 통해 간접적으로만 영구 변경을 하므로 대체로 안전하다고 해요.
- Supplicant 모드에서는 리피터가 시작할 때 wpa_supplicant에 영구 그룹 생성을 요청하고, 안드로이드가 이를 `/data/vendor/wifi/wpa/p2p_supplicant.conf` 또는 `/data/misc/wifi/p2p_supplicant.conf`에 저장해요.
- 앱으로 시스템 Wi-Fi 핫스팟 설정을 바꾸면 그 변경은 유지돼요.
- 테더링 하드웨어 오프로드를 토글하면 전역 설정 `tether_offload_disabled`가 유지되고, 앱이나 개발자 옵션에서 되돌릴 수 있어요.
- 앱이 관리하는 라우팅, 방화벽, 주소, 데몬·서비스 상태는 앱을 멈추거나 Clean을 누르거나 재부팅하면 정리돼요.

**내부 오류로 그룹 생성에 실패하거나 리피터가 얼마 뒤 꺼진다면?**
- 고른 Wi-Fi 채널을 더 쓸 수 없어서일 수 있어요. 기기가 그 채널을 지원하지 않거나, 근처 Wi-Fi Direct 기기가 그 채널을 쓸 수 없다고 알린 경우예요.
- 안정성을 최대로 하려면 `channel = 0`으로 두어 자동 선택하게 하라고 해요. 2.4GHz 전용 기기를 WPS로 연결해 리피터를 그때만 5GHz에서 2.4GHz로 바꾸게 할 수도 있어요.

### 비공개 API와 커스텀 롬 가정
앱이 동작하지 않을 때 원인이 될 수 있는 항목의 색인이에요. API 제한 정보는 SHA-256 체크섬 `9102af02fe6ab68b92464bdff5e5b09f3bd62c65d1130aaf85d3296f17d38074` 기준으로 갱신돼 있어요. API 30 이전·30·31·33 등 버전별로 쓰는 greylist·blocked API와 내부 상수(ConnectivityManager, TetheringManager, IpSecManager, WifiManager, SoftApConfiguration 등)가 나열돼 있고, 자세한 내용은 소스 코드를 보라고 해요.
