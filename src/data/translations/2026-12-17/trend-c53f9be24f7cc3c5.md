---
id: trend-c53f9be24f7cc3c5
title: "rclone/rclone"
titleKo: "rclone: 클라우드 저장소용 rsync, 명령줄 파일 동기화 도구"
sourceUrl: https://github.com/rclone/rclone
summary: "rclone은 클라우드 저장소와 파일·디렉터리를 동기화하는 명령줄 프로그램이에요. Google Drive, S3, Dropbox 등 많은 제공자를 지원하고, 해시 검증, 타임스탬프 보존, 양방향 동기화, 암호화·압축, FUSE 마운트 기능을 갖췄어요. MIT 라이선스예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

GitHub 저장소 rclone/rclone의 README 전문을 읽고 정리했어요.

### Rclone 소개
rclone은 "클라우드 저장소용 rsync"를 내세우는 명령줄 프로그램으로, 파일과 디렉터리를 클라우드 저장소와 주고받으며 동기화해요.

### 스토리지 제공자
- Google Drive
- Amazon S3
- Dropbox
- Backblaze B2
- Microsoft OneDrive
- Microsoft Azure Blob Storage
- Microsoft Azure Files
- Yandex Disk
- 이 밖에도 Google Cloud Storage, Wasabi, SFTP, FTP, WebDAV 등 README에 이름이 오른 제공자가 아주 많아요. 전체 목록은 rclone.org/overview/에서 확인할 수 있어요.

### 가상 스토리지 제공자
다른 제공자를 감싸거나 기능을 덧붙이는 가상 제공자 9가지가 있어요.
- Alias: 기존 원격을 이름 바꾸어 사용해요.
- Archive: 아카이브 파일을 읽어들여요.
- Cache: 원격을 캐시해요 (Deprecated).
- Chunker: 대용량 파일을 분할해요.
- Combine: 여러 원격을 하나의 디렉터리 트리로 결합해요.
- Compress: 파일을 압축해요.
- Crypt: 파일을 암호화해요.
- Hasher: 파일 해시를 계산해요.
- Union: 여러 원격을 함께 사용해요.

### 기능
- MD5/SHA-1 해시를 항상 확인해 파일 무결성을 검증해요.
- 파일 타임스탬프를 보존해요.
- 전체 파일 단위로 부분 동기화를 지원해요.
- Copy 모드로 새롭거나 변경된 파일만 복사해요.
- Sync(단방향) 모드로 디렉터리를 동일하게 만들어요.
- Bisync(양방향) 모드로 두 디렉터리를 상호 동기화해요.
- Check 모드로 파일 해시 일치 여부를 확인해요.
- 서로 다른 클라우드 계정 간에도 동기화가 가능해요.
- 선택적으로 대용량 파일 분할(chunking), 압축, 암호화를 쓸 수 있어요.
- FUSE 마운트(rclone mount)를 지원해요.
- 멀티스레드 다운로드로 로컬 디스크에 빠르게 저장해요.
- HTTP/WebDAV/FTP/SFTP/DLNA를 통해 로컬 또는 원격 파일을 제공해요.

### 설치 및 문서
- 설치 방법은 rclone.org에서 확인할 수 있어요.
- 문서와 설정 가이드는 rclone.org에서 제공해요.
- 변경 로그, FAQ, 포럼 등도 같은 사이트에서 찾아볼 수 있어요.

### 다운로드
- rclone.org/downloads/에서 최신 버전을 다운로드할 수 있어요.

### 라이선스
- MIT 라이선스 하에 무료 소프트웨어이며, COPYING 파일에 자세히 명시돼 있어요.

### 저장소 설명
저장소 소개 문구는 "rsync for cloud storage"이며 Google Drive, S3, Dropbox, Backblaze B2, One Drive, Swift, Hubic, Wasabi, Google Cloud Storage, Azure Blob, Azure Files, Yandex Files 등을 예로 들어요.
