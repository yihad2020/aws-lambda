#!/usr/bin/env bash
set -euo pipefail

FUNCTION_NAME="${1:-scaling-lab}"
REGION="${AWS_REGION:-us-east-1}"
OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT

invoke() {
    local i="$1"
    aws lambda invoke \
        --region "$REGION" \
        --function-name "$FUNCTION_NAME" \
        --cli-binary-format raw-in-base64-out \
        --payload "{\"jobId\":$i}" \
        "$OUT/result-$i.json" \
        --no-cli-pager > "$OUT/meta-$i.json"
    jq -e '.StatusCode == 200 and (.FunctionError == null)' \
        "$OUT/meta-$i.json" > /dev/null
}

echo "Sending 10 requests concurrently..."
pids=()
SECONDS=0
for i in $(seq 1 10); do
    invoke "$i" &
    pids+=("$!")
done

failed=0
for pid in "${pids[@]}"; do
    wait "$pid" || failed=1
done

if (( failed )); then
    echo "One or more invocations failed." >&2
    exit 1
fi

echo "Completed in ${SECONDS}s (including CLI and network overhead)."
jq -s 'map({jobId, instanceId, processedRequests})' "$OUT"/result-*.json
echo "Unique execution environments:"
jq -s 'map(.instanceId) | unique | length' "$OUT"/result-*.json
