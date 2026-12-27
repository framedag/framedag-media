#!/usr/bin/env bash
# Copyright (C) <2026> FrameDAG
# SPDX-License-Identifier: Apache-2.0

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

if [[ -n "${FRAMEDAG_EDGE_BUILD_DIR:-}" ]]; then
  BUILD_DIR="${FRAMEDAG_EDGE_BUILD_DIR}"
elif [[ -x "${ROOT_DIR}/../build/bin/framedag_edge_api" ]]; then
  BUILD_DIR="${ROOT_DIR}/../build"
else
  BUILD_DIR="${ROOT_DIR}/build"
fi
PID_DIR="${FRAMEDAG_PID_DIR:-/tmp/framedag-cpp20}"
LOG_DIR="${FRAMEDAG_LOG_DIR:-${PID_DIR}/logs}"
IP="${FRAMEDAG_IP:-127.0.0.1}"

CM_PORT="${FRAMEDAG_CLUSTER_PORT:-10080}"
MEDIA_HUB_PORT="${FRAMEDAG_MEDIA_HUB_PORT:-50054}"
API_PORT="${FRAMEDAG_EDGE_API_PORT:-3000}"
PORTAL_PORT="${FRAMEDAG_PORTAL_PORT:-8080}"
DB_PATH="${FRAMEDAG_DB_PATH:-${PID_DIR}/framedag_edge.db}"
TLS_CERT="${FRAMEDAG_TLS_CERT:-}"
TLS_KEY="${FRAMEDAG_TLS_KEY:-}"
DEMO_DIR="${FRAMEDAG_DEMO_DIR:-}"
if [[ -z "${DEMO_DIR}" && -d "${ROOT_DIR}/demo" ]]; then
  DEMO_DIR="${ROOT_DIR}/demo"
fi

if [[ -n "${FRAMEDAG_EDGE_BIN_DIR:-}" ]]; then
  BIN_API="${FRAMEDAG_EDGE_BIN_DIR}/framedag_edge_api"
  BIN_PORTAL="${FRAMEDAG_EDGE_BIN_DIR}/framedag_portal"
else
  BIN_API="${BUILD_DIR}/bin/framedag_edge_api"
  BIN_PORTAL="${BUILD_DIR}/bin/framedag_portal"
fi

SERVICES=(api portal)

start_one() {
  local name="$1"; shift
  local pid_file="${PID_DIR}/${name}.pid"
  if [[ -f "${pid_file}" ]] && kill -0 "$(cat "${pid_file}")" 2>/dev/null; then
    echo "${name} already running (pid $(cat "${pid_file}"))"
    return 0
  fi
  echo "Starting ${name}..."
  nohup "$@" >"${LOG_DIR}/${name}.log" 2>&1 &
  echo $! > "${pid_file}"
}

cmd_start() {
  mkdir -p "${PID_DIR}" "${LOG_DIR}"
  local internal_token="${FRAMEDAG_INTERNAL_TOKEN:-}"
  if [[ -z "${internal_token}" ]]; then
    local token_file="${PID_DIR}/internal.token"
    if [[ -s "${token_file}" ]]; then
      internal_token="$(cat "${token_file}")"
    else
      internal_token="$(openssl rand -hex 24)"
      printf '%s' "${internal_token}" > "${token_file}"
      chmod 600 "${token_file}"
    fi
  fi
  export FRAMEDAG_INTERNAL_TOKEN="${internal_token}"

  local api_args=(
    --ip "${IP}" --port "${API_PORT}" --db "${DB_PATH}"
    --cluster "${IP}:${CM_PORT}" --media-hub "${IP}:${MEDIA_HUB_PORT}"
    --portal "${IP}:${PORTAL_PORT}" --internal-token "${internal_token}"
  )
  local portal_args=(
    --ip "${IP}" --port "${PORTAL_PORT}"
    --cluster "${IP}:${CM_PORT}" --media-hub "${IP}:${MEDIA_HUB_PORT}"
    --api "${IP}:${API_PORT}" --internal-token "${internal_token}"
  )
  if [[ -n "${FRAMEDAG_BOOTSTRAP_API_KEY:-}" ]]; then
    api_args+=(--bootstrap-api-key "${FRAMEDAG_BOOTSTRAP_API_KEY}")
  fi
  if [[ -n "${TLS_CERT}" && -n "${TLS_KEY}" ]]; then
    api_args+=(--tls-cert "${TLS_CERT}" --tls-key "${TLS_KEY}")
    portal_args+=(--tls-cert "${TLS_CERT}" --tls-key "${TLS_KEY}" --api-tls)
  fi
  if [[ -n "${DEMO_DIR}" ]]; then
    api_args+=(--demo-dir "${DEMO_DIR}")
  fi

  start_one api "${BIN_API}" "${api_args[@]}"
  start_one portal "${BIN_PORTAL}" "${portal_args[@]}"
  echo "FrameDAG Edge services started. Logs: ${LOG_DIR}"
  echo "  Edge API: http://${IP}:${API_PORT}"
  echo "  Portal WS:      ws://${IP}:${PORTAL_PORT}"
}

cmd_stop() {
  local idx
  for ((idx=${#SERVICES[@]}-1; idx>=0; idx--)); do
    local name="${SERVICES[$idx]}"
    local pid_file="${PID_DIR}/${name}.pid"
    if [[ -f "${pid_file}" ]]; then
      local pid; pid="$(cat "${pid_file}")"
      if kill -0 "${pid}" 2>/dev/null; then
        echo "Stopping ${name} (pid ${pid})..."
        kill "${pid}" 2>/dev/null || true
      fi
      rm -f "${pid_file}"
    fi
  done
}

cmd_status() {
  local name
  for name in "${SERVICES[@]}"; do
    local pid_file="${PID_DIR}/${name}.pid"
    if [[ -f "${pid_file}" ]] && kill -0 "$(cat "${pid_file}")" 2>/dev/null; then
      echo "${name}: running (pid $(cat "${pid_file}"))"
    else
      echo "${name}: stopped"
    fi
  done
}

case "${1:-start}" in
  start) cmd_start ;;
  stop) cmd_stop ;;
  restart) cmd_stop; sleep 0.5; cmd_start ;;
  status) cmd_status ;;
  *) echo "Usage: $0 {start|stop|restart|status}"; exit 1 ;;
esac
