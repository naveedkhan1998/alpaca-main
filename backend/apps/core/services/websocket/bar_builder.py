"""Bounded, timestamp-ordered provisional minute bars.

Authoritative bars and updated bars replace these snapshots when available.
Trade IDs are scoped by asset and exchange to deduplicate replayed prints.
Crypto quotes update live OHLC midpoints without inflating trade volume.
"""

from dataclasses import dataclass, field
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any

from .conditions import is_ohlc_eligible, is_volume_eligible


@dataclass
class MinuteBarBuilder:
    retention: timedelta = timedelta(minutes=2)
    _trades: dict[tuple[int, datetime], dict[tuple, dict[str, Any]]] = field(
        default_factory=dict
    )
    _quotes: dict[tuple[int, datetime], dict[str, Any]] = field(default_factory=dict)
    _latest: dict[int, datetime] = field(default_factory=dict)
    _authoritative: dict[int, datetime] = field(default_factory=dict)

    def evict_old(self, asset_ids: set[int] | None = None) -> None:
        """Evict trade/quote ledgers older than retention (call once per batch)."""
        targets = asset_ids if asset_ids is not None else set(self._latest.keys())
        if not targets:
            return
        cutoffs = {
            aid: self._latest[aid] - self.retention
            for aid in targets
            if aid in self._latest
        }
        if not cutoffs:
            return
        for store in (self._trades, self._quotes):
            for key in [k for k in store if k[0] in cutoffs and k[1] < cutoffs[k[0]]]:
                del store[key]

    def _evict_and_check(
        self, asset_id: int, ts: datetime, *, evict: bool = True
    ) -> datetime | None:
        minute = ts.replace(second=0, microsecond=0)
        self._latest[asset_id] = max(ts, self._latest.get(asset_id, ts))
        cutoff = self._latest[asset_id] - self.retention
        if evict:
            self.evict_old({asset_id})
        authoritative = self._authoritative.get(asset_id)
        if minute < cutoff or (authoritative is not None and minute <= authoritative):
            return None
        return minute

    def build_snapshot(self, asset_id: int, minute: datetime) -> dict | None:
        """Build a provisional snapshot if ``minute`` is not yet authoritative."""
        authoritative = self._authoritative.get(asset_id)
        if authoritative is not None and minute <= authoritative:
            return None
        return self._build_snapshot(asset_id, minute)

    def _build_snapshot(self, asset_id: int, minute: datetime) -> dict | None:
        ledger = self._trades.get((asset_id, minute))
        quote = self._quotes.get((asset_id, minute))

        prices = (
            sorted(
                (t for t in ledger.values() if is_ohlc_eligible(t["conditions"])),
                key=lambda t: t["ts"],
            )
            if ledger
            else []
        )

        if not prices and quote is None:
            return None

        volume_trades = (
            [t for t in ledger.values() if is_volume_eligible(t["conditions"])]
            if ledger
            else []
        )
        volume = sum((t["size"] for t in volume_trades), Decimal("0"))
        notional = sum((t["price"] * t["size"] for t in volume_trades), Decimal("0"))

        if prices and quote is None:
            open_px = prices[0]["price"]
            high_px = max(t["price"] for t in prices)
            low_px = min(t["price"] for t in prices)
            close_px = prices[-1]["price"]
        elif quote is not None and not prices:
            open_px = quote["open"]
            high_px = quote["high"]
            low_px = quote["low"]
            close_px = quote["close"]
        else:
            assert quote is not None
            first_trade = prices[0]
            last_trade = prices[-1]
            open_px = (
                first_trade["price"]
                if first_trade["ts"] <= quote["open_ts"]
                else quote["open"]
            )
            high_px = max(max(t["price"] for t in prices), quote["high"])
            low_px = min(min(t["price"] for t in prices), quote["low"])
            close_px = (
                last_trade["price"]
                if last_trade["ts"] >= quote["close_ts"]
                else quote["close"]
            )

        return {
            "open": open_px,
            "high": high_px,
            "low": low_px,
            "close": close_px,
            "volume": volume,
            "trade_count": len(volume_trades),
            "vwap": notional / volume if volume else None,
        }

    def ingest(
        self,
        asset_id: int,
        ts: datetime,
        trade: dict,
        *,
        crypto: bool = False,
        rebuild: bool = True,
        evict: bool = True,
    ) -> dict | None:
        price = Decimal(str(trade["p"]))
        size = Decimal(str(trade.get("s", 0)))
        if not price.is_finite() or price <= 0 or not size.is_finite() or size < 0:
            raise ValueError(
                "Trade price and size must be finite, with price > 0 and size >= 0"
            )
        minute = self._evict_and_check(asset_id, ts, evict=evict)
        if minute is None:
            return None
        ledger = self._trades.setdefault((asset_id, minute), {})
        trade_id = trade.get("i")
        # Without an ID, preserve distinct otherwise-identical prints.
        key = (
            (trade.get("x"), trade_id)
            if trade_id is not None
            else ("arrival", len(ledger))
        )
        ledger[key] = {
            "ts": ts,
            "price": price,
            "size": size,
            "conditions": [] if crypto else trade.get("c", []),
        }
        return self._build_snapshot(asset_id, minute) if rebuild else None

    def ingest_quote(
        self,
        asset_id: int,
        ts: datetime,
        price: Decimal,
        *,
        rebuild: bool = True,
        evict: bool = True,
    ) -> dict | None:
        """Update provisional minute OHLC from a quote midpoint without adding volume."""
        if not price.is_finite() or price <= 0:
            raise ValueError("Quote price must be finite and > 0")
        minute = self._evict_and_check(asset_id, ts, evict=evict)
        if minute is None:
            return None
        key = (asset_id, minute)
        existing = self._quotes.get(key)
        if existing is None:
            self._quotes[key] = {
                "open": price,
                "open_ts": ts,
                "high": price,
                "low": price,
                "close": price,
                "close_ts": ts,
            }
        else:
            if ts < existing["open_ts"]:
                existing["open"] = price
                existing["open_ts"] = ts
            if price > existing["high"]:
                existing["high"] = price
            if price < existing["low"]:
                existing["low"] = price
            if ts >= existing["close_ts"]:
                existing["close"] = price
                existing["close_ts"] = ts
        return self._build_snapshot(asset_id, minute) if rebuild else None

    def mark_authoritative(self, asset_id: int, minute: datetime) -> None:
        self._authoritative[asset_id] = max(
            minute, self._authoritative.get(asset_id, minute)
        )
