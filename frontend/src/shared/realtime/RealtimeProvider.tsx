import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from 'src/app/hooks';
import { getCurrentToken, getIsGuest } from 'src/features/auth/authSlice';
import { baseApi } from '@/api/baseApi';
import { getToken } from '@/api/auth';
import { getApiBaseUrl } from '@/lib/environment';
import { realtimeManager, type RealtimeTokenPayload } from './centrifugeClient';

const MARKET_EVENTS_CHANNEL = 'market:events';
const INVALIDATE_DEBOUNCE_MS = 350;

const VALID_TAGS = new Set<string>([
  'Alpaca',
  'Asset',
  'Watchlist',
  'User',
  'Tick',
  'Candle',
  'PaperTrade',
  'Instrument',
  'SyncStatus',
]);

async function fetchRealtimeToken(): Promise<RealtimeTokenPayload | null> {
  const accessToken = getToken();
  const baseUrl = getApiBaseUrl().replace(/\/$/, '');
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const resp = await fetch(`${baseUrl}/account/realtime-token/`, {
    method: 'GET',
    headers,
  });

  if (!resp.ok) {
    throw new Error(`Realtime token request failed with HTTP ${resp.status}`);
  }
  return (await resp.json()) as RealtimeTokenPayload;
}

export function RealtimeProvider() {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector(getCurrentToken);
  const isGuest = useAppSelector(getIsGuest);
  const pendingTagsRef = useRef<Set<string>>(new Set());
  const flushTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!accessToken && !isGuest) {
      realtimeManager.disconnect();
      return;
    }

    let cancelled = false;
    const unsubscribers: Array<() => void> = [];
    const pendingTags = pendingTagsRef.current;

    const scheduleInvalidation = (tags: string[]) => {
      for (const tag of tags) {
        if (VALID_TAGS.has(tag)) {
          pendingTags.add(tag);
        }
      }
      if (pendingTags.size === 0) return;

      if (flushTimerRef.current !== null) return;
      flushTimerRef.current = window.setTimeout(() => {
        flushTimerRef.current = null;
        const toInvalidate = Array.from(pendingTags);
        pendingTags.clear();
        if (toInvalidate.length > 0) {
          dispatch(
            baseApi.util.invalidateTags(
              toInvalidate as Parameters<typeof baseApi.util.invalidateTags>[0]
            )
          );
        }
      }, INVALIDATE_DEBOUNCE_MS);
    };

    const handleInvalidationMessage = (data: unknown) => {
      if (!data || typeof data !== 'object') return;
      const msg = data as { type?: string; tags?: unknown };
      if (msg.type === 'invalidate' && Array.isArray(msg.tags)) {
        const tags = msg.tags.filter((t): t is string => typeof t === 'string');
        scheduleInvalidation(tags);
      }
    };

    const init = async () => {
      try {
        const payload = await fetchRealtimeToken();
        if (cancelled || !payload || !payload.enabled || !payload.token) {
          return;
        }

        realtimeManager.connect(payload.ws_url, payload.token, async () => {
          const refreshed = await fetchRealtimeToken();
          if (!refreshed?.enabled || !refreshed.token) {
            throw new Error('Realtime disabled or token unavailable');
          }
          return refreshed.token;
        });

        unsubscribers.push(
          realtimeManager.subscribe(
            MARKET_EVENTS_CHANNEL,
            handleInvalidationMessage,
            () => {
              scheduleInvalidation(['SyncStatus', 'Asset']);
            }
          )
        );

        if (payload.user_channel) {
          unsubscribers.push(
            realtimeManager.subscribe(
              payload.user_channel,
              handleInvalidationMessage,
              () => {
                scheduleInvalidation(['Watchlist', 'Alpaca']);
              }
            )
          );
        }
      } catch {
        // Fail-open: UI automatically stays on fallback polling intervals
      }
    };

    void init();

    return () => {
      cancelled = true;
      for (const unsub of unsubscribers) {
        unsub();
      }
      if (flushTimerRef.current !== null) {
        window.clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      pendingTags.clear();
      realtimeManager.disconnect();
    };
  }, [accessToken, isGuest, dispatch]);

  return null;
}
