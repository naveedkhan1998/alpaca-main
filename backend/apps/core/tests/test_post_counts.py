from datetime import date
from unittest.mock import Mock, patch

import pytest
import requests
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import AccessToken

from apps.account.models import User
from apps.core.views.post_counts import normalize_series

URL = "/api/core/post-counts/"
TODAY = date(2026, 1, 15)


def upstream(status=200, body=None):
    result = Mock()
    result.status_code = status
    result.json.return_value = body
    return result


def body(series, unit="mentions per day"):
    return {
        "success": True,
        "data": {
            "asset": {"class": "stock", "identifier": "TEST", "name": "Test Corp"},
            "kind": "mentions",
            "unit": unit,
            "days": 7,
            "series": series,
        },
        "meta": None,
    }


@pytest.fixture
def client():
    """A signed-in client."""
    result = APIClient()
    result.force_authenticate(user=User(email="user@example.com", name="User"))
    return result


@pytest.fixture(autouse=True)
def fixed_today():
    with patch("apps.core.views.post_counts.utc_today", return_value=TODAY):
        yield


@pytest.fixture
def api_key(settings):
    settings.ASSETFEED_API_KEY = "test-key"
    settings.ASSETFEED_API_URL = "https://upstream.test/get_chart_data"
    settings.ASSETFEED_DAYS = 7


def test_normalize_drops_today_and_future_and_sorts():
    series = [
        {"date": "2026-01-15", "value": 50},
        {"date": "2026-01-13", "value": 30},
        {"date": "2026-01-12", "value": 20},
        {"date": "2026-01-16", "value": 60},
    ]
    assert normalize_series(series, TODAY) == [
        {"date": "2026-01-12", "value": 20},
        {"date": "2026-01-13", "value": 30},
    ]


def test_normalize_keeps_null_and_skips_bad_rows():
    series = [
        {"date": "2026-01-10", "value": None},
        {"date": "2026-01-11", "value": 0},
        {"date": "not-a-date", "value": 5},
        {"date": "2026-01-12", "value": "x"},
        {"date": "2026-01-13", "value": True},
        "junk",
    ]
    assert normalize_series(series, TODAY) == [
        {"date": "2026-01-10", "value": None},
        {"date": "2026-01-11", "value": 0},
    ]
    assert normalize_series(None, TODAY) == []


def test_without_key_returns_not_configured_and_does_not_call_upstream(
    client, settings
):
    settings.ASSETFEED_API_KEY = ""
    with patch("apps.core.views.post_counts.requests.get") as get:
        response = client.get(URL, {"symbol": "TEST"})
    assert response.status_code == 200
    assert response.json()["available"] is False
    assert response.json()["reason"] == "not_configured"
    assert response.json()["series"] == []
    get.assert_not_called()


@pytest.mark.parametrize("symbol", ["", "A B", "TOOLONGSYMBOL1", "AA/BB", "A?x=1"])
def test_bad_symbol_is_rejected(client, api_key, symbol):
    with patch("apps.core.views.post_counts.requests.get") as get:
        response = client.get(URL, {"symbol": symbol})
    assert response.status_code == 400
    get.assert_not_called()


def test_missing_symbol_is_rejected(client, api_key):
    assert client.get(URL).status_code == 400


def test_returns_seven_delayed_days_and_sends_key_in_header(client, api_key):
    # What arrives today (01-15): 7 days ending the day before yesterday.
    values = [12, 8, None, 5, 20, 17, 9]
    series = [
        {"date": f"2026-01-{day:02d}", "value": value}
        for day, value in zip(range(7, 14), values, strict=True)
    ]
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(200, body(series)),
    ) as get:
        response = client.get(URL, {"symbol": "test"})

    assert response.status_code == 200
    data = response.json()
    assert data["available"] is True
    assert data["reason"] == "ok"
    assert data["symbol"] == "TEST"
    assert data["unit"] == "mentions per day"
    assert data["last_full_date"] == "2026-01-13"
    assert data["series"] == series
    assert len(data["series"]) == 7
    kwargs = get.call_args.kwargs
    assert kwargs["headers"] == {"X-Api-Token": "test-key"}
    assert kwargs["params"] == {
        "class": "stock",
        "identifier": "TEST",
        "kind": "mentions",
        "days": 7,
    }
    assert "test-key" not in response.content.decode()


def test_days_setting_is_used_and_invalid_value_falls_back(client, api_key, settings):
    settings.ASSETFEED_DAYS = 30
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(200, body([])),
    ) as get:
        client.get(URL, {"symbol": "TEST"})
    assert get.call_args.kwargs["params"]["days"] == 30

    settings.ASSETFEED_DAYS = 11
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(200, body([])),
    ) as get:
        client.get(URL, {"symbol": "TEST"})
    assert get.call_args.kwargs["params"]["days"] == 7


@pytest.mark.parametrize(
    ("status", "reason"),
    [
        (401, "invalid_key"),
        (422, "unknown_asset"),
        (429, "rate_limited"),
        (500, "upstream_error"),
    ],
)
def test_upstream_errors_become_unavailable(client, api_key, status, reason):
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(status, {"success": False}),
    ):
        response = client.get(URL, {"symbol": "TEST"})
    assert response.status_code == 200
    assert response.json()["available"] is False
    assert response.json()["reason"] == reason


def test_network_error_becomes_unavailable(client, api_key):
    with patch(
        "apps.core.views.post_counts.requests.get",
        side_effect=requests.ConnectionError(),
    ):
        response = client.get(URL, {"symbol": "TEST"})
    assert response.status_code == 200
    assert response.json()["reason"] == "upstream_error"


@pytest.mark.parametrize("payload", [{}, {"data": None}, {"data": {"series": 5}}])
def test_unexpected_upstream_shape_becomes_unavailable(client, api_key, payload):
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(200, payload),
    ):
        response = client.get(URL, {"symbol": "TEST"})
    assert response.json()["available"] is False
    assert response.json()["reason"] == "upstream_error"


@pytest.mark.parametrize(
    "status, payload, reason",
    [
        (401, {"success": False, "error": {"code": "invalid_api_key"}}, "invalid_key"),
        (
            403,
            {"success": False, "error": {"code": "tier_restricted"}},
            "days_not_allowed",
        ),
        (403, {"error": "account_blocked"}, "key_refused"),
        (
            429,
            {"success": False, "error": {"code": "credits_exhausted"}},
            "rate_limited",
        ),
        (
            429,
            {"success": False, "error": {"code": "insufficient_credits"}},
            "rate_limited",
        ),
        (429, {"success": False, "error": {"code": "rate_limited"}}, "rate_limited"),
        (
            429,
            {"success": False, "error": {"code": "too_many_invalid_keys"}},
            "invalid_key",
        ),
    ],
)
def test_refused_key_reports_why(client, api_key, status, payload, reason):
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(status, payload),
    ):
        response = client.get(URL, {"symbol": "TEST"})
    assert response.json()["available"] is False
    assert response.json()["reason"] == reason


def test_non_json_upstream_becomes_unavailable(client, api_key):
    bad = upstream(200)
    bad.json.side_effect = ValueError("no json")
    with patch("apps.core.views.post_counts.requests.get", return_value=bad):
        response = client.get(URL, {"symbol": "TEST"})
    assert response.json()["reason"] == "upstream_error"


def test_successful_response_is_cached(client, api_key, settings):
    settings.CACHES = {
        "default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}
    }
    series = [{"date": "2026-01-13", "value": 40}]
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(200, body(series)),
    ) as get:
        first = client.get(URL, {"symbol": "TEST"})
        second = client.get(URL, {"symbol": "TEST"})
    assert first.json() == second.json()
    assert get.call_count == 1


@pytest.mark.parametrize(
    "header", [None, "Bearer not-a-real-token"], ids=["no-token", "bad-token"]
)
def test_signed_out_is_refused_without_calling_upstream(api_key, header):
    visitor = APIClient()
    if header:
        visitor.credentials(HTTP_AUTHORIZATION=header)
    with patch("apps.core.views.post_counts.requests.get") as get:
        response = visitor.get(URL, {"symbol": "TEST"})
    assert response.status_code == 401
    assert "series" not in response.json()
    get.assert_not_called()


def test_signed_out_cannot_read_a_cached_answer(client, api_key, settings):
    settings.CACHES = {
        "default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}
    }
    series = [{"date": "2026-01-13", "value": 40}]
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(200, body(series)),
    ) as get:
        assert client.get(URL, {"symbol": "CACHED"}).json()["series"] == series
        response = APIClient().get(URL, {"symbol": "CACHED"})
    assert response.status_code == 401
    assert "series" not in response.json()
    assert get.call_count == 1


@pytest.mark.django_db
def test_signed_in_with_a_login_token_gets_counts(api_key):
    user = User.objects.create_user(
        email="token@example.com", name="Token User", password="not-a-real-pass"
    )
    signed_in = APIClient()
    signed_in.credentials(HTTP_AUTHORIZATION=f"Bearer {AccessToken.for_user(user)}")
    series = [{"date": "2026-01-13", "value": 40}]
    with patch(
        "apps.core.views.post_counts.requests.get",
        return_value=upstream(200, body(series)),
    ) as get:
        response = signed_in.get(URL, {"symbol": "TEST"})
    assert response.status_code == 200
    assert response.json()["series"] == series
    get.assert_called_once()
