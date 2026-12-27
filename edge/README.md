# FrameDAG Edge

[![CI](https://github.com/framedag/framedag-edge/actions/workflows/ci.yml/badge.svg)](https://github.com/framedag/framedag-edge/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-Apache--2.0-emerald.svg)](LICENSE)
[![C++20](https://img.shields.io/badge/C%2B%2B-20-blue.svg)](CMakeLists.txt)

**FrameDAG Edge** 是 [FrameDAG Media](https://github.com/framedag/framedag) 媒体服务器体系的独立边缘接入与管理控制面仓库，包含：

- **Portal (`portal/`)**：WebSocket / WHIP / WHEP 信令与接入网关（`framedag_portal`）
- **Edge API (`api/`)**：HTTP REST、SQLite 状态存储、API Key / JWT / OIDC / Token 签发（`framedag_edge_api`）
- **Edge Console (`console/`)**：React + Vite 管理控制台（`framedag-edge-console`）
- **Demo (`demo/`)**：单文件浏览器测试控制台
- **Contracts (`contracts/`)**：独立 `framedag-contracts` 仓库契约说明（默认使用同级 `../framedag-contracts`，缺失时 CMake 会通过 `FetchContent` 自动拉取，也可通过 `FRAMEDAG_CONTRACTS_ROOT` 指定）
- **SDK (`sdk/`)**：edge 所需的 auth / net / common / cluster client 公共能力
- **Tests (`tests/`)**：Edge API、Portal、认证与 WHIP/WHEP 集成测试

## 与 framedag 媒体核心的关系

```text
浏览器 / 客户端 / 管理员
        │ HTTP / WS / WHIP / WHEP
        ▼
┌────────────── framedag-edge ──────────────┐
│ Portal │ Edge API │ Console               │
└─────────┴───────┬────────┴───────────────┘
                  │ gRPC / Cluster Manager
                  ▼
┌────────────── framedag ───────────────────┐
│ Cluster Manager + WebRTC/Audio/Video/     │
│ MediaHub/Recording/Streaming/SIP agents   │
└───────────────────────────────────────────┘
```

- `framedag-edge` 不包含任何媒体编解码/媒体转发实现；
- Portal 以 `purpose="portal"` 注册到 Cluster Manager，并通过 MediaHub gRPC 完成信令与媒体订阅编排；
- Edge API 管理会话、端点、Token、API Key 与 Portal 配置；
- Edge API 与 Portal 通过 `FRAMEDAG_INTERNAL_TOKEN` 以及 `/internal/tokens/consume`、`/.well-known/jwks.json` 契约协作。

## 构建（C++20 / CMake）

```bash
cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build -j"$(nproc)"
```

默认使用同级 `../framedag` 源码与 `../framedag/build` 构建目录进行集成测试。若路径不同，可显式指定：

```bash
cmake -S . -B build -G Ninja \
  -DFRAMEDAG_CORE_ROOT=/path/to/framedag \
  -DFRAMEDAG_CORE_BUILD=/path/to/framedag/build
```

仅构建二进制（不运行集成测试）：

```bash
cmake -S . -B build -G Ninja -DFRAMEDAG_EDGE_BUILD_TESTS=OFF
```

构建产物：

- `build/bin/framedag_edge_api`
- `build/bin/framedag_portal`

## 构建 Edge Console

```bash
cd console
npm ci
npm run build
```

Edge API 可通过 `--demo-dir <path>` 托管控制台构建产物（`console/dist` 或 `demo/`）。

## 运行

先启动 framedag 媒体核心（Cluster Manager 与各媒体 Agent），再启动 edge 服务：

```bash
./scripts/start_edge.sh start
./scripts/start_edge.sh status
./scripts/start_edge.sh stop
```

共用环境变量：

- `FRAMEDAG_PID_DIR`（默认 `/tmp/framedag-cpp20`，与 framedag 核心共享 `internal.token`）
- `FRAMEDAG_IP`、`FRAMEDAG_CLUSTER_PORT`、`FRAMEDAG_MEDIA_HUB_PORT`
- `FRAMEDAG_EDGE_API_PORT`、`FRAMEDAG_PORTAL_PORT`、`FRAMEDAG_DB_PATH`
- `FRAMEDAG_BOOTSTRAP_API_KEY`、`FRAMEDAG_TLS_CERT`、`FRAMEDAG_TLS_KEY`、`FRAMEDAG_DEMO_DIR`
- Edge API `--upload-dir` / `[api] upload_dir`（默认 `<db 目录>/uploads`）

### 本地视频 streaming-in 上传

`POST /v1/sessions/:session/streaming-ins` 支持三种来源：

```json
{ "url": "/shared/videos/sample.webm", "transportProtocol": "tcp" }
```

```json
{ "filename": "sample.webm", "contentBase64": "<base64 bytes>", "transportProtocol": "tcp" }
```

- `contentBase64` 会写入 `upload_dir`（文件名中的目录分隔符与特殊字符会被清理），并以绝对路径启动 StreamingAgent；
- 删除对应 `DELETE /v1/sessions/:session/media-streams/:id` 时会同时删除该上传文件；启动失败也会立即删除临时文件。

## 测试

```bash
ctest --test-dir build --output-on-failure --timeout 60
```

测试覆盖：

- `test_edge_api`：REST API、会话、媒体流 OAM 代理与 streaming-in 上传校验
- `test_auth_and_oidc`：Ed25519 JWT、Refresh Cookie 轮换、API Key、OIDC
- `test_p1_reliability`：Cluster Worker 重连、Portal/Management 可靠性
- `test_portal_e2e`：完整 Portal WebSocket / SFU / MCU 工作流
- `test_streaming_and_whip_whep`：Streaming Agent + Portal WHIP/WHEP
- `test_tls_wss_https`：HTTPS / WSS / Token 校验

## 许可证

Apache-2.0（见 [`LICENSE`](LICENSE)、[`NOTICE`](NOTICE)）。

- 第三方组件与依赖许可证汇总见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。
- 分发二进制/构建产物时请一并附带 `LICENSE`、`NOTICE`、`THIRD_PARTY_NOTICES.md` 及 `third_party/` 下各组件的许可文本（Asio、Crow、IXWebSocket 等）。
