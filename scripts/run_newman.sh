#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
COLLECTION="$ROOT_DIR/postman/University-Club-Directory.postman_collection.json"
ENVIRONMENT="$ROOT_DIR/postman/local.postman_environment.json"
REPORT_DIR="$ROOT_DIR/reports/newman"
BASE_URL="${BASE_URL:-http://localhost:8000}"
UNIQUE_EMAIL="postman.ci.$(date +%s)@university.edu"

mkdir -p "$REPORT_DIR"

if ! command -v newman >/dev/null 2>&1; then
  echo "Newman is not installed. Install with:"
  echo "  npm install -g newman newman-reporter-htmlextra"
  exit 1
fi

newman run "$COLLECTION" \
  -e "$ENVIRONMENT" \
  --env-var "base_url=$BASE_URL" \
  --env-var "test_student_email=$UNIQUE_EMAIL" \
  -r cli,htmlextra,json \
  --reporter-htmlextra-export "$REPORT_DIR/newman-report.html" \
  --reporter-json-export "$REPORT_DIR/newman-report.json"

echo "Reports written to $REPORT_DIR/"
