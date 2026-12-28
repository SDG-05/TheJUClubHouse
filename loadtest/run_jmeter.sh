#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPORT_ROOT="$ROOT_DIR/reports/jmeter"
HOST="${HOST:-localhost}"
PORT="${PORT:-8000}"
PROTOCOL="${PROTOCOL:-http}"

if ! command -v jmeter >/dev/null 2>&1; then
  echo "Apache JMeter is not installed or not on PATH."
  exit 1
fi

for USERS in 10 25 50; do
  PLAN="$ROOT_DIR/loadtest/club_directory_${USERS}_users.jmx"
  OUT_DIR="$REPORT_ROOT/${USERS}_users"
  rm -rf "$OUT_DIR"
  mkdir -p "$OUT_DIR"

  echo "Running JMeter load test for ${USERS} concurrent users against ${PROTOCOL}://${HOST}:${PORT}..."
  jmeter -n \
    -t "$PLAN" \
    -Jprotocol="$PROTOCOL" \
    -Jhost="$HOST" \
    -Jport="$PORT" \
    -l "$OUT_DIR/results.jtl" \
    -e -o "$OUT_DIR/html"
done

echo "JMeter reports generated under $REPORT_ROOT/"
