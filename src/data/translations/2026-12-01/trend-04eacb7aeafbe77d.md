---
id: trend-04eacb7aeafbe77d
title: "Breakthrough/PySceneDetect"
titleKo: "Breakthrough/PySceneDetect: 영상 장면 전환 감지 도구·파이썬 라이브러리"
sourceUrl: https://github.com/Breakthrough/PySceneDetect
summary: "PySceneDetect는 Python과 OpenCV로 영상의 장면 컷과 전환을 감지하는 명령줄 도구이자 라이브러리예요. 최신판은 v0.7.2(2026년 10월 11일)이고, ContentDetector·AdaptiveDetector·ThresholdDetector 세 감지기를 제공해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-01
---

GitHub 저장소 README를 읽고 옮겼어요.

### 어떤 프로젝트인가

PySceneDetect는 Python과 OpenCV를 바탕으로 영상에서 장면 컷과 전환을 감지하는 도구예요. 명령줄 프로그램으로도, 가져다 쓰는 Python API로도 쓸 수 있어요. 최신 릴리스는 **v0.7.2(2026년 10월 11일)**예요.

### 설치

- pip: `pip install scenedetect --upgrade`
- 영상 분할 기능에는 ffmpeg나 mkvmerge가 필요해요.
- Windows용 MSI 설치 파일과 포터블 ZIP은 다운로드 페이지에 있어요.
- Docker 이미지 `ghcr.io/breakthrough/pyscenedetect`에는 ffmpeg·mkvmerge까지 모든 의존성이 들어 있어요.

### 명령줄 예시

```
scenedetect -i video.mp4 split-video
scenedetect -i video.mp4 save-images
scenedetect -i video.mp4 time -s 10s
```

차례로 빠른 컷마다 ffmpeg로 영상을 나누고, 컷마다 프레임을 저장하고, 입력의 처음 10초를 건너뛰는 예시예요. Docker로 현재 폴더를 마운트해 `split-video`를 실행하는 예시도 있어요.

### Python API 예시

- `detect("my_video.mp4", ContentDetector())`를 부르면 장면마다 시작·끝 시간이 담긴 목록을 돌려줘요. 목록을 돌며 각 장면의 타임코드와 프레임 번호를 출력할 수 있어요.
- 감지한 뒤 `split_video_ffmpeg("my_video.mp4", scene_list)`로 영상을 나눠요.
- 고급 사용법은 `open_video`, `SceneManager`, `add_detector`를 쓴 뒤 `detect_scenes`, `get_scene_list`를 부르는 방식이에요. README 예시의 `split_video_into_scenes` 함수는 `threshold` 인자를 받고 기본값은 27.0이에요.

### 감지기

- **ContentDetector**: 내용 기반 감지, 기본 예시에 쓰여요.
- **AdaptiveDetector**: 두 번 훑는 방식으로 빠른 카메라 움직임에 더 강해요.
- **ThresholdDetector**: 페이드아웃·페이드인 감지용이에요.

### 개발과 테스트

가상환경을 만들고 `pip install -e ".[dev]"`로 설치해요. 테스트 영상은 `resources` 브랜치에서 받아 `tests/resources/`에 둬요. 테스트에는 ffmpeg와 mkvmerge가 필요한데, ffmpeg가 PATH에 없으면 `imageio-ffmpeg`에 들어 있는 것을 쓰고 mkvmerge 테스트는 따로 설치하지 않으면 건너뛰어요. Windows 빌드는 SignPath Foundation의 무료 인증서로 코드 서명해요.

### 저장소 현황

스타 5300개, 포크 542개, 커밋 1753개예요. 라이선스는 BSD-3-Clause이고 저작권 표기는 "Copyright (C) 2014 Brandon Castellano"예요.
