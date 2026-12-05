import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle } from 'lucide-react';
import { useGetWatchListByIdQuery } from '@/api/watchlistService';
import { Asset } from '@/types/common-types';

interface WatchListAssetsProps {
  watchlistId: number;
  onAssetSelect?: (asset: Asset) => void;
  selectedAssetId?: number;
}

export const WatchListAssets: React.FC<WatchListAssetsProps> = ({
  watchlistId,
  onAssetSelect,
  selectedAssetId,
}) => {
  const {
    data: watchlist,
    isLoading,
    error,
  } = useGetWatchListByIdQuery(watchlistId);

  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="p-3 space-y-1.5 bg-background">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="w-full h-9 rounded-none" />
        ))}
      </div>
    );
  }

  if (error || !watchlist) {
    return (
      <div className="flex items-center gap-2 m-3 p-3 font-mono text-[11px] border rounded-none border-rose-600/40 dark:border-rose-400/40 bg-background text-rose-600 dark:text-rose-400">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        Failed to load assets
      </div>
    );
  }

  if (!watchlist.assets || watchlist.assets.length === 0) {
    return (
      <div className="py-6 font-mono text-[11px] text-center text-muted-foreground">
        No assets yet. Add from the Instruments page.
      </div>
    );
  }

  return (
    <div
      role="region"
      tabIndex={0}
      aria-label="Watchlist instruments"
      className="overflow-x-auto bg-background"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-background border-b border-border/80 hover:bg-transparent">
            <TableHead className="h-auto px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Symbol
            </TableHead>
            <TableHead className="h-auto px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Class
            </TableHead>
            {!selectedAssetId && (
              <>
                <TableHead className="h-auto px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Name
                </TableHead>

                <TableHead className="h-auto px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Exchange
                </TableHead>
              </>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {watchlist.assets.map(watchlistAsset => {
            const isSelected = selectedAssetId === watchlistAsset.asset.id;
            return (
              <TableRow
                key={watchlistAsset.id}
                onClick={() => {
                  if (onAssetSelect) {
                    onAssetSelect(watchlistAsset.asset);
                  } else {
                    navigate(`/graphs/${watchlistAsset.asset.id}`, {
                      state: { obj: watchlistAsset.asset },
                    });
                  }
                }}
                className={`cursor-pointer transition-colors border-b border-border/60 border-l-2 ${
                  isSelected
                    ? 'bg-muted/40 border-l-foreground'
                    : 'border-l-transparent hover:bg-muted/20'
                }`}
              >
                <TableCell className="px-3 py-2 font-mono tabular-nums text-[11px] font-bold text-foreground">
                  {watchlistAsset.asset.symbol}
                </TableCell>
                <TableCell className="px-3 py-2 text-[11px]">
                  <span className="inline-flex items-center border border-border/80 rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider whitespace-nowrap text-muted-foreground">
                    {watchlistAsset.asset.asset_class.replace('_', ' ')}
                  </span>
                </TableCell>
                {!selectedAssetId && (
                  <>
                    <TableCell className="px-3 py-2 text-[11px] max-w-[200px]">
                      <div
                        className="truncate text-foreground/90"
                        title={watchlistAsset.asset.name}
                      >
                        {watchlistAsset.asset.name}
                      </div>
                    </TableCell>

                    <TableCell className="px-3 py-2 font-mono text-[11px] uppercase text-muted-foreground">
                      {watchlistAsset.asset.exchange}
                    </TableCell>
                  </>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
