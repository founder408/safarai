#!/bin/sh
# Generate backend/.env from GitLab CI/CD variables (Settings → CI/CD → Variables)
# Usage: sh scripts/write-ci-env.sh [output-path]

set -e

OUT="${1:-backend/.env}"
mkdir -p "$(dirname "$OUT")"

cat > "$OUT" <<EOF
PORT=${PORT:-3001}
ALEMLLM_API_URL=${ALEMLLM_API_URL:-https://llm.alem.ai/v1/chat/completions}
ALEMLLM_API_KEY=${ALEMLLM_API_KEY:-}
ALEMLLM_MODEL=${ALEMLLM_MODEL:-gemma4}

RAGFLOW_API_URL=${RAGFLOW_API_URL:-https://a1-ragflow1.alem.ai}
RAGFLOW_EMAIL=${RAGFLOW_EMAIL:-}
RAGFLOW_PASSWORD=${RAGFLOW_PASSWORD:-}
RAGFLOW_API_KEY=${RAGFLOW_API_KEY:-}
RAGFLOW_EMBEDDING_MODEL=${RAGFLOW_EMBEDDING_MODEL:-text-embedding-3-small@OpenAI}
RAGFLOW_DATASET_ID=${RAGFLOW_DATASET_ID:-}

LANGFLOW_API_URL=${LANGFLOW_API_URL:-}
LANGFLOW_FLOW_ID=${LANGFLOW_FLOW_ID:-}
LANGFLOW_API_KEY=${LANGFLOW_API_KEY:-}
EOF

echo "Wrote $OUT ($(wc -l < "$OUT") lines)"

if [ -z "$ALEMLLM_API_KEY" ]; then
  echo "ERROR: ALEMLLM_API_KEY is not set in GitLab CI/CD Variables."
  echo "Go to: Project → Settings → CI/CD → Variables → Add variable"
  exit 1
fi
