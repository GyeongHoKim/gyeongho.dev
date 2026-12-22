---
title: GyeongHo Kim - Resume
name: GyeongHo Kim
headline: Full-Stack Web Engineer · Video Streaming & Playback
contacts:
  - Seoul, South Korea
  - me@gyeongho.dev
  - https://gyeongho.dev
  - github.com/GyeongHoKim
  - linkedin.com/in/gyeonghokim2017
---

## Summary

Full-stack engineer with 3+ years building video delivery end to end: Go media servers that turn camera RTSP/RTP into HLS, DASH and WebRTC with transcoding and DRM, a client-side WebAssembly HEVC decoder with a WebGPU renderer, and the React design system behind the products. Open-source contributor across the streaming stack (mp4ff, Media over QUIC, ONVIF, WebGPU).

## Experience

### IDIS Co., Ltd. `Jul 2023 – Present`

Web Solutions Developer, Solution Development Division (backend: Go, frontend: TypeScript, infrastructure: Terraform)

#### Media server `built from scratch; runs at 10+ on-premises sites in Korea and in the SmartConnect cloud service in the US`

- Designed and built the Go media server end to end: it brings RTSP-only surveillance video to browsers as RTP-over-WebSocket, HLS, DASH and WebRTC, with live, event and VOD playback and play, pause, stop and HLS seek.
- Implemented transcoding into browser-playable codecs, served as HLS; this is the playback path the ClipArchive product ships.
- Implemented content encryption and ClearKey DRM (Common Encryption) so footage downloaded without authorization cannot be played; this work led to my VP9 cenc contribution to mp4ff.
- Developed a TURN server so WebRTC works in closed networks without external STUN and with symmetric NAT on both sides.
- Implemented tenant isolation for multi-tenant cloud deployment (ISO/IEC 27017) that holds under autoscaling; 69.4% test coverage.

#### Client-side WASM decoder (HEVC) `plays codecs the browser cannot decode, with no server-side conversion`

- Wrote a WebAssembly H.264/H.265 software decoder (custom decoding logic on FFmpeg's libavcodec, compiled with Emscripten) so HEVC video plays in the browser regardless of hardware-decoding support.
- Built the multi-process player around it (separate I/O, decoder, renderer) for RTP over WebSocket: every H.264/H.265 profile, stable at Full HD, with a WebGPU renderer paced to the display refresh rate.

#### Fisheye dewarping `views one 360° camera from many angles in the browser; used in the ClipArchive preview`

- Built the WebGPU dewarping library and video pipeline: 4 perspective layouts (ePTZ, Quad, 2P1, Mosaic 3×2), 2 panoramic modes and virtual PTZ, with a WebAssembly build for browsers without WebGPU.

#### Design system and core frontend libraries `shared foundation of the custom web apps built on IDIS's iNEX platform`

- Built the 8 core frontend libraries (React, TypeScript), including a 59-component design system and HTTP client libraries; documentation let a new hire start project work unaided. Raised line coverage from 9.4% to 43.5% while the code grew 45%.

#### ClipArchive cloud delivery `cloud archive for video clips pulled from vehicle and mobile DVRs, deployed per customer tenant`

- Cut the estimated fixed infrastructure cost per tenant by 73% ($1,100 → $297 per month) by replacing managed Kubernetes with Linux VMs and Docker Compose, the managed edge service with Caddy and NGINX, and the secrets service with private object storage; introduced Terraform and CDN-based HLS delivery.
- Shrank the web app's main bundle 65% (2,000 kB → 700 kB); raised line coverage from 19.4% to 71.3% while the code grew 74%.

#### AI transformation `letting AI agents work directly on the R&D organization's code and tools`

- Built a pipeline in which CI scans (Codex Security, SonarQube) file Jira issues, an AI agent fixes them and submits the patch, and CI/CD takes it from there; the scans found 2 serious vulnerabilities on staging.
- Built MCP servers used in-house (Gerrit, IDIS protocol), published 5 agent skills, and set up AI review of every Gerrit patchset.

## Open source

**Eyevinn/mp4ff** (contributor, Go) — Added VP9 Common Encryption (cenc) support, merged Oct 2026: subsample protection that keeps each frame header and the superframe index in the clear, with block-aligned encryption within each frame.

**floatdrop/moq-go** (contributor, Go) — PR #58, merged Aug 2026: CMSF DRM content-protection catalog support for Media over QUIC.

**deepch/RTSPtoWeb** (contributor, Go) — Fixed race conditions in the WebRTC handler and request handling (2024, 2025).

**Own projects** — **Vega**: WebCodecs MP4 player with a TransformStream frame pipeline. **fisheye.js**: WebGPU fisheye undistortion for VideoFrames. **onvif-simulator** (Go): ONVIF Profile S device simulator with an RTSP server.

## Skills

- **Languages** Go, TypeScript, JavaScript
- **Streaming & media** RTSP/RTP, HLS, DASH, WebRTC, STUN/TURN, ClearKey DRM, CENC, H.264/H.265, FFmpeg, ONVIF, MoQ
- **Web** React, WebAssembly (Emscripten), WebCodecs, WebGPU, hls.js, Lit / Web Components, Storybook
- **Infrastructure** Docker, Kubernetes (k3s), Terraform, IBM Cloud, CDN, Jenkins, Gerrit, SonarQube

## Education, awards & talks

- **Hanyang University** — Bachelor, Electronic Engineering (double major: Big Data Science) `Mar 2018 – Feb 2024`

Grand Prize, GDSC and Alpaco hackathon (Dec 2023) · Two internal engineering seminars at IDIS: frontend testing strategy (Nov 2024); core frontend libraries and CI/CD (Apr 2026).
