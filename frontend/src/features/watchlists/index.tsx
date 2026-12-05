import React, { useCallback, useMemo, useState } from 'react';

import {
  PageLayout,
  PageHeader,
  PageSubHeader,
  PageContent,
  PageActions,
} from '@/components/PageLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Plus, Search, AlertTriangle } from 'lucide-react';
import { WatchListDetail } from './components/WatchListDetail';
import { WatchListDialog } from './components/WatchListDialog';
import { setSelectedWatchlist } from './watchlistSlice';

import { WatchList } from '@/types/common-types';
import { useAppDispatch, useAppSelector } from 'src/app/hooks';
import { useGetWatchListsQuery } from '@/api/watchlistService';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export const WatchlistsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const selectedWatchlist = useAppSelector(
    state => state.watchlist.selectedWatchlist
  );
  const { data, isLoading, error, refetch } = useGetWatchListsQuery({});
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const requireAuth = useRequireAuth();

  const handleWatchListSelect = useCallback(
    (watchlist: WatchList) => {
      dispatch(setSelectedWatchlist(watchlist));
    },
    [dispatch]
  );

  const handleBack = useCallback(() => {
    dispatch(setSelectedWatchlist(null));
  }, [dispatch]);

  const watchlists = useMemo(() => data?.results || [], [data]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return watchlists.filter((w: WatchList) => {
      if (showActiveOnly && !w.is_active) return false;
      if (!q) return true;
      const hay = `${w.name} ${w.description ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [watchlists, query, showActiveOnly]);

  return (
    <PageLayout
      header={<PageHeader>Watchlists</PageHeader>}
      subheader={
        <PageSubHeader>Organize and monitor your instruments</PageSubHeader>
      }
      actions={
        <PageActions>
          {selectedWatchlist && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="h-7 rounded-none px-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            >
              <ArrowLeft className="w-3 h-3 mr-1" />
              Back
            </Button>
          )}
          <Button
            size="sm"
            className="h-7 rounded-none px-2.5 font-mono text-[11px] uppercase tracking-wider shadow-none"
            onClick={() => {
              if (!requireAuth('create watchlists')) return;
              setCreateOpen(true);
            }}
          >
            <Plus className="w-3 h-3 mr-1" /> New
          </Button>
        </PageActions>
      }
    >
      <PageContent>
        <div className="grid grid-cols-1 gap-px border border-border/80 bg-border/80 md:grid-cols-12">
          {/* Sidebar (List) */}
          <div
            className={`bg-background md:col-span-5 lg:col-span-4 ${selectedWatchlist ? 'hidden md:block' : 'block'}`}
          >
            <div className="flex flex-col h-full bg-background">
              <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/80">
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Your Watchlists
                </h3>
                <span className="font-mono tabular-nums text-[10px] text-muted-foreground">
                  {filtered.length}
                </span>
              </div>
              <div className="p-3 space-y-2.5 border-b border-border/80">
                <div className="relative">
                  <Search className="absolute w-3.5 h-3.5 -translate-y-1/2 pointer-events-none left-2.5 top-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search…"
                    className="h-8 pl-8 rounded-none border-border/80 bg-background font-mono text-[12px] shadow-none outline-none"
                  />
                </div>
                <div
                  className="flex items-center gap-1 border-b border-border/80"
                  role="tablist"
                  aria-label="Filter watchlists"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!showActiveOnly}
                    onClick={() => setShowActiveOnly(false)}
                    className={`px-2.5 py-1.5 -mb-px rounded-none border-b-2 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                      !showActiveOnly
                        ? 'border-foreground text-foreground font-bold'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={showActiveOnly}
                    onClick={() => setShowActiveOnly(true)}
                    className={`px-2.5 py-1.5 -mb-px rounded-none border-b-2 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                      showActiveOnly
                        ? 'border-foreground text-foreground font-bold'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Active
                  </button>
                </div>
              </div>

              {/* List body */}
              <div className="flex-1">
                {isLoading ? (
                  <div className="p-3 space-y-1.5">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="w-full h-10 rounded-none animate-pulse bg-muted/40"
                      />
                    ))}
                  </div>
                ) : error ? (
                  <div className="flex items-center gap-1.5 m-3 p-2.5 font-mono text-[11px] border rounded-none border-rose-600/40 dark:border-rose-400/40 bg-background text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Failed to load watchlists
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="py-8 text-center font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    No watchlists found
                  </div>
                ) : (
                  <div className="divide-y divide-border/60">
                    {filtered.map(w => {
                      const isSelected = selectedWatchlist?.id === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => handleWatchListSelect(w)}
                          className={`w-full rounded-none px-3 py-2 text-left transition-colors border-l-2 ${
                            isSelected
                              ? 'bg-muted/40 text-foreground border-l-foreground'
                              : 'hover:bg-muted/20 border-l-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[12px] font-medium truncate block text-foreground">
                                {w.name}
                              </span>
                              {w.description && (
                                <p className="line-clamp-1 text-[10px] text-muted-foreground">
                                  {w.description}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono tabular-nums text-[11px] text-muted-foreground">
                                {w.asset_count}
                              </span>
                              {!w.is_active && (
                                <span className="inline-flex items-center border border-border/80 rounded-none bg-background px-1 py-0 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                                  Off
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Detail Pane */}
          <div
            className={`bg-background md:col-span-7 lg:col-span-8 ${selectedWatchlist ? 'block' : 'hidden md:block'}`}
          >
            {selectedWatchlist ? (
              <WatchListDetail
                watchlistId={selectedWatchlist.id}
                onBack={handleBack}
              />
            ) : (
              <div className="flex items-center justify-center p-8 bg-background min-h-[260px]">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Select a watchlist to view details
                </p>
              </div>
            )}
          </div>
        </div>

        <WatchListDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          onSuccess={() => {
            setCreateOpen(false);
            refetch();
          }}
        />
      </PageContent>
    </PageLayout>
  );
};

export default WatchlistsPage;
