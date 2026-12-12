from datetime import UTC, datetime
from unittest.mock import MagicMock, patch

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
import jwt
from rest_framework.test import APIClient

from apps.core.services import realtime_push

User = get_user_model()


class RealtimeTokenViewTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="realtime@example.com",
            name="Realtime Tester",
            password="test-password-123",
        )
        self.client = APIClient()
        self.url = reverse("realtime_token")

    @override_settings(
        CENTRIFUGO_ENABLED=True,
        CENTRIFUGO_TOKEN_HMAC_SECRET_KEY="super-secret-test-key-32-bytes-long",
        CENTRIFUGO_WS_URL="wss://ws.example.com/connection/websocket",
        CENTRIFUGO_TOKEN_TTL_SECONDS=600,
    )
    def test_mints_valid_hs256_token_for_authenticated_user(self):
        self.client.force_authenticate(user=self.user)
        resp = self.client.get(self.url)
        assert resp.status_code == 200
        body = resp.json()
        assert body["enabled"] is True
        assert body["ws_url"] == "wss://ws.example.com/connection/websocket"
        assert body["user_channel"] == f"personal:user#{self.user.id}"

        claims = jwt.decode(
            body["token"],
            "super-secret-test-key-32-bytes-long",
            algorithms=["HS256"],
        )
        assert claims["sub"] == str(self.user.id)
        assert claims["exp"] - claims["iat"] == 600

    @override_settings(
        CENTRIFUGO_ENABLED=True,
        CENTRIFUGO_TOKEN_HMAC_SECRET_KEY="super-secret-test-key-32-bytes-long",
        CENTRIFUGO_WS_URL="wss://ws.example.com/connection/websocket",
        CENTRIFUGO_TOKEN_TTL_SECONDS=600,
    )
    def test_mints_anonymous_token_for_guest_user(self):
        resp = self.client.get(self.url)
        assert resp.status_code == 200
        body = resp.json()
        assert body["enabled"] is True
        assert body["user_channel"] == ""

        claims = jwt.decode(
            body["token"],
            "super-secret-test-key-32-bytes-long",
            algorithms=["HS256"],
        )
        assert claims["sub"] == ""

    @override_settings(CENTRIFUGO_ENABLED=False)
    def test_returns_disabled_payload_when_centrifugo_off(self):
        self.client.force_authenticate(user=self.user)
        resp = self.client.get(self.url)
        assert resp.status_code == 200
        body = resp.json()
        assert body["enabled"] is False
        assert body["token"] is None


class RealtimePushServiceTests(TestCase):
    @override_settings(CENTRIFUGO_ENABLED=False)
    def test_publish_is_noop_when_disabled(self):
        assert realtime_push.publish("candles:1:1T", {"type": "candles"}) is False

    @override_settings(
        CENTRIFUGO_ENABLED=True,
        CENTRIFUGO_API_URL="http://127.0.0.1:8000/api",
        CENTRIFUGO_API_KEY="test-api-key",
    )
    def test_send_batch_posts_expected_centrifugo_payload(self):
        pub = realtime_push._RealtimePublisher()
        session = MagicMock()
        session.post.return_value.status_code = 200

        commands = [
            {
                "publish": {
                    "channel": "candles:42:1T",
                    "data": {"type": "candles", "candles": [{"close": 100.5}]},
                }
            }
        ]
        pub._send_batch(session, commands)

        session.post.assert_called_once_with(
            "http://127.0.0.1:8000/api/batch",
            json={"commands": commands},
            headers={
                "Content-Type": "application/json",
                "X-API-Key": "test-api-key",
            },
            timeout=realtime_push._HTTP_TIMEOUT_SECONDS,
        )

    @override_settings(CENTRIFUGO_ENABLED=True)
    def test_publish_candle_dicts_groups_and_serializes(self):
        ts = datetime(2026, 6, 1, 14, 30, tzinfo=UTC)
        candles = [
            {
                "asset_id": 7,
                "timestamp": ts,
                "open": "100.0",
                "high": "101.5",
                "low": "99.5",
                "close": "101.0",
                "volume": "500",
                "trade_count": 12,
                "vwap": "100.75",
            },
            {
                "asset_id": 7,
                "timestamp": ts,
                "open": None,  # incomplete -> skipped
                "high": "101.5",
                "low": "99.5",
                "close": "101.0",
            },
        ]
        with patch.object(
            realtime_push._publisher, "enqueue", return_value=True
        ) as mock_enq:
            realtime_push.publish_candle_dicts("1T", candles)
            mock_enq.assert_called_once()
            channel, payload = mock_enq.call_args[0]
            assert channel == "candles:7:1T"
            assert payload["type"] == "candles"
            assert payload["asset_id"] == 7
            assert payload["timeframe"] == "1T"
            assert len(payload["candles"]) == 1
            assert payload["candles"][0]["open"] == 100.0
            assert payload["candles"][0]["close"] == 101.0
            assert payload["candles"][0]["trade_count"] == 12
            assert payload["candles"][0]["vwap"] == 100.75

    @override_settings(CENTRIFUGO_ENABLED=True)
    def test_publish_market_invalidation_throttling(self):
        with patch.object(
            realtime_push._publisher, "enqueue", return_value=True
        ) as mock_enq:
            assert (
                realtime_push.publish_market_invalidation(
                    ["SyncStatus", "Asset"],
                    throttle_key="test:throttle",
                    min_interval_s=60.0,
                )
                is True
            )
            assert (
                realtime_push.publish_market_invalidation(
                    ["SyncStatus", "Asset"],
                    throttle_key="test:throttle",
                    min_interval_s=60.0,
                )
                is False
            )
            mock_enq.assert_called_once()
