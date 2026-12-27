# Contributing to FrameDAG Media

Thank you for contributing to **FrameDAG Media** — the pure C++20 WebRTC M161 media server and in-tree `edge/` access layer for the FrameDAG ecosystem.

## Architecture Invariants (Read First)

CI enforces several strict invariants on every PR:

1. **Zero Boost** — `./scripts/check_no_boost.sh` must pass. Use standard C++20 or vendored standalone Asio (`third_party/asio`).
2. **Zero Node.js in media core** — Do not introduce `.js`, `package.json`, or `binding.gyp` files under `source/`. The Media Console frontend belongs strictly under `edge/console/`.
3. **2-symbol WebRTC ABI isolation** — `libframedag_rtc_adapter.so` isolates Chromium's `libc++` ABI from host `libstdc++` binaries. CI verifies `nm -D --defined-only build/source/core/rtc_adapter/libframedag_rtc_adapter.so | grep ' T ' | wc -l` equals **2**.
4. **LGPL-only FFmpeg for distribution** — Never enable `--enable-gpl` or `--enable-nonfree` in `docker/Dockerfile` or `scripts/build_ffmpeg_lgpl.sh`. GPL software encoders (`libx264`/`libx265`) stay opt-in for local/CI tests only (`FRAMEDAG_ALLOW_GPL_ENCODERS=1`).
5. **In-tree contracts & edge boundary** — All 14 `.proto` files live in `proto/`. Components under `edge/` communicate with media core only through gRPC and internal token/JWKS contracts.

## Local Build & Test (Ubuntu 24.04)

```bash
./scripts/fetch_webrtc.sh
cmake -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build -j"$(nproc)"
FRAMEDAG_ALLOW_GPL_ENCODERS=1 ctest --test-dir build --output-on-failure --verbose --timeout 60
```

For `edge/console`:

```bash
cd edge/console && npm ci && npm run build
```

## Compliance & PR Checklist

- Preserve upstream Intel/OWT copyright notices where files derive from OWT Server.
- Run `./scripts/package-notices.sh --check` (and `reuse lint` if installed).
- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat(media_hub): ...`, `fix(edge): ...`, `fix(sip): ...`).
- Confirm all 4 CI jobs (`build-and-test`, `sanitizers`, `edge-console-build`, `license-and-sbom`) pass green.

## Code of Conduct

All contributors follow our [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
