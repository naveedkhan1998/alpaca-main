import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Building2, Calendar, AlertCircle } from 'lucide-react';
import { useGetWatchListsQuery } from '@/api/watchlistService';
import { WatchList } from '@/types/common-types';
import { WatchListDialog } from './WatchListDialog';

interface WatchListsListProps {
  onWatchListSelect: (watchlist: WatchList) => void;
}

export const WatchListsList: React.FC<WatchListsListProps> = ({
  onWatchListSelect,
}) => {
  const { data, isLoading, error, refetch } = useGetWatchListsQuery({});
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const watchlists = data?.results || [];

  const handleCreateSuccess = useCallback(() => {
    setCreateDialogOpen(false);
    refetch();
  }, [refetch]);

  if (isLoading) {
    return (
      <div className="grid gap-px border border-border/80 bg-border/80 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-background p-4 space-y-3">
            <Skeleton className="w-40 h-5 rounded-none" />
            <Skeleton className="w-3/4 h-3.5 rounded-none" />
            <div className="flex items-center justify-between pt-2">
              <Skeleton className="w-20 h-4 rounded-none" />
              <Skeleton className="w-24 h-4 rounded-none" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="rounded-none border border-rose-600/40 dark:border-rose-400/40 bg-background text-rose-600 dark:text-rose-400 shadow-none">
        <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
        <AlertDescription className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
          Failed to load watchlists. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  if (watchlists.length === 0) {
    return (
      <div className="border border-border/80 rounded-none bg-background py-12 px-6 text-center">
        <div className="flex items-center justify-center w-10 h-10 mx-auto border border-border/80 rounded-none bg-background">
          <Building2 className="w-5 h-5 text-muted-foreground" />
        </div>
        <h3 className="mt-3 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
          No watchlists yet
        </h3>
        <p className="mt-1.5 text-[12px] text-muted-foreground">
          Create your first watchlist to start organizing your favorite assets.
        </p>
        <Button
          size="sm"
          className="mt-4 h-8 rounded-none font-mono text-[11px] uppercase tracking-wider shadow-none"
          onClick={() => setCreateDialogOpen(true)}
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Create Watchlist
        </Button>
        <WatchListDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onSuccess={handleCreateSuccess}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
          Your Watchlists
          <span className="ml-2 font-mono tabular-nums text-[11px] text-muted-foreground">
            ({watchlists.length})
          </span>
        </h2>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="h-8 rounded-none font-mono text-[11px] uppercase tracking-wider shadow-none"
            onClick={() => setCreateDialogOpen(true)}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Create Watchlist
          </Button>
        </div>
      </div>

      <div className="grid gap-px border border-border/80 bg-border/80 md:grid-cols-2 lg:grid-cols-3">
        {watchlists.map(watchlist => (
          <div
            key={watchlist.id}
            className="flex flex-col justify-between bg-background p-4 rounded-none transition-colors cursor-pointer hover:bg-muted/30"
            onClick={() => onWatchListSelect(watchlist)}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-semibold tracking-tight text-foreground truncate">
                  {watchlist.name}
                </h3>
                <span
                  className={`inline-flex items-center border rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                    watchlist.is_active
                      ? 'border-emerald-600/40 text-emerald-600 dark:border-emerald-400/40 dark:text-emerald-400'
                      : 'border-border/80 text-muted-foreground'
                  }`}
                >
                  {watchlist.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              {watchlist.description && (
                <p className="text-[11px] line-clamp-2 text-muted-foreground">
                  {watchlist.description}
                </p>
              )}
            </div>
            <div className="flex items-center justify-between pt-4 mt-3 border-t border-border/60 font-mono tabular-nums text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                <span>{watchlist.asset_count} assets</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {new Date(watchlist.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <WatchListDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
};
