import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
  realtimeManager,
  type RealtimeMessageHandler,
  type RealtimeRecoveryHandler,
} from './centrifugeClient';

/**
 * Reactive boolean indicating whether the Centrifugo WebSocket is connected.
 * Components use this to relax HTTP polling to a safety-net interval when connected
 * and automatically revert to fast polling if the socket disconnects.
 */
export function useRealtimeConnected(): boolean {
  return useSyncExternalStore(
    realtimeManager.subscribeStatus,
    realtimeManager.isConnected,
    () => false
  );
}

/**
 * Returns `connectedSafetyNetMs` when realtime push is connected,
 * `fallbackMs` when disconnected, or `0` when `enabled` is false.
 */
export function useRealtimePollInterval(
  fallbackMs: number,
  connectedSafetyNetMs = 30_000,
  enabled = true
): number {
  const connected = useRealtimeConnected();
  if (!enabled) return 0;
  return connected ? connectedSafetyNetMs : fallbackMs;
}

/**
 * Subscribe to a Centrifugo channel with automatic ref-counted cleanup.
 * Passing `null` or `undefined` as `channel` skips subscribing.
 */
export function useRealtimeChannel(
  channel: string | null | undefined,
  onMessage: RealtimeMessageHandler,
  onMissedRecovery?: RealtimeRecoveryHandler
): void {
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const onRecoveryRef = useRef(onMissedRecovery);
  onRecoveryRef.current = onMissedRecovery;

  useEffect(() => {
    if (!channel) return;
    return realtimeManager.subscribe(
      channel,
      data => onMessageRef.current(data),
      () => onRecoveryRef.current?.()
    );
  }, [channel]);
}
