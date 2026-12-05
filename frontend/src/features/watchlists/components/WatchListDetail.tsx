import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Edit,
  Trash2,
  MoreVertical,
  AlertTriangle,
  Plus,
  BarChart2,
  X,
} from 'lucide-react';
import {
  useGetWatchListByIdQuery,
  useDeleteWatchListMutation,
  useAddAssetToWatchListMutation,
} from '@/api/watchlistService';
import { WatchListDialog } from './WatchListDialog';
import { WatchListAssets } from './WatchListAssets';
import { WatchlistChart } from './WatchlistChart';
import { AssetSearch } from '@/components/AssetSearch';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { Asset } from '@/types/common-types';
import { useIsMobile } from '@/hooks/useMobile';
import { toast } from 'sonner';

interface WatchListDetailProps {
  watchlistId: number;
  onBack: () => void;
}

export const WatchListDetail: React.FC<WatchListDetailProps> = ({
  watchlistId,
  onBack,
}) => {
  const requireAuth = useRequireAuth();
  const isMobile = useIsMobile();
  const {
    data: watchlist,
    isLoading,
    error,
  } = useGetWatchListByIdQuery(watchlistId);
  const [deleteWatchList] = useDeleteWatchListMutation();
  const [addAssetToWatchlist] = useAddAssetToWatchListMutation();

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addAssetOpen, setAddAssetOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  useEffect(() => {
    setSelectedAsset(null);
  }, [watchlistId]);

  const existingAssetIds = useMemo(() => {
    if (!watchlist?.assets) return new Set<number>();
    return new Set(watchlist.assets.map(a => a.asset.id));
  }, [watchlist]);

  const handleDelete = async () => {
    if (!requireAuth('delete watchlists')) return;

    if (window.confirm('Delete this watchlist? This cannot be undone.')) {
      try {
        await deleteWatchList(watchlistId).unwrap();
        onBack();
      } catch (error) {
        console.error('Error deleting watchlist:', error);
      }
    }
  };

  const handleAddAsset = async (asset: Asset) => {
    try {
      await addAssetToWatchlist({
        watchlist_id: watchlistId,
        asset_id: asset.id,
      }).unwrap();
      toast.success(`Added ${asset.symbol} to ${watchlist?.name}`);
      setAddAssetOpen(false);
    } catch (error) {
      console.error('Error adding asset:', error);
      toast.error('Failed to add asset to watchlist');
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-4 bg-background">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="w-48 h-5 rounded-none" />
            <Skeleton className="w-32 h-3.5 rounded-none" />
          </div>
          <Skeleton className="w-8 h-8 rounded-none" />
        </div>
        <Skeleton className="w-full h-48 rounded-none" />
      </div>
    );
  }

  if (error || !watchlist) {
    return (
      <div className="flex items-center gap-2 m-4 p-4 font-mono text-[11px] border rounded-none border-rose-600/40 dark:border-rose-400/40 bg-background text-rose-600 dark:text-rose-400">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        Failed to load watchlist
      </div>
    );
  }

  const hasAssets = watchlist.assets && watchlist.assets.length > 0;

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-border/80 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold tracking-tight text-foreground truncate">
              {watchlist.name}
            </h2>
            {!watchlist.is_active && (
              <span className="inline-flex items-center border border-border/80 rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Inactive
              </span>
            )}
          </div>
          {watchlist.description && (
            <p className="text-[12px] truncate text-muted-foreground mt-0.5">
              {watchlist.description}
            </p>
          )}
          <div className="flex gap-4 mt-1 font-mono tabular-nums text-[11px] text-muted-foreground">
            <span>{watchlist.asset_count} assets</span>
            <span>
              Created {new Date(watchlist.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            size="sm"
            variant="outline"
            className="h-7 rounded-none border-border/80 bg-background px-2.5 font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
            onClick={() => {
              if (!requireAuth('add assets to watchlists')) return;
              setAddAssetOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Add Asset
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Watchlist actions"
                className="w-7 h-7 rounded-none text-muted-foreground hover:bg-muted/40 hover:text-foreground"
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="rounded-none border-border/80 bg-background shadow-none"
            >
              <DropdownMenuItem
                className="rounded-none font-mono text-[11px] uppercase tracking-wider"
                onClick={() => {
                  if (!requireAuth('edit watchlists')) return;
                  setEditDialogOpen(true);
                }}
              >
                <Edit className="w-3.5 h-3.5 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-border/80" />
              <DropdownMenuItem
                onClick={handleDelete}
                className="rounded-none font-mono text-[11px] uppercase tracking-wider text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Content Area */}
      <div className="grid flex-1 min-h-0 grid-cols-1 xl:grid-cols-12">
        {/* Asset List - Takes full width if no asset selected, or partial if selected */}
        {hasAssets ? (
          <div
            className={`${
              selectedAsset
                ? 'xl:col-span-5 hidden xl:block xl:border-r xl:border-border/80'
                : 'xl:col-span-12'
            } overflow-y-auto bg-background`}
          >
            <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider border-b border-border/80 bg-background text-muted-foreground">
              Select an asset to view chart
            </div>
            <WatchListAssets
              watchlistId={watchlistId}
              onAssetSelect={setSelectedAsset}
              selectedAssetId={selectedAsset?.id}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center m-4 p-8 border border-dashed border-border/80 rounded-none xl:col-span-12 bg-background">
            <div className="flex items-center justify-center w-10 h-10 mb-3 border border-border/80 rounded-none bg-background">
              <Plus className="w-5 h-5 text-muted-foreground" />
            </div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
              Watchlist is empty
            </h3>
            <p className="max-w-sm mt-1.5 mb-5 text-[12px] text-center text-muted-foreground">
              Start tracking markets by adding assets to this watchlist.
            </p>
            <Button
              size="sm"
              className="h-8 rounded-none font-mono text-[11px] uppercase tracking-wider shadow-none"
              onClick={() => {
                if (!requireAuth('add assets to watchlists')) return;
                setAddAssetOpen(true);
              }}
            >
              Add Your First Asset
            </Button>
          </div>
        )}

        {/* Chart Area (Desktop: Right Side, Mobile: Replaces List when selected) */}
        {selectedAsset ? (
          <div
            className={`xl:col-span-7 flex flex-col bg-background ${
              isMobile
                ? 'col-span-1 fixed inset-0 mt-14 border-t border-border/80 bg-background z-20'
                : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border/80 bg-background">
              <div className="flex items-center gap-2 min-w-0">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close chart"
                  onClick={() => setSelectedAsset(null)}
                  className="w-7 h-7 -ml-1 rounded-none text-muted-foreground hover:bg-muted/40 hover:text-foreground shrink-0"
                >
                  <X className="w-4 h-4" />
                </Button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono tabular-nums text-sm font-bold text-foreground">
                      {selectedAsset.symbol}
                    </span>
                    <span className="inline-flex items-center border border-border/80 rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {selectedAsset.asset_class.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {selectedAsset.name}
                  </div>
                </div>
              </div>
              {/* Link to full graph page */}
              <Button
                variant="outline"
                size="sm"
                className="h-7 rounded-none border-border/80 bg-background px-2.5 font-mono text-[10px] uppercase tracking-wider shadow-none hover:bg-muted/40 shrink-0"
                asChild
              >
                <Link to={`/graphs/${selectedAsset.id}`}>
                  <BarChart2 className="w-3.5 h-3.5 mr-1.5" />
                  Full Chart
                </Link>
              </Button>
            </div>
            <div className="flex-1 min-h-[300px] overflow-hidden relative bg-background">
              <WatchlistChart assetId={selectedAsset.id} />
            </div>
          </div>
        ) : (
          /* Desktop Empty State for Chart Area */
          hasAssets && <></>
        )}
      </div>

      <WatchListDialog
        watchlist={watchlist}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={() => setEditDialogOpen(false)}
      />

      <AssetSearch
        open={addAssetOpen}
        onOpenChange={setAddAssetOpen}
        isMobile={isMobile}
        onAssetSelect={handleAddAsset}
        actionLabel={`Add to ${watchlist.name}`}
        existingAssetIds={existingAssetIds}
      />
    </div>
  );
};
