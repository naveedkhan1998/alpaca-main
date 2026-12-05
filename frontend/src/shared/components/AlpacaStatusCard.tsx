import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  Loader2,
  WifiOff,
  Wifi,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useCheckAlpacaStatusQuery } from '@/api/alpacaService';

const containerVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: 'easeOut' as const,
    },
  },
};

const AlpacaStatusCard: React.FC = () => {
  const {
    data: alpacaStatusData,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useCheckAlpacaStatusQuery(undefined, {
    pollingInterval: 60000,
  });

  // Derived state for error message
  const errorMessage = React.useMemo(() => {
    if (!error) return null;
    if ('status' in error && error.status === 404) {
      return 'Service not found. Please check your configuration.';
    }
    return 'Connection error. Please try again.';
  }, [error]);

  const isConnected = alpacaStatusData?.data?.connection_status ?? false;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="w-full"
    >
      <div className="rounded-none border border-border/80 bg-background">
        <div className="flex items-center justify-between border-b border-border/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-none border border-border/80 ${
                isConnected && !isLoading
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : isLoading
                    ? 'text-muted-foreground'
                    : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isConnected ? (
                <Wifi className="h-3.5 w-3.5" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" />
              )}
            </div>
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                Connection Status
              </h3>
              <p className="font-mono text-[10.5px] text-muted-foreground">
                Trading platform connection
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge status={isConnected} isLoading={isLoading} />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading || isFetching}
              className="h-7 w-7 rounded-none p-0 text-muted-foreground hover:bg-muted/30 hover:text-foreground"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading || isFetching ? 'animate-spin' : ''}`}
              />
            </Button>
          </div>
        </div>

        <div className="p-4">
          {errorMessage ? (
            <div className="flex items-center gap-2.5 border border-border/80 border-l-2 border-l-rose-500 bg-background px-3 py-2.5 font-mono text-xs text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border border-border/80 bg-muted/15 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  {isConnected ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  )}
                  <span className="font-mono text-xs font-medium text-foreground">
                    {isLoading
                      ? 'Checking connection...'
                      : isConnected
                        ? 'Connected to Alpaca'
                        : 'Not connected'}
                  </span>
                </div>
                {isConnected && !isLoading && (
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Live
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between font-mono text-[10.5px] tabular-nums text-muted-foreground">
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
                <span>Auto-refresh: 60s</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const StatusBadge: React.FC<{ status: boolean; isLoading: boolean }> = ({
  status,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <span className="inline-flex items-center gap-1 border border-border/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" />
        Checking
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 border border-border/80 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
        status
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-rose-600 dark:text-rose-400'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
        }`}
      />
      {status ? 'Connected' : 'Disconnected'}
    </span>
  );
};

export default AlpacaStatusCard;
