# FrameDAG Edge Third-Party Notices

This document summarizes third-party software used by `framedag-edge`.

## Vendored libraries (tracked in `third_party/`)

| Component | License | License file |
| --- | --- | --- |
| Asio (standalone) | Boost Software License 1.0 | `third_party/asio/LICENSE_1_0.txt` |
| Crow | BSD-3-Clause | `third_party/crow/LICENSE` |
| IXWebSocket | BSD-3-Clause | `third_party/ixwebsocket/LICENSE.txt` |

## System / dynamically linked libraries (not vendored)

| Component | License | Notes |
| --- | --- | --- |
| gRPC | Apache-2.0 | |
| protobuf | BSD-3-Clause | |
| OpenSSL | Apache-2.0 | |
| spdlog | MIT | |
| nlohmann_json | MIT | |
| SQLite3 | Public Domain | |
| OpenCV | Apache-2.0 | if linked by edge targets |
| GTest | BSD-3-Clause | Tests only |

## Frontend (console/)

Locked dependency tree is in `console/package-lock.json`. Audited packages are
predominantly MIT, ISC, Apache-2.0, BSD-3-Clause, 0BSD and BlueOak-1.0.0; two
build-time packages (`lightningcss`, `lightningcss-linux-x64-gnu`) are MPL-2.0.
Retain their license/copyright notices (and MPL-2.0 license text) when
redistributing built console assets.

## Redistribution checklist

Include `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md` and the license files
under `third_party/{asio,crow,ixwebsocket}/` with any source or binary
distribution. Add applicable license texts for dynamically linked libraries
when shipping binaries or container images.
