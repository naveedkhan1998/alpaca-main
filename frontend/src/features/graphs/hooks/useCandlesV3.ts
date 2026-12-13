/**
 * useCandles hook with cursor-based pagination for v3 API.
 *
 * This hook provides efficient candle data loading using the optimized
 * v3 endpoint with:
 * - Cursor-based pagination (no COUNT(*) overhead)
 * - Compact array format (~60% smaller payload)
 * - GZip compression
 * - Automatic real-time updates
 * - Seamless infinite scroll support
 *
 * Performance optimizations:
 * - Incremental merge instead of full sort for historical loads
 * - Deferred state updates using requestIdleCallback
 * - Efficient Map-based deduplication
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLazyGetAssetCandlesV3Query } from '@/api/assetService';
import {
  useRealtimeChannel,
  useRealtimeConnected,
} from '@/realtime/useRealtime';
import type { Candle, CompactCandlesResponse } from '@/types/common-types';

const MINUTES_TO_TF: Record<number, string> = {
  1: '1T',
  5: '5T',
  15: '15T',
  30: '30T',
  60: '1H',
  240: '4H',
  1440: '1D',
};

const CONNECTED_SAFETY_POLL_MS = 30_000;
const DISCONNECTED_POLL_MS = 2_000;

interface UseCandlesV3Params {
  assetId?: string | number;
  timeframe: number; // 1, 5, 15, 30, 60, 240, 1440
  autoRefresh: boolean;
  disableHttpPolling?: boolean;
  initialLimit?: number;
  loadMoreLimit?: number;
}

/**
 * Column indices for compact array format.
 * Must match backend CANDLE_FIELDS order.
 */
const COL = {
  TIMESTAMP: 0,
  OPEN: 1,
  HIGH: 2,
  LOW: 3,
  CLOSE: 4,
  VOLUME: 5,
  TRADE_COUNT: 6,
  VWAP: 7,
} as const;

/**
 * Convert compact array format to legacy Candle object.
 *
 * Compact format: [timestamp, open, high, low, close, volume, trade_count, vwap]
 * This is ~60% smaller than object format over the wire.
 */
function compactToCandle(row: (string | number | null)[]): Candle {
  return {
    timestamp: row[COL.TIMESTAMP] as string,
    date: row[COL.TIMESTAMP] as string, // Legacy compatibility
    open: parseFloat(row[COL.OPEN] as string),
    high: parseFloat(row[COL.HIGH] as string),
    low: parseFloat(row[COL.LOW] as string),
    close: parseFloat(row[COL.CLOSE] as string),
    volume: parseFloat(row[COL.VOLUME] as string),
    trade_count: row[COL.TRADE_COUNT] as number | undefined,
    vwap: row[COL.VWAP] ? parseFloat(row[COL.VWAP] as string) : undefined,
  };
}

/**
 * Parse compact response and convert all candles.
 */
function parseCompactResponse(res: CompactCandlesResponse): Candle[] {
  return res.results.map(compactToCandle);
}

/**
 * Polyfill for requestIdleCallback
 */
const requestIdleCallback =
  (typeof window !== 'undefined' && window.requestIdleCallback) ||
  ((cb: IdleRequestCallback) =>
    setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 50 }), 1));

export function useCandlesV3({
  assetId,
  timeframe,
  autoRefresh,
  disableHttpPolling = false,
  initialLimit = 1000,
  loadMoreLimit = 1000,
}: UseCandlesV3Params) {
  const [candles, setCandles] = useState<Candle[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [errorInitial, setErrorInitial] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [getCandles, { isFetching }] = useLazyGetAssetCandlesV3Query();
  const isLoadingMoreRef = useRef(false);

  /**
   * Load initial batch of candles.
   * Always fetches fresh data to ensure we have the latest state.
   * Response is already sorted descending (newest first) from backend.
   */
  const loadInitial = useCallback(async () => {
    if (!assetId) return;
    setLoadingInitial(true);
    setErrorInitial(null);
    setErrorStatus(null);

    try {
      const res = await getCandles({
        id: Number(assetId),
        timeframe,
        limit: initialLimit,
      }).unwrap();

      // Backend returns data in descending order (newest first)
      // Just parse and use directly - no sorting needed
      const results = parseCompactResponse(res);
      setCandles(results);
      setNextCursor(res.next_cursor);
      setHasMore(res.has_next);
    } catch (error) {
      const status =
        error && typeof error === 'object' && 'status' in error
          ? (error as { status?: number }).status
          : null;
      setErrorStatus(typeof status === 'number' ? status : null);
      setErrorInitial(
        status === 429 ? 'rate_limit' : 'Failed to load candle data'
      );
    } finally {
      setLoadingInitial(false);
    }
  }, [assetId, timeframe, initialLimit, getCandles]);

  /**
   * Load more historical candles using cursor pagination.
   * Uses incremental append since historical data is older than existing data.
   */
  const loadMoreHistoricalData = useCallback(async () => {
    if (!assetId || isLoadingMoreRef.current || !hasMore || !nextCursor) return;

    setIsLoadingMore(true);
    isLoadingMoreRef.current = true;

    try {
      const res = await getCandles({
        id: Number(assetId),
        timeframe,
        limit: loadMoreLimit,
        cursor: nextCursor,
      }).unwrap();

      const results = parseCompactResponse(res);

      if (results.length > 0) {
        // Historical data is older than existing - just append
        // Use requestIdleCallback to avoid blocking the UI thread
        requestIdleCallback(() => {
          setCandles(prev => {
            // Quick dedup using Set of timestamps
            const existingTimestamps = new Set(prev.map(c => c.timestamp));
            const newCandles = results.filter(
              c => !existingTimestamps.has(c.timestamp)
            );

            // Append new (older) candles to the end
            return newCandles.length > 0 ? [...prev, ...newCandles] : prev;
          });
        });

        setNextCursor(res.next_cursor);
        setHasMore(res.has_next);
      } else {
        setHasMore(false);
      }
    } catch {
      // Silent failure for pagination - user can retry
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
      isLoadingMoreRef.current = false;
    }
  }, [assetId, timeframe, loadMoreLimit, nextCursor, hasMore, getCandles]);

  /**
   * Fetch latest candle for real-time updates.
   * Merges new data at the beginning since it's newer.
   */
  const fetchLatest = useCallback(async () => {
    if (!assetId) return;

    try {
      const res = await getCandles({
        id: Number(assetId),
        timeframe,
        limit: 5, // Fetch a few recent candles to ensure we catch updates
      }).unwrap();

      const latestCandles = parseCompactResponse(res);
      if (latestCandles.length === 0) return;

      setCandles(prev => {
        if (prev.length === 0) return latestCandles;

        // Build map for efficient lookup
        const map = new Map(prev.map(c => [c.timestamp, c] as const));

        // Update or add latest candles
        for (const c of latestCandles) {
          map.set(c.timestamp, c);
        }

        // Only sort if we added new candles (not just updated existing)
        const hasNew = latestCandles.some(
          c => !prev.find(p => p.timestamp === c.timestamp)
        );

        if (hasNew) {
          // Convert back to array and sort descending
          return Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          );
        }

        // Just update existing candles in place
        return Array.from(map.values());
      });
    } catch {
      // Silent failure for periodic refresh
    }
  }, [assetId, timeframe, getCandles]);

  // Reset and reload when asset or timeframe changes
  useEffect(() => {
    setCandles([]);
    setNextCursor(null);
    setHasMore(true);
    setIsLoadingMore(false);
    isLoadingMoreRef.current = false;
    loadInitial();
  }, [loadInitial]);

  // Subscribe to live Centrifugo candle updates for this asset + timeframe
  const realtimeConnected = useRealtimeConnected();
  const tfLabel = MINUTES_TO_TF[timeframe];
  const candleChannel =
    autoRefresh && assetId && tfLabel ? `candles:${assetId}:${tfLabel}` : null;

  const handleRealtimeCandles = useCallback((payload: unknown) => {
    if (!payload || typeof payload !== 'object') return;
    const msg = payload as { type?: string; candles?: Candle[] };
    if (msg.type !== 'candles' || !Array.isArray(msg.candles)) return;
    if (msg.candles.length === 0) return;

    setCandles(prev => {
      const byEpoch = new Map<number, Candle>();
      for (const c of prev) {
        const t = new Date(c.timestamp || c.date).getTime();
        if (!Number.isNaN(t)) byEpoch.set(t, c);
      }
      for (const incoming of msg.candles!) {
        const iso = incoming.timestamp || incoming.date;
        const t = new Date(iso).getTime();
        if (Number.isNaN(t)) continue;
        const existing = byEpoch.get(t);
        byEpoch.set(t, {
          ...(existing ?? {}),
          ...incoming,
          timestamp: existing?.timestamp ?? iso,
          date: existing?.date ?? iso,
        });
      }
      return Array.from(byEpoch.values()).sort(
        (a, b) =>
          new Date(b.timestamp || b.date).getTime() -
          new Date(a.timestamp || a.date).getTime()
      );
    });
  }, []);

  useRealtimeChannel(candleChannel, handleRealtimeCandles, fetchLatest);

  // Auto-refresh (only when tab is visible; relaxed to 30s safety-net when WS is connected;
  // skipped for guests so they get live WS push without hitting HTTP rate limits)
  useEffect(() => {
    if (!autoRefresh || disableHttpPolling) return;
    const pollMs = realtimeConnected
      ? CONNECTED_SAFETY_POLL_MS
      : DISCONNECTED_POLL_MS;
    const handleTick = () => {
      if (document.visibilityState === 'visible') {
        fetchLatest();
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchLatest();
      }
    };
    const id = window.setInterval(handleTick, pollMs);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoRefresh, disableHttpPolling, fetchLatest, realtimeConnected]);

  // Provide data in legacy format for chart components
  const data = useMemo(
    () => ({ results: candles, count: candles.length }),
    [candles]
  );

  return {
    data,
    candles,
    isFetching,
    loadingInitial,
    errorInitial,
    errorStatus,
    isLoadingMore,
    hasMore,
    handleRefetch: fetchLatest,
    loadMoreHistoricalData,
  } as const;
}
