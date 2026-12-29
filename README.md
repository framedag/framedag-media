<p align="center">
  <img src="brand/framedag-mark.svg" alt="FrameDAG Media" width="76" height="76" />
</p>

<h1 align="center">FrameDAG Media</h1>

<p align="center">
  <strong>Pure C++20 WebRTC &amp; Media Server (WebRTC M161 · Zero Node.js · Zero Boost · 2-Symbol ABI Isolation)</strong><br/>
  Companion media core for <a href="https://github.com/framedag/framedag">FrameDAG</a> — also runs completely standalone
</p>

<p align="center">
  <a href="https://github.com/framedag/framedag-media/actions/workflows/ci.yml"><img src="https://github.com/framedag/framedag-media/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-10B981.svg" alt="License: Apache-2.0" /></a>
  <a href="CMakeLists.txt"><img src="https://img.shields.io/badge/C%2B%2B-20-blue.svg" alt="C++20" /></a>
  <a href="https://github.com/framedag/framedag-media/discussions"><img src="https://img.shields.io/badge/Community-Discussions-7C3AED.svg" alt="Discussions" /></a>
</p>

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a> · <a href="https://framedag.com">Website</a> · <a href="https://github.com/framedag/framedag">Flagship Platform</a> · <a href="CONTRIBUTING.md">Contributing</a>
</p>

---

## Overview

**FrameDAG Media** is a pure **C++20** rewrite of the [Open WebRTC Toolkit (OWT Server)](https://github.com/open-webrtc-toolkit/owt-server) media stack. It removes legacy **Node.js**, **`node-gyp`**, **RabbitMQ**, **Boost**, and WebRTC M59/M88, upgrades to **Shiguredo WebRTC M161**, and isolates Chromium's `libc++` ABI behind a shared library (`libframedag_rtc_adapter.so`) that exports **only 2 symbols** — verified automatically on every CI run.

Use it standalone for SFU/MCU conferencing, WHIP/WHEP ingress/egress, recording, streaming, cascading, and SIP, or pair it with [**FrameDAG**](https://github.com/framedag/framedag) for real-time visual DAG AI pipelines.

See [`doc/cpp20_architecture_refactor.md`](doc/cpp20_architecture_refactor.md) for the full 5-phase C++20 refactoring architecture.

## Architecture

```mermaid
flowchart TB
  Clients["Browsers / Clients / SIP Phones<br/>(WebSocket · WHIP · WHEP · SIP/RTP)"]

  subgraph Edge["In-Tree Edge Subproject (edge/)"]
    Portal["framedag_portal (:8080)<br/>WS / WHIP / WHEP Signaling"]
    EdgeAPI["framedag_edge_api (:3000)<br/>REST · SQLite · JWT/OIDC"]
    Console["Media Console<br/>(React + Vite)"]
  end

  subgraph Core["Media Core Services (source/)"]
    CM["framedag_cluster_manager (:10080)<br/>gRPC Scheduling & Heartbeats"]
    Hub["framedag_media_hub (:50054)<br/>Session Graph & Cascade Bridge"]
    Agents["webrtc_agent · audio_agent · video_agent<br/>recording_agent · streaming_agent · sip_gateway"]
    Adapter["libframedag_rtc_adapter.so<br/>WebRTC M161 · 2 Exported C Symbols"]
  end

  Clients --> Edge
  Edge --> CM
  Edge --> Hub
  CM <--> Agents
  Hub <--> Agents
  Agents --> Adapter
```

## Key Engineering Highlights

- **Strict 2-Symbol WebRTC ABI Isolation** — Host C++20 services link against standard `libstdc++`; WebRTC M161 (`libc++`) is hermetically sealed inside `libframedag_rtc_adapter.so` with CI verifying `nm -D --defined-only` exports exactly 2 `T` symbols.
- **Zero Node.js / Zero Boost / Zero RabbitMQ** — Pure C++20 services communicating via gRPC and OpenSSL 3 TLS-enabled Internal TCP. CI enforces `./scripts/check_no_boost.sh` and zero JS artifacts under `source/`.
- **Modern WebRTC Interop** — Trickle ICE & TURN relay (UDP/TCP/TLS), Simulcast (`a=rid:` / `a=simulcast:`), dynamic SSRC binding, RFC 4585 RTCP PLI/NACK/FIR/TWCC, and **H.265 (HEVC)** + **AV1** via FFmpeg 6 + WebRTC M161.
- **Zero-Transcode Server Recording** — `MediaRecorder` (`libavformat`) muxes VP8/VP9/H.264/H.265/AV1 + Opus/PCMU/PCMA directly into **MKV / WebM / fragmented MP4**, extracting Annex-B SPS/PPS/VPS extradata automatically.
- **Hardware Encoding with LGPL-Safe Fallback** — Auto-probes NVENC/VAAPI (`FRAMEDAG_HW_ACCEL=auto|vaapi|nvenc`), falling back to permissive/LGPL software encoders (`libvpx`, `libopenh264`, `libkvazaar`, `libaom-av1`, `libsvtav1`). GPL encoders (`libx264`/`libx265`) are disabled by default.
- **Streaming, Cascading & Pure C++20 SIP** — RTMP/FLV/HLS/MPEG-TS/RTSP ingest & egress, cross-cluster `CascadeBridge`, and a lightweight RFC 3261 UDP SIP + RFC 3550/6184 RTP gateway (zero `libre` dependency).
- **Production Operations & CI** — Prometheus `/metrics` (`--metrics-port`), automatic cluster `KeepAlive`/re-join, HMAC-signed WebSocket `relogin`, in-tree Edge integration tests under both **Release** and **ASan + UBSan**, and automated REUSE/SBOM policy checks.

## Services (10 C++20 Binaries)

| Service | Default Port | Protocol | Directory |
| --- | --- | --- | --- |
| `framedag_cluster_manager` | `10080` | gRPC | `source/cluster_manager/cpp/` |
| `framedag_webrtc_agent` | `50051` | gRPC + Trickle ICE / TURN / DTLS-SRTP | `source/agent/webrtc/` |
| `framedag_audio_agent` | `50052` | gRPC + Internal TCP(S) | `source/agent/audio/` |
| `framedag_video_agent` | `50053` | gRPC + Internal TCP(S) | `source/agent/video/` |
| `framedag_media_hub` | `50054` | gRPC + Cascade Internal TCP(S) | `source/agent/media_hub/` |
| `framedag_recording_agent` | `50055` | gRPC + Internal TCP(S) → MKV/MP4/WebM | `source/agent/recording/` |
| `framedag_streaming_agent` | `50056` | gRPC + FFmpeg 6 RTMP/HLS/FLV/RTSP | `source/agent/streaming/` |
| `framedag_sip_gateway` | `50058` / UDP `5060` | gRPC + RFC 3261 SIP/RTP | `source/agent/sip/` |
| `framedag_edge_api` | `3000` | HTTP(S) REST + SQLite + JWT/OIDC | `edge/api/` |
| `framedag_portal` | `8080` | WebSocket / WHIP / WHEP signaling | `edge/portal/` |

## Build & Test (Ubuntu 24.04)

All 14 protobuf/gRPC contracts live in-tree under [`proto/`](proto/), and Edge Portal/API/Console/tests live under [`edge/`](edge/README.md) — no sibling repos required.

```bash
# 1. Fetch Shiguredo WebRTC M161 and matching Clang / libc++
./scripts/fetch_webrtc.sh

# 2. Build media core + edge/ (CMake + Ninja)
cmake -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build -j"$(nproc)"

# 3. Run full unit + edge end-to-end CTest suite
# Note: Ubuntu's system FFmpeg is GPL-built; production builds use scripts/build_ffmpeg_lgpl.sh.
FRAMEDAG_ALLOW_GPL_ENCODERS=1 ctest --test-dir build --output-on-failure --verbose --timeout 60
```

### Run Locally

```bash
# Plain HTTP/WS dev mode
./scripts/start_framedag.sh start
./edge/scripts/start_edge.sh start
# Open browser Demo / Media Console: http://127.0.0.1:3000/

./edge/scripts/start_edge.sh stop
./scripts/start_framedag.sh stop
```

<details>
<summary><strong>HTTPS / WSS + TURN mode &amp; Docker</strong></summary>

```bash
# 1. Generate self-signed dev certs (SAN: localhost, 127.0.0.1)
./scripts/gen_dev_certs.sh certs

# 2. Start media core with STUN/TURN
FRAMEDAG_STUN_SERVER="stun.example.com" FRAMEDAG_STUN_PORT="3478" \
FRAMEDAG_TURN_SERVER="turn.example.com" FRAMEDAG_TURN_PORT="3478" \
FRAMEDAG_TURN_USER="user" FRAMEDAG_TURN_PASS="pass" FRAMEDAG_TURN_TRANSPORT="udp" \
./scripts/start_framedag.sh start

# 3. Start Edge API / Portal with TLS
FRAMEDAG_TLS_CERT="$PWD/certs/cert.pem" \
FRAMEDAG_TLS_KEY="$PWD/certs/key.pem" ./edge/scripts/start_edge.sh start
```

Multi-stage Docker build (with LGPL-only FFmpeg) and systemd unit live in [`docker/Dockerfile`](docker/Dockerfile) and `deploy/systemd/framedag.service`.

</details>

## Upstream Attribution

FrameDAG Media is based on [Open WebRTC Toolkit (OWT Server)](https://github.com/open-webrtc-toolkit/owt-server) (Copyright (C) Intel Corporation and OWT-Server contributors, Apache-2.0) and retains the upstream git history. See [`NOTICE`](NOTICE) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for file-level attribution and modification summaries.

## Contributing & License

- Read [`CONTRIBUTING.md`](CONTRIBUTING.md) (ABI isolation, zero-Boost, LGPL FFmpeg, and REUSE rules)
- Join [GitHub Discussions](https://github.com/framedag/framedag-media/discussions) · Security issues: [`SECURITY.md`](SECURITY.md)
- Licensed under **Apache-2.0** ([`LICENSE`](LICENSE), [`NOTICE`](NOTICE)). Distribution builds must use **LGPL-only FFmpeg** via [`scripts/build_ffmpeg_lgpl.sh`](scripts/build_ffmpeg_lgpl.sh).
