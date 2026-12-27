#!/usr/bin/env bash
# Copyright (C) <2026> FrameDAG
# SPDX-License-Identifier: Apache-2.0
#
# Validate and collect the license/notice bundle for framedag-edge.
# Usage:
#   scripts/package-notices.sh --check    # verify required files exist
#   scripts/package-notices.sh [OUT_DIR]   # copy into OUT_DIR (default dist/licenses)
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODE="${1:---package}"

REQUIRED=(
  LICENSE
  NOTICE
  THIRD_PARTY_NOTICES.md
  LICENSES/Apache-2.0.txt
  LICENSES/BSD-3-Clause.txt
  LICENSES/BSL-1.0.txt
  third_party/asio/LICENSE_1_0.txt
  third_party/crow/LICENSE
  third_party/ixwebsocket/LICENSE.txt
)

for f in "${REQUIRED[@]}"; do
  if [[ ! -s "${ROOT_DIR}/${f}" ]]; then
    echo "[package-notices] missing required file: ${f}" >&2
    exit 1
  fi
done

if [[ "${MODE}" == "--check" ]]; then
  echo "[package-notices] OK (${#REQUIRED[@]} required files verified)"
  exit 0
fi

OUT_DIR="${MODE}"
mkdir -p "${OUT_DIR}"
for f in "${REQUIRED[@]}"; do
  mkdir -p "${OUT_DIR}/$(dirname "${f}")"
  cp -f "${ROOT_DIR}/${f}" "${OUT_DIR}/${f}"
done
(
  cd "${ROOT_DIR}"
  tar -czf "${OUT_DIR}/framedag-edge-licenses.tar.gz" \
    LICENSE NOTICE THIRD_PARTY_NOTICES.md LICENSES \
    third_party/asio/LICENSE_1_0.txt third_party/crow/LICENSE third_party/ixwebsocket/LICENSE.txt
)
echo "[package-notices] license bundle written to ${OUT_DIR}"
