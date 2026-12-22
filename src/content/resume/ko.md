---
title: 김경호 이력서
name: 김경호
altName: GyeongHo Kim
headline: 풀스택 웹 개발자 · 미디어 스트리밍 / 재생
contacts:
  - me@gyeongho.dev
  - https://gyeongho.dev
  - github.com/GyeongHoKim
  - linkedin.com/in/gyeonghokim2017
---

## 소개

영상 보안 기업에서 3년여간 카메라 영상이 브라우저에 재생되기까지의 전 구간을 개발했습니다. Go로 RTSP/RTP를 HLS·DASH·WebRTC로 변환하고 트랜스코딩과 DRM 암호화를 수행하는 미디어 서버를 만들었고, 브라우저에서 HEVC를 재생하는 클라이언트사이드 WASM 디코더와 WebGPU 렌더러, Fisheye 디와핑, 사내 React 디자인 시스템을 개발했습니다. mp4ff(VP9 암호화), Media over QUIC, ONVIF, WebGPU 분야 오픈소스에 기여하고 직접 만들고 있습니다.

## 핵심 성과

- Go 미디어 서버를 처음부터 직접 개발해 국내 10개 이상 온프레미스 사이트와 미국 SmartConnect 클라우드 서비스에 적용: Live·Event·VOD, 트랜스코딩, DRM·CENC 암호화, TURN
- FFmpeg libavcodec 기반 클라이언트사이드 WASM 디코더(HEVC) 개발: H.264/H.265 전 프로파일을 FHD로 안정 재생
- 사내 프론트엔드 코어 라이브러리 8종과 React 디자인 시스템(컴포넌트 59개) 개발, WebGPU 기반 Fisheye 디와핑 제품 적용
- 클라우드 구성 재설계로 테넌트당 인스턴스 고정비용 추정치 73% 절감($1,100 → $297/월)
- 메인 번들 65% 축소(2,000 kB → 700 kB), 테스트 커버리지 19.4% → 71.3% 향상

## 경력

### 아이디스 (IDIS Co., Ltd.) `2023.07 – 현재`

솔루션 개발실 · 웹 솔루션 개발자 (백엔드: Go, 프론트: TypeScript, 인프라: Terraform)

#### 미디어 서버 `Go, FFmpeg(go-astiav), RTSP/RTP, HLS, DASH, WebRTC`

RTSP만 제공하는 영상 관제 시스템의 영상을 웹 브라우저에서 재생할 수 있게 변환하는 미디어 서버. 처음부터 끝까지 직접 개발

- 국내 SI 사업으로 10개 이상의 온프레미스 사이트에 적용, 미국 SmartConnect 클라우드 서비스에서 안정적으로 운영 중
- 카메라 RTSP/RTP를 RTP over WebSocket, HLS, DASH, WebRTC로 변환·전송. Live, Event, VOD 재생과 play, pause, stop, seek(HLS) 제어 개발
- 브라우저가 재생할 수 없는 코덱의 영상을 재생 가능한 코덱으로 변환하는 트랜스코딩 로직 구현. 변환한 영상을 HLS로 제공하며 ClipArchive 제품에 적용
- ClearKey DRM과 Common Encryption(CENC) 기반 영상 암호화 구현. 브라우저에서 무단으로 내려받은 CCTV 영상은 재생 불가. 이 작업이 오픈소스 mp4ff의 VP9 cenc 암호화 기여로 이어짐
- 외부 STUN 서버를 쓸 수 없는 폐쇄망과 양쪽 모두 Symmetric NAT인 환경에서도 WebRTC 재생이 되도록 TURN 서버 개발
- 멀티 테넌트 클라우드 배포를 위한 테넌트 격리 구현(ISO/IEC 27017 대응), 오토스케일링 상황에서도 올바른 테넌트로 응답 전달. SonarQube 기준 테스트 커버리지 69.4%

#### 클라이언트사이드 WASM 디코더 (HEVC) `FFmpeg libavcodec, WebAssembly(Emscripten), WebGPU, TypeScript`

브라우저가 지원하지 않는 코덱(HEVC)의 CCTV 영상을 서버 변환 없이 클라이언트에서 직접 디코딩해 재생하는 웹 플레이어 라이브러리

- FFmpeg libavcodec으로 디코딩 로직을 직접 구현하고 Emscripten으로 빌드한 WebAssembly H.264/H.265 소프트웨어 디코더 개발. 브라우저의 하드웨어 디코딩 지원 여부와 관계없이 HEVC 영상 재생 가능
- 이 디코더를 탑재한 RTP over WebSocket 기반 멀티프로세스(I/O, 디코더, 렌더러) 플레이어 개발. H.264/H.265 전 프로파일 지원, FHD 영상 안정 재생
- 모니터 주사율을 고려한 WebGPU 렌더러와 프레임 드롭 로직, RTP header extension 기반 프레임 표시·EOS 처리로 재생 품질 개선

#### Fisheye 영상 디와핑 `WebGPU, WebAssembly`

어안(360°) 카메라 한 대의 영상을 웹에서 여러 시점으로 펴서 보는 기능. ClipArchive 미리보기에 적용

- 어안 카메라 영상을 브라우저에서 실시간으로 펴는 WebGPU 기반 디와핑 라이브러리와 영상 처리 파이프라인 개발
- 원근 뷰 4종(ePTZ, Quad, 2P1, Mosaic 3×2), 파노라마 2종, 가상 PTZ 지원. WebGPU 미지원 브라우저를 위한 WebAssembly 버전 제공

#### 디자인 시스템 및 프론트엔드 코어 라이브러리 `React, TypeScript`

IDIS 영상 관제 플랫폼 iNEX 위에 고객 맞춤 웹앱을 만드는 SI 프로젝트들의 공통 기반 라이브러리

- SI 웹앱의 토대가 되는 사내 프론트엔드 코어 라이브러리 8종 개발
- Class Variant 기반 React 디자인 시스템 컴포넌트 라이브러리 개발(컴포넌트 59개)로 SI 프로젝트 개발 속도와 디자인 일관성 확보
- 환경별 자동 로그인과 인증, API 호출을 추상화한 HTTP 클라이언트 라이브러리와 React 래퍼 개발
- 상세한 문서화로 신입 개발자가 문서만으로 SI 업무에 바로 투입. 테스트 커버리지 9.4% → 43.5%(같은 기간 코드 45% 증가)

#### ClipArchive 클라우드 배포 및 제품 개선 `IBM Cloud, Terraform, Docker, CDN, React`

버스 등 차량·모바일 DVR의 영상 클립을 수집·보관하고 브라우저에서 미리 보고 공유하는 서비스. 고객사(테넌트)별 클라우드 배포와 웹앱 개발 담당

- 관리형 Kubernetes를 Linux VSI + Docker Compose로, 관리형 엣지 서비스를 Caddy·NGINX로, Secrets Manager를 Private 버킷으로 대체해 테넌트당 인스턴스 고정비용 추정치를 $1,100에서 $297로 73% 절감(월 730시간 기준)
- CDN과 S3 호환 오브젝트 스토리지, HLS 세그먼트 캐시를 활용한 Egress 비용 절감 방안 도입. Terraform으로 Staging 서버 자동 프로비저닝 구성
- 메인 번들을 코드 스플리팅, Tree-shaking, Lazy import로 65% 축소(2,000 kB → 700 kB)하고 FCP·LCP 개선
- 테스트 커버리지 19.4% → 71.3%(같은 기간 코드 74% 증가). 7개 고객 현장의 UI 피드백 반영

#### AI 전환(AX) `Codex Security, SonarQube, JIRA, MCP, Jenkins, Gerrit`

개발 조직의 AI 전환 과제. AI가 사내 코드와 도구를 직접 다루게 하는 기반과 자동화 파이프라인 구축

- CI 자동 스캔(Codex Security, SonarQube) → JIRA 이슈 자동 등록 → AI가 직접 수정해 패치 제출 → CI/CD 진행으로 이어지는 파이프라인 구축. Staging 서버에서 심각한 취약점 2종 발견
- 사내에서 사용 중인 MCP 서버 개발(Gerrit MCP, IDIS 프로토콜 MCP 등). Gerrit Patchset마다 AI가 코드 리뷰를 남기는 Jenkins 파이프라인 구축
- 사내 라이브러리 사용법을 담은 Agent Skill 5종과 AGENTS.md 작성·배포. 이를 활용해 2개 페이지 개발을 약 7일에 완료(유사한 과거 프로젝트는 약 30일)

## 오픈소스

**Eyevinn/mp4ff** (기여, 2026.10) — Go MP4 라이브러리에 VP9 Common Encryption(cenc) 암호화 지원 추가(merge). 각 프레임 헤더와 superframe index는 평문으로 유지하고 프레임 내부만 블록 단위로 암호화하는 서브샘플 보호 범위 계산 구현

**floatdrop/moq-go** (기여, 2026.08) — Media over QUIC 라이브러리에 DRM 콘텐츠 보호 카탈로그(CMSF, draft-ietf-moq-cmsf-01) 지원 추가(PR #58, merge)

**deepch/RTSPtoWeb** (기여, 2024.12, 2025.07) — RTSP를 웹으로 중계하는 Go 서버의 WebRTC 핸들러와 요청 처리 과정의 race condition 수정

**sourcegraph/zoekt** (기여, 2026.08) — Gerrit 미러링 시 clone URL의 자격증명 인코딩과 자격증명 파일 검증 문제 수정(PR #1145, merge)

**Vega** (제작, 유지보수) — WebCodecs 기반 MP4 플레이어. TransformStream으로 프레임 처리 단계를 연결할 수 있고 Canvas 2D·WebGL·WebGPU 렌더러 지원. npm: @gyeonghokim/vega

**fisheye.js** (제작, 유지보수) — WebGPU 컴퓨트 셰이더로 WebCodecs VideoFrame의 어안 왜곡을 보정하는 라이브러리. OpenCV 어안 모델(Kannala–Brandt)과 ONVIF Media2 렌즈 모델 지원. npm: @gyeonghokim/fisheye.js

**onvif-simulator** (제작, 유지보수) — Go로 만든 ONVIF 장치 시뮬레이터. ONVIF Profile S v1.3의 장치 측 필수 기능을 모두 구현했고, RTSP 서버(H.264/H.265/MJPEG)를 내장하며 CLI·TUI·GUI 모드 제공

## 기술

- **언어** Go, TypeScript, JavaScript
- **스트리밍 · 미디어** RTSP/RTP, HLS, DASH, WebRTC(STUN/TURN), ClearKey DRM, CENC, H.264/H.265, FFmpeg, ONVIF, Media over QUIC
- **웹** React, WebAssembly(Emscripten), WebCodecs, WebGPU, hls.js, Lit / Web Components, Storybook
- **인프라** Docker, Kubernetes(k3s), Terraform, IBM Cloud, CDN, Jenkins, Gerrit, SonarQube

## 대외활동

- **프론트엔드 테스트 전략** · 아이디스 사내 세미나 주최·발표 `2024.11`
- **프론트엔드 코어 라이브러리 소개, 개발 프로세스, CI/CD** · 아이디스 사내 세미나 주최·발표 `2026.04`

## 학력

- **한양대학교** · 전자공학 전공, 빅데이터사이언스 다중전공 (학사) `2018.03 – 2024.02`

## 수상

- **해커톤 대상** · GDSC, Alpaco 주최 · AI 가상 면접 서비스의 GCP 인프라(GCR, GKE, GCS)와 REST API 개발 `2023.12`
