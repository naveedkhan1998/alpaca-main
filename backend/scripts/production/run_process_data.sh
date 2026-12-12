#!/bin/sh
set -e

CENTRIFUGO_PORT="${PORT:-8000}"

if [ "${CENTRIFUGO_ENABLED:-true}" != "false" ] && [ -x /usr/local/bin/centrifugo ]; then
  echo "STARTING CENTRIFUGO ON PORT ${CENTRIFUGO_PORT}..."
  (
    export CENTRIFUGO_HTTP_SERVER_PORT="${CENTRIFUGO_PORT}"
    export CENTRIFUGO_HTTP_API_KEY="${CENTRIFUGO_API_KEY:-dev-centrifugo-api-key-change-me}"
    export CENTRIFUGO_CLIENT_TOKEN_HMAC_SECRET_KEY="${CENTRIFUGO_TOKEN_HMAC_SECRET_KEY:-dev-centrifugo-hmac-secret-key-32-bytes-minimum}"
    unset CENTRIFUGO_API_KEY CENTRIFUGO_TOKEN_HMAC_SECRET_KEY CENTRIFUGO_API_URL CENTRIFUGO_WS_URL CENTRIFUGO_ENABLED CENTRIFUGO_TOKEN_TTL_SECONDS
    exec /usr/local/bin/centrifugo -c /app/centrifugo/config.json
  ) &
  # Publish locally over loopback from run_websocket for zero-hop latency
  export CENTRIFUGO_API_URL="http://127.0.0.1:${CENTRIFUGO_PORT}/api"
else
  echo "STARTING HTTP SERVER..."
  python3 http_server.py &
fi

echo "Waiting for database to be ready..."
python3 manage.py wait_for_db

echo "Processing initial data..."
python3 manage.py run_websocket
