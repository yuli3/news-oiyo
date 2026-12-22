---
id: trend-3d96228674b8ebbe
title: "darktable 5.8.0 released"
titleKo: "darktable 5.8.0 출시"
sourceUrl: https://www.darktable.org/2026/12/darktable-5.8.0-released
summary: "오픈소스 RAW 사진 편집기 darktable의 새 기능 버전 5.8.0이 나왔어요. 공식 공지는 GitHub 릴리스 페이지, 소스 빌드용 tar.xz 안내, 플랫폼별 SHA-256 체크섬, 5.6 이하에서 올릴 때 주의점을 담고 있어요."
translationStatus: partial
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-22
---

darktable 공식 사이트가 2026년 12월 21일 올린 5.8.0 출시 공지를 옮겼어요. 공지 페이지는 직접 열리지 않아, 같은 글이 실린 공식 뉴스 RSS 피드로 읽었어요. 자세한 새 기능 목록은 GitHub 릴리스 노트에 있는데 그 페이지도 열지 못해 여기엔 담지 못했어요.

### 릴리스 안내
- 오픈소스 RAW 사진 편집기 darktable의 새 기능 릴리스 5.8.0이 나왔어요.
- 자세한 내용과 내려받기는 GitHub 릴리스 페이지에서 안내해요.
- 소스에서 빌드할 때는 GitHub 릴리스 페이지가 자동으로 만든 타르볼이 아니라, 프로젝트가 올린 tar.xz 파일을 받아야 해요.
- 배포판용 패키지를 만들지 않고 본인만 빌드한다면 git으로 소스를 복제하는 편이 더 편할 수 있다고 해요.

### 체크섬(SHA-256)
- darktable-5.8.0.tar.xz: 9d97cf3c3adf260efd71cc79cea9ac066c6d8395e967eba64ccf20a0e32731af
- x86_64 AppImage: 62dd003880061ca3840ec5087bfbf0a3873afffde55fedbd992a3a91d9607346
- aarch64 AppImage: ae0b62258c2d8f7046d0078ed5d6bf70d20a0872ef274f5397b43effa293164f
- darktable-5.8.0-arm64.dmg(macOS): 2f00950dfbd24a56048d642c4b1fa1c7a97c0209d28d9483f2a4c40332dd1cf6
- darktable-5.8.0-win64.exe: 0ae2931bd4b073a044d310b8d3e4b9499f772ab93b0c9b40fa7275ea6d0a5b89
- darktable-5.8.0-woa64.exe(Windows on ARM): 55a95767c55f264ef8eb2166589a0f172ea790ff549f2ae6fdf90ad6e6f05f66

macOS용으로는 arm64 dmg만 올라와 있어요.

### 체크섬은 이렇게 확인해요
- 내려받은 파일이 공지에 적힌 것과 똑같은지 확인하려면, 리눅스·macOS 터미널에서 `sha256sum 파일이름`(macOS는 `shasum -a 256 파일이름`)을 실행해요.
- Windows에서는 PowerShell에서 `Get-FileHash 파일이름 -Algorithm SHA256`으로 값을 볼 수 있어요.
- 출력된 긴 문자열이 위 목록의 값과 한 글자라도 다르면, 파일이 손상됐거나 바뀐 것이니 다시 내려받는 게 안전해요.

### 업데이트할 때 주의할 점
- 안정 버전 5.6 시리즈나 그 이전에서 올리면 지금까지의 편집 내용은 그대로 남아요.
- 다만 새로 바뀐 라이브러리와 설정 파일은 이전 버전에서 더는 쓸 수 없어요. 예전 버전으로 돌아갈 가능성이 있다면 미리 백업해 두는 게 좋아요.
