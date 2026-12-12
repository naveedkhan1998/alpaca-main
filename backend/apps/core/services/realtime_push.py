"""
Non-blocking batch publisher for the Centrifugo v6 realtime service.

Design:
- Bounded in-process queue (maxsize=2048) drained by a single daemon thread.
- Uses a persistent keep-alive requests.Session posting <=64 commands per
  HTTP POST to ``<CENTRIFUGO_API_URL>/batch`` with ``X-API-Key``.
- Strictly fail-open: if Centrifugo is disabled, unreachable, or the queue is
  full, messages are dropped with debug logging — never blocking or raising
  into market-data ingestion, Celery tasks, or request handlers.
"""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Sequence
from datetime import UTC, datetime
import logging
import queue
import threading
import time
from typing import Any

from django.conf import settings
import requests

logger = logging.getLogger(__name__)

_MAX_QUEUE_SIZE = 2048
_MAX_BATCH_SIZE = 64
_HTTP_TIMEOUT_SECONDS = 1.5
_DRAIN_WAIT_SECONDS = 0.05

MARKET_EVENTS_CHANNEL = "market:events"


def is_enabled() -> bool:
    return bool(getattr(settings, "CENTRIFUGO_ENABLED", False))


_is_enabled = is_enabled


class _RealtimePublisher:
    """Process-local daemon-thread batch publisher to Centrifugo HTTP API."""

    def __init__(self) -> None:
        self._queue: queue.Queue[dict[str, Any]] = queue.Queue(maxsize=_MAX_QUEUE_SIZE)
        self._lock = threading.Lock()
        self._worker: threading.Thread | None = None
        self._throttle_lock = threading.Lock()
        self._throttle_last: dict[str, float] = {}

    def _ensure_worker(self) -> None:
        if self._worker is not None and self._worker.is_alive():
            return
        with self._lock:
            if self._worker is not None and self._worker.is_alive():
                return
            self._worker = threading.Thread(
                target=self._run,
                name="centrifugo-batch-publisher",
                daemon=True,
            )
            self._worker.start()

    def enqueue(self, channel: str, data: dict[str, Any]) -> bool:
        if not _is_enabled():
            return False
        if not channel or not isinstance(data, dict):
            return False

        self._ensure_worker()
        cmd = {"publish": {"channel": channel, "data": data}}
        try:
            self._queue.put_nowait(cmd)
            return True
        except queue.Full:
            logger.debug(
                "Centrifugo publish queue full; dropping event for %s", channel
            )
            return False

    def allow_throttled(self, key: str, min_interval_s: float) -> bool:
        now = time.monotonic()
        with self._throttle_lock:
            last = self._throttle_last.get(key)
            if last is not None and (now - last) < min_interval_s:
                return False
            self._throttle_last[key] = now
            # Bound map size to avoid unbounded memory growth
            if len(self._throttle_last) > 4096:
                cutoff = now - 300.0
                self._throttle_last = {
                    k: v for k, v in self._throttle_last.items() if v >= cutoff
                }
            return True

    def _run(self) -> None:
        session = requests.Session()
        while True:
            try:
                first = self._queue.get()
            except Exception:  # noqa: BLE001
                continue

            batch = [first]
            deadline = time.monotonic() + _DRAIN_WAIT_SECONDS
            while len(batch) < _MAX_BATCH_SIZE:
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    break
                try:
                    batch.append(self._queue.get(timeout=min(remaining, 0.01)))
                except queue.Empty:
                    break

            self._send_batch(session, batch)

    def _send_batch(
        self, session: requests.Session, commands: list[dict[str, Any]]
    ) -> None:
        api_url = getattr(settings, "CENTRIFUGO_API_URL", "http://centrifugo:8000/api")
        api_key = getattr(settings, "CENTRIFUGO_API_KEY", "")
        if not api_url or not api_key:
            return

        endpoint = f"{api_url.rstrip('/')}/batch"
        try:
            resp = session.post(
                endpoint,
                json={"commands": commands},
                headers={
                    "Content-Type": "application/json",
                    "X-API-Key": api_key,
                },
                timeout=_HTTP_TIMEOUT_SECONDS,
            )
            if resp.status_code >= 400:
                logger.debug(
                    "Centrifugo batch returned HTTP %s: %s",
                    resp.status_code,
                    resp.text[:200],
                )
        except Exception as exc:  # noqa: BLE001
            logger.debug("Centrifugo batch publish failed: %s", exc)


_publisher = _RealtimePublisher()


def publish(channel: str, data: dict[str, Any]) -> bool:
    """Enqueue a raw Centrifugo publish command."""
    return _publisher.enqueue(channel, data)


def _serialize_candle_dict(candle: dict[str, Any]) -> dict[str, Any] | None:
    open_val = candle.get("open")
    high_val = candle.get("high")
    low_val = candle.get("low")
    close_val = candle.get("close")
    if open_val is None or high_val is None or low_val is None or close_val is None:
        return None

    ts = candle.get("timestamp")
    if isinstance(ts, datetime):
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=UTC)
        ts_iso = ts.isoformat()
    else:
        ts_iso = str(ts)

    payload: dict[str, Any] = {
        "timestamp": ts_iso,
        "date": ts_iso,
        "open": float(open_val),
        "high": float(high_val),
        "low": float(low_val),
        "close": float(close_val),
        "volume": float(candle.get("volume") or 0.0),
    }
    if candle.get("trade_count") is not None:
        payload["trade_count"] = int(candle["trade_count"])
    if candle.get("vwap") is not None:
        payload["vwap"] = float(candle["vwap"])
    return payload


def publish_candles(
    asset_id: int, timeframe: str, candles: list[dict[str, Any]]
) -> bool:
    """Publish live OHLCV candle updates directly to ``candles:<asset_id>:<tf>``."""
    if not candles:
        return False
    channel = f"candles:{asset_id}:{timeframe}"
    return publish(
        channel,
        {
            "type": "candles",
            "asset_id": asset_id,
            "timeframe": timeframe,
            "candles": candles,
        },
    )


def publish_candle_dicts(timeframe: str, candles: Sequence[dict[str, Any]]) -> None:
    """Group persisted candle dicts by asset_id and publish each batch."""
    if not _is_enabled() or not candles:
        return

    by_asset: dict[int, list[dict[str, Any]]] = defaultdict(list)
    for candle in candles:
        aid = candle.get("asset_id")
        if aid is None:
            continue
        serialized = _serialize_candle_dict(candle)
        if serialized is not None:
            by_asset[int(aid)].append(serialized)

    for aid, items in by_asset.items():
        publish_candles(aid, timeframe, items)


def publish_invalidation(
    channel: str,
    tags: list[str],
    *,
    meta: dict[str, Any] | None = None,
) -> bool:
    """Publish an RTK Query tag invalidation ping on a Centrifugo channel."""
    if not tags:
        return False
    payload: dict[str, Any] = {
        "type": "invalidate",
        "tags": list(dict.fromkeys(tags)),
    }
    if meta:
        payload["meta"] = meta
    return publish(channel, payload)


def publish_market_invalidation(
    tags: list[str],
    *,
    throttle_key: str | None = None,
    min_interval_s: float = 0.0,
    meta: dict[str, Any] | None = None,
) -> bool:
    """Publish an invalidation ping to the shared ``market:events`` channel."""
    if throttle_key and min_interval_s > 0:
        if not _publisher.allow_throttled(throttle_key, min_interval_s):
            return False
    return publish_invalidation(MARKET_EVENTS_CHANNEL, tags, meta=meta)


def publish_user_invalidation(
    user_id: int | str,
    tags: list[str],
    *,
    meta: dict[str, Any] | None = None,
) -> bool:
    """Publish an invalidation ping to ``personal:user#<user_id>``."""
    return publish_invalidation(f"personal:user#{user_id}", tags, meta=meta)
