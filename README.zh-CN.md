<p align="center">
  <img src="brand/framedag-mark.svg" alt="FrameDAG Media" width="76" height="76" />
</p>

<h1 align="center">FrameDAG Media</h1>

<p align="center">
  <strong>纯 C++20 WebRTC 与流媒体服务器（WebRTC M161 · 零 Node.js · 零 Boost · 2 符号 ABI 隔离）</strong><br/>
  <a href="https://github.com/framedag/framedag">FrameDAG</a> 视觉平台的伴生媒体核心，也可完全独立部署
</p>

<p align="center">
  <a href="https://github.com/framedag/framedag-media/actions/workflows/ci.yml"><img src="https://github.com/framedag/framedag-media/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-10B981.svg" alt="License: Apache-2.0" /></a>
  <a href="CMakeLists.txt"><img src="https://img.shields.io/badge/C%2B%2B-20-blue.svg" alt="C++20" /></a>
  <a href="https://github.com/framedag/framedag-media/discussions"><img src="https://img.shields.io/badge/Community-Discussions-7C3AED.svg" alt="Discussions" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong> · <a href="https://framedag.com">官网</a> · <a href="https://github.com/framedag/framedag">旗舰视觉平台</a> · <a href="CONTRIBUTING.md">参与贡献</a>
</p>

---

## 简介

**FrameDAG Media** 是基于 [Open WebRTC Toolkit (OWT Server)](https://github.com/open-webrtc-toolkit/owt-server) 彻底重构的纯 **C++20** 实时音视频与 WebRTC 媒体服务器：全面移除遗留 **Node.js**、**`node-gyp`**、**RabbitMQ**、**Boost** 与 legacy WebRTC M59/M88，统一升级至 **Shiguredo WebRTC M161**，并通过动态库 `libframedag_rtc_adapter.so` 将 Chromium `libc++` ABI 彻底隔离在 **仅 2 个导出符号**之后（每次 CI 自动校验）。

可作为独立 SFU/MCU、WHIP/WHEP、录制、推拉流、跨集群级联与 SIP 媒体服务器使用，也可通过标准 WHIP/WHEP/REST 与旗舰视觉编排平台 [**FrameDAG**](https://github.com/framedag/framedag) 无缝对接。完整五阶段重构说明见 [`doc/cpp20_architecture_refactor.md`](doc/cpp20_architecture_refactor.md)。

## 系统架构

```mermaid
flowchart TB
  Clients["浏览器 / 客户端 / SIP 终端<br/>（WebSocket · WHIP · WHEP · SIP/RTP）"]

  subgraph Edge["仓内边缘接入子项目（edge/）"]
    Portal["framedag_portal (:8080)<br/>WS / WHIP / WHEP 信令网关"]
    EdgeAPI["framedag_edge_api (:3000)<br/>REST · SQLite · JWT/OIDC"]
    Console["Media Console<br/>（React + Vite）"]
  end

  subgraph Core["媒体核心服务（source/）"]
    CM["framedag_cluster_manager (:10080)<br/>gRPC 集群调度与心跳"]
    Hub["framedag_media_hub (:50054)<br/>会话编排与跨集群级联"]
    Agents["webrtc_agent · audio_agent · video_agent<br/>recording_agent · streaming_agent · sip_gateway"]
    Adapter["libframedag_rtc_adapter.so<br/>WebRTC M161 · 仅导出 2 个 C 符号"]
  end

  Clients --> Edge
  Edge --> CM
  Edge --> Hub
  CM <--> Agents
  Hub <--> Agents
  Agents --> Adapter
```

## 核心工程亮点

- **严格的 2 符号 WebRTC ABI 隔离**：宿主 C++20 服务统一使用标准 `libstdc++`，WebRTC M161（`libc++`）封装于 `libframedag_rtc_adapter.so` 内，CI 强制校验 `nm -D --defined-only` 仅导出 2 个 `T` 符号。
- **零 Node.js / 零 Boost / 零 RabbitMQ**：服务间采用 gRPC + OpenSSL 3 TLS Internal TCP 通信，CI 自动执行 `./scripts/check_no_boost.sh` 与 `source/` 零 JS 产物校验。
- **现代 WebRTC 互通能力**：Trickle ICE 与 TURN 中继（UDP/TCP/TLS）、Simulcast（`a=rid:` / `a=simulcast:`）、动态 SSRC 绑定、RFC 4585 RTCP PLI/NACK/FIR/TWCC，以及基于 FFmpeg 6 + WebRTC M161 的 **H.265 (HEVC)** 与 **AV1** 端到端链路。
- **零转码服务端录制**：`MediaRecorder`（`libavformat`）将 VP8/VP9/H.264/H.265/AV1 + Opus/PCMU/PCMA 直接复用封装为 **MKV / WebM / fragmented MP4**，自动提取 Annex-B SPS/PPS/VPS 写入 MP4 `extradata`。
- **硬件编码自动探测与 LGPL 安全回退**：支持 `FRAMEDAG_HW_ACCEL=auto|vaapi|nvenc`，不可用时回退至宽松/LGPL 软编（`libvpx`、`libopenh264`、`libkvazaar`、`libaom-av1`、`libsvtav1`）；GPL 编码器 `libx264`/`libx265` 默认禁用。
- **推拉流、跨集群级联与纯 C++20 SIP 网关**：支持 RTMP/FLV/HLS/MPEG-TS/RTSP、跨集群 `CascadeBridge` 与零 `libre` 依赖的轻量化 RFC 3261 UDP SIP + RFC 3550/6184 RTP 网关。
- **生产可观测性与全绿 CI**：Prometheus `/metrics`（`--metrics-port`）、集群心跳自动重连、HMAC 签名 WebSocket `relogin` 恢复、媒体核心 + Edge 6 项端到端测试（Release 与 ASan+UBSan 双重验证）及 REUSE/SBOM 合规检查。

## 服务清单（10 个 C++20 二进制）

| 服务 | 默认端口 | 协议 | 目录 |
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
| `framedag_portal` | `8080` | WebSocket / WHIP / WHEP 信令网关 | `edge/portal/` |

## 构建与测试（Ubuntu 24.04）

全部 14 个 Protobuf/gRPC 契约已收口至仓内 [`proto/`](proto/)，边缘接入与控制台位于 [`edge/`](edge/README.md)，无需额外克隆外部仓库。

```bash
# 1. 拉取 Shiguredo WebRTC M161 及匹配的 Clang / libc++
./scripts/fetch_webrtc.sh

# 2. CMake + Ninja 构建（同时构建媒体核心与 edge/）
cmake -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build -j"$(nproc)"

# 3. 运行媒体核心 + Edge 全量单元测试与集成测试
# 注：Ubuntu 系统 FFmpeg 为 GPL 构建，本地测试需显式放行；生产分发请使用 scripts/build_ffmpeg_lgpl.sh。
FRAMEDAG_ALLOW_GPL_ENCODERS=1 ctest --test-dir build --output-on-failure --verbose --timeout 60
```

### 本地运行

```bash
# 明文开发模式
./scripts/start_framedag.sh start
./edge/scripts/start_edge.sh start
# 访问浏览器 Demo / Media Console: http://127.0.0.1:3000/

./edge/scripts/start_edge.sh stop
./scripts/start_framedag.sh stop
```

<details>
<summary><strong>HTTPS / WSS + TURN 模式与 Docker</strong></summary>

```bash
# 1. 生成自签名开发证书 (SAN: localhost, 127.0.0.1)
./scripts/gen_dev_certs.sh certs

# 2. 媒体核心启用 STUN/TURN 启动
FRAMEDAG_STUN_SERVER="stun.example.com" FRAMEDAG_STUN_PORT="3478" \
FRAMEDAG_TURN_SERVER="turn.example.com" FRAMEDAG_TURN_PORT="3478" \
FRAMEDAG_TURN_USER="user" FRAMEDAG_TURN_PASS="pass" FRAMEDAG_TURN_TRANSPORT="udp" \
./scripts/start_framedag.sh start

# 3. 以 TLS 启动 Edge API / Portal
FRAMEDAG_TLS_CERT="$PWD/certs/cert.pem" \
FRAMEDAG_TLS_KEY="$PWD/certs/key.pem" ./edge/scripts/start_edge.sh start
```

多阶段 Docker 构建（内置 LGPL-only FFmpeg）与 systemd 单元分别位于 [`docker/Dockerfile`](docker/Dockerfile) 与 `deploy/systemd/framedag.service`。

</details>

## 来源与致谢

FrameDAG Media 基于 [Open WebRTC Toolkit (OWT Server)](https://github.com/open-webrtc-toolkit/owt-server)（Copyright (C) Intel Corporation 及 OWT-Server 贡献者，Apache-2.0）开发并保留上游 git 历史。详见 [`NOTICE`](NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。

## 参与贡献与许可证

- 贡献规范见 [`CONTRIBUTING.md`](CONTRIBUTING.md)（2 符号 ABI 隔离、零 Boost、LGPL FFmpeg 与 REUSE 规范）
- 社区交流：[GitHub Discussions](https://github.com/framedag/framedag-media/discussions) · 安全反馈：[`SECURITY.md`](SECURITY.md)
- 开源协议：**Apache-2.0**（[`LICENSE`](LICENSE)、[`NOTICE`](NOTICE)）。二进制/容器分发须使用 [`scripts/build_ffmpeg_lgpl.sh`](scripts/build_ffmpeg_lgpl.sh) 构建的 **LGPL-only FFmpeg**。
