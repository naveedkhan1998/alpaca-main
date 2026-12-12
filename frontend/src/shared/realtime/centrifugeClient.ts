import {
  Centrifuge,
  type PublicationContext,
  type SubscribedContext,
  type Subscription,
} from 'centrifuge';

export type RealtimeMessageHandler = (data: unknown) => void;
export type RealtimeRecoveryHandler = () => void;

interface ChannelEntry {
  sub: Subscription;
  handlers: Set<RealtimeMessageHandler>;
  recoveryHandlers: Set<RealtimeRecoveryHandler>;
}

export interface RealtimeTokenPayload {
  enabled: boolean;
  token: string | null;
  ws_url: string;
  user_channel: string;
}

function resolveWsUrl(wsPath: string): string {
  if (/^wss?:\/\//i.test(wsPath)) {
    return wsPath;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const normalized = wsPath.startsWith('/') ? wsPath : `/${wsPath}`;
  return `${proto}//${window.location.host}${normalized}`;
}

class RealtimeManager {
  private client: Centrifuge | null = null;
  private connected = false;
  private statusListeners = new Set<() => void>();
  private channels = new Map<string, ChannelEntry>();
  private pendingChannels = new Map<
    string,
    {
      handlers: Set<RealtimeMessageHandler>;
      recoveryHandlers: Set<RealtimeRecoveryHandler>;
    }
  >();

  public isConnected = (): boolean => this.connected;

  public subscribeStatus = (listener: () => void): (() => void) => {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  };

  private setConnected(next: boolean): void {
    if (this.connected === next) return;
    this.connected = next;
    for (const listener of this.statusListeners) {
      listener();
    }
  }

  public connect(
    wsPath: string,
    token: string,
    getToken: () => Promise<string>
  ): void {
    this.disconnect();

    const wsUrl = resolveWsUrl(wsPath);
    const client = new Centrifuge(wsUrl, {
      token,
      getToken,
      minReconnectDelay: 500,
      maxReconnectDelay: 10_000,
    });

    client.on('connected', () => {
      this.setConnected(true);
    });

    client.on('disconnected', () => {
      this.setConnected(false);
    });

    client.on('error', () => {
      // Non-fatal: Centrifuge handles automatic reconnect and UI falls back to polling
    });

    this.client = client;

    // Attach any channels that were registered before connect()
    for (const [channel, pending] of this.pendingChannels.entries()) {
      this.attachChannel(channel, pending.handlers, pending.recoveryHandlers);
    }
    this.pendingChannels.clear();

    client.connect();
  }

  public disconnect(): void {
    const prev = this.client;
    this.client = null;
    this.setConnected(false);

    // Move active subscriptions back to pending so a reconnect re-attaches them
    for (const [channel, entry] of this.channels.entries()) {
      if (entry.handlers.size > 0 || entry.recoveryHandlers.size > 0) {
        this.pendingChannels.set(channel, {
          handlers: new Set(entry.handlers),
          recoveryHandlers: new Set(entry.recoveryHandlers),
        });
      }
      try {
        entry.sub.unsubscribe();
        prev?.removeSubscription(entry.sub);
      } catch {
        // ignore teardown errors
      }
    }
    this.channels.clear();

    if (prev) {
      try {
        prev.disconnect();
      } catch {
        // ignore teardown errors
      }
    }
  }

  private attachChannel(
    channel: string,
    handlers: Set<RealtimeMessageHandler>,
    recoveryHandlers: Set<RealtimeRecoveryHandler>
  ): void {
    if (!this.client) return;
    const existing = this.channels.get(channel);
    if (existing) {
      for (const h of handlers) existing.handlers.add(h);
      for (const r of recoveryHandlers) existing.recoveryHandlers.add(r);
      return;
    }

    const sub =
      this.client.getSubscription(channel) ??
      this.client.newSubscription(channel);

    const entry: ChannelEntry = {
      sub,
      handlers: new Set(handlers),
      recoveryHandlers: new Set(recoveryHandlers),
    };

    sub.on('publication', (ctx: PublicationContext) => {
      for (const handler of entry.handlers) {
        try {
          handler(ctx.data);
        } catch {
          // isolate subscriber exceptions
        }
      }
    });

    sub.on('subscribed', (ctx: SubscribedContext) => {
      if (ctx.wasRecovering && !ctx.recovered) {
        for (const onRecovery of entry.recoveryHandlers) {
          try {
            onRecovery();
          } catch {
            // isolate recovery handler exceptions
          }
        }
      }
    });

    this.channels.set(channel, entry);
    sub.subscribe();
  }

  public subscribe(
    channel: string,
    onMessage: RealtimeMessageHandler,
    onMissedRecovery?: RealtimeRecoveryHandler
  ): () => void {
    if (!this.client) {
      let pending = this.pendingChannels.get(channel);
      if (!pending) {
        pending = {
          handlers: new Set(),
          recoveryHandlers: new Set(),
        };
        this.pendingChannels.set(channel, pending);
      }
      pending.handlers.add(onMessage);
      if (onMissedRecovery) pending.recoveryHandlers.add(onMissedRecovery);

      return () => {
        const p = this.pendingChannels.get(channel);
        if (p) {
          p.handlers.delete(onMessage);
          if (onMissedRecovery) p.recoveryHandlers.delete(onMissedRecovery);
          if (p.handlers.size === 0 && p.recoveryHandlers.size === 0) {
            this.pendingChannels.delete(channel);
          }
        }
        this.removeActiveHandler(channel, onMessage, onMissedRecovery);
      };
    }

    const handlers = new Set<RealtimeMessageHandler>([onMessage]);
    const recoveryHandlers = new Set<RealtimeRecoveryHandler>(
      onMissedRecovery ? [onMissedRecovery] : []
    );
    this.attachChannel(channel, handlers, recoveryHandlers);

    return () => {
      this.removeActiveHandler(channel, onMessage, onMissedRecovery);
    };
  }

  private removeActiveHandler(
    channel: string,
    onMessage: RealtimeMessageHandler,
    onMissedRecovery?: RealtimeRecoveryHandler
  ): void {
    const entry = this.channels.get(channel);
    if (!entry) return;
    entry.handlers.delete(onMessage);
    if (onMissedRecovery) entry.recoveryHandlers.delete(onMissedRecovery);
    if (entry.handlers.size === 0 && entry.recoveryHandlers.size === 0) {
      this.channels.delete(channel);
      try {
        entry.sub.unsubscribe();
        this.client?.removeSubscription(entry.sub);
      } catch {
        // ignore teardown errors
      }
    }
  }
}

export const realtimeManager = new RealtimeManager();
