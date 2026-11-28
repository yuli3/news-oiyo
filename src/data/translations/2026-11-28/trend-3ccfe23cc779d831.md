---
id: trend-3ccfe23cc779d831
title: "Rvoip: Rust로 구현한 VoIP 스택"
sourceUrl: https://github.com/eisenzopf/rvoip
summary: "rvoip은 SIP, RTP, WebRTC, QUIC 계열 전송, 음성 AI 에이전트를 하나의 통화 모델로 묶은 Rust 라이브러리예요. 별도 SIP 서버나 미디어 서버 없이 앱 코드에서 바로 통화를 처리하며, RFC 7502 벤치마크 결과를 공개했어요."
translationStatus: partial
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub 저장소 eisenzopf/rvoip의 README를 옮겼어요. README가 매우 길어 앞부분(소개, 성능, 빠른 시작, 크레이트 선택, 세 가지 사용 경로)까지만 읽었고, 그 뒤 구조 설명과 상호운용 증거 부분은 읽지 못했어요.

### rvoip이란

rvoip은 통신 애플리케이션을 만드는 Rust 라이브러리예요. SIP, RTP, WebRTC, QUIC/WebTransport/WebSocket 대화, Media over QUIC, 음성 AI 에이전트가 하나의 통화 모델을 공유해요. 애플리케이션 옆에 따로 배포하는 서버가 아니라 라이브러리라서, 시그널링·미디어·코덱·NAT 통과·보안이 모두 이 워크스페이스의 크레이트로 들어 있어요. 별도 SIP 프록시, 미디어 서버, RTP 엔진을 설치하지 않고 코드에서 바로 통화가 나가요. README는 Asterisk, FreeSWITCH, Jambonz, Kamailio, OpenSIPS와의 상호운용 검증을 릴리스 게이트로 두고 있다고 설명해요.

### 공개된 성능(0.5.0 기준)

AWS c8i.4xlarge(16 vCPU) 한 대에서 rvoip 프로세스 하나를 RFC 7501/7502 벤치마크로 측정했어요.

- SIP over TLS 시그널링만: 최대 8,348 CPS
- SIP over UDP 시그널링만: 최대 8,256 CPS
- TLS + SRTP, G.711, 10초 통화: 최대 1,124 CPS(동시 통화 약 11,200)
- UDP + RTP, G.711, 10초 통화: 최대 1,204 CPS(동시 통화 약 12,000)

2배 부하에서는 최대 CPS로 계속 받고 초과분은 빠른 503으로 거절하며 부하가 줄면 깔끔하게 회복한다고 해요. 다만 동시 통화 수는 CPS × 10초로 계산한 값이고 실측 최대치가 아니며, B2BUA 모드·등록·트랜스코딩·WebRTC(DTLS-SRTP)·장애조치는 아직 측정하지 않았다고 밝혀요.

### 빠른 시작

`rvoip-sip = "0.5.1"`과 `tokio` 의존성을 추가하면, 루프백에서 Bob이 받고 Alice가 걸고 끊는 예제를 PBX나 계정, 네트워크 설정 없이 노트북에서 돌릴 수 있어요. 저장소를 받아 `cargo run -p rvoip-sip --example endpoint_local_call`로도 실행돼요. `examples/`는 실제 마이크 오디오, PBX 등록, 보류/DTMF, 전환, SRTP·TLS, IVR, B2BUA, 브라우저·음성 AI 게이트웨이 순으로 이어져요.

### 크레이트는 하나만

워크스페이스에는 크레이트 47개가 있지만 보통 하나만 의존하면 돼요.

- SIP 전화, PBX, IVR, 레지스트라, 프록시, B2BUA, 트렁크 게이트웨이: `rvoip-sip`
- SIP와 브라우저(WebRTC) 발신자를 잇는 서버: `rvoip`의 `app` 기능
- 호스팅 음성 에이전트(Vapi) 연결: `app`, `vapi` 기능
- 자체 ASR/TTS/대화 파이프라인과 서명된 vCon: `voip-3` 기능
- 네이티브·모바일·임베디드 클라이언트: `rvoip-client`

`rvoip-sip`이 릴리스 게이트를 거친 핵심 제품이고, 서명된 상호운용 증명이 있는 유일한 크레이트라고 해요.

### 세 가지 경로

1. **SIP 텔레포니**: `Endpoint`, `StreamPeer`, `CallbackPeer`, `UnifiedCoordinator` 네 가지 API가 단순한 것부터 세밀한 제어 순으로 있어요. 보안·전송은 다른 API가 아니라 설정으로 바꿔요.
2. **브라우저·교차 전송 게이트웨이**: `RvoipApp` 빌더 하나로 SIP, WebRTC, UCTP 리스너와 역할·라우팅을 선언해요.
3. **음성 AI**: `rvoip-vapi`가 Vapi의 양방향 오디오 WebSocket을 직접 다루고, `rvoip-harness`는 ASR·TTS·대화·녹음 공급자 트레이트를 제공해요.
