"""
Daily post counts for a stock, served from the AssetFeed API.

The API key is read on the server and never sent to the browser. Unlike the
public chart data, this endpoint requires a signed-in user, because each call
is made with the owner's key.

The view proxies the upstream response and normalizes it:

- only the date and the value are kept;
- days that are not complete yet (today, UTC) are dropped;
- a null value stays null (a missing value, not zero).

Upstream data is delayed: the newest day may be the day before yesterday. The
series is passed on as it arrives, no day is expected or filled in.

Problems with the upstream or a missing key never raise an error. The view
answers with ``available: false`` and a short ``reason`` so the chart keeps
working without the indicator.
"""

from datetime import UTC, date, datetime
import logging
import re

from django.conf import settings
from django.core.cache import cache
import requests
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

logger = logging.getLogger(__name__)

ALLOWED_DAYS = (3, 7, 14, 30, 90, 180, 365)
SYMBOL_RE = re.compile(r"^[A-Za-z0-9.\-]{1,12}$")
# The data is daily and delayed, so a long cache keeps the number of calls low.
CACHE_SECONDS = 24 * 60 * 60
REQUEST_TIMEOUT = 10

# Upstream HTTP status -> short reason shown to the client.
UPSTREAM_REASONS = {
    401: "invalid_key",
    403: "key_refused",
    422: "unknown_asset",
    429: "rate_limited",
}

# Error codes in the upstream body that say more than the status does.
UPSTREAM_CODE_REASONS = {
    "tier_restricted": "days_not_allowed",
    "too_many_invalid_keys": "invalid_key",
}


def get_history_days() -> int:
    days = getattr(settings, "ASSETFEED_DAYS", 7)
    return days if days in ALLOWED_DAYS else 7


def utc_today() -> date:
    return datetime.now(UTC).date()


def normalize_series(series, today: date) -> list[dict]:
    """Keep complete days only, sorted by date, with null values preserved."""
    by_date: dict[str, int | float | None] = {}
    for item in series or []:
        if not isinstance(item, dict):
            continue
        try:
            day = date.fromisoformat(str(item.get("date")))
        except ValueError:
            continue
        if day >= today:
            continue
        value = item.get("value")
        if isinstance(value, bool) or not isinstance(value, int | float | type(None)):
            continue
        by_date[day.isoformat()] = value
    return [{"date": day, "value": by_date[day]} for day in sorted(by_date)]


def upstream_reason(upstream) -> str:
    """Short reason for a refused upstream call."""
    try:
        code = upstream.json()["error"]["code"]
    except ValueError, KeyError, TypeError:
        code = None
    if isinstance(code, str) and code in UPSTREAM_CODE_REASONS:
        return UPSTREAM_CODE_REASONS[code]
    return UPSTREAM_REASONS.get(upstream.status_code, "upstream_error")


def unavailable(symbol: str, reason: str) -> Response:
    return Response(
        {
            "available": False,
            "reason": reason,
            "symbol": symbol,
            "unit": None,
            "last_full_date": None,
            "series": [],
        }
    )


class PostCountsView(APIView):
    """
    GET /api/core/post-counts/?symbol=AAPL

    Returns the number of posts per day that mention the stock.
    Signed-in users only.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        symbol = (request.query_params.get("symbol") or "").strip().upper()
        if not SYMBOL_RE.match(symbol):
            return Response(
                {"detail": "A valid 'symbol' query parameter is required."},
                status=400,
            )

        api_key = getattr(settings, "ASSETFEED_API_KEY", "")
        if not api_key:
            return unavailable(symbol, "not_configured")

        days = get_history_days()
        cache_key = f"assetfeed:post-counts:{symbol}:{days}"
        payload = cache.get(cache_key)
        if payload is not None:
            return Response(payload)

        try:
            upstream = requests.get(
                settings.ASSETFEED_API_URL,
                params={
                    "class": "stock",
                    "identifier": symbol,
                    "kind": "mentions",
                    "days": days,
                },
                headers={"X-Api-Token": api_key},
                timeout=REQUEST_TIMEOUT,
            )
        except requests.RequestException:
            logger.warning("Post counts request failed for %s", symbol)
            return unavailable(symbol, "upstream_error")

        if upstream.status_code != 200:
            reason = upstream_reason(upstream)
            logger.warning(
                "Post counts upstream status %s for %s", upstream.status_code, symbol
            )
            return unavailable(symbol, reason)

        try:
            body = upstream.json()
            data = body["data"]
            series = normalize_series(data["series"], utc_today())
        except ValueError, KeyError, TypeError:
            logger.warning("Post counts response has an unexpected shape")
            return unavailable(symbol, "upstream_error")

        payload = {
            "available": True,
            "reason": "ok",
            "symbol": symbol,
            "unit": data.get("unit"),
            "last_full_date": series[-1]["date"] if series else None,
            "series": series,
        }
        cache.set(cache_key, payload, CACHE_SECONDS)
        return Response(payload)
