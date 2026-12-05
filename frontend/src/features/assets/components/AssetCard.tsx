import React from 'react';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { Asset } from '@/types/common-types';

type Props = {
  asset: Asset;
  onSelect: (asset: Asset) => void;
  onWatchlist: (asset: Asset, e: React.MouseEvent) => void;
};

export const AssetCard: React.FC<Props> = ({
  asset,
  onSelect,
  onWatchlist,
}) => {
  return (
    <div
      className="flex flex-col justify-between bg-background p-3.5 rounded-none transition-colors cursor-pointer hover:bg-muted/30"
      onClick={() => onSelect(asset)}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="min-w-0">
          <p className="font-mono tabular-nums text-[13px] font-bold tracking-tight text-foreground">
            {asset.symbol}
          </p>
          <p
            className="text-[11px] text-muted-foreground truncate"
            title={asset.name}
          >
            {asset.name}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Add ${asset.symbol} to watchlist`}
          onClick={e => onWatchlist(asset, e)}
          className="h-7 w-7 shrink-0 rounded-none p-0 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
        >
          <Heart className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 mt-1">
        <span className="inline-flex items-center border border-border/80 rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {asset.asset_class.replace('_', ' ')}
        </span>
        <span
          className={`inline-flex items-center border rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
            asset.tradable
              ? 'border-emerald-600/40 text-emerald-600 dark:border-emerald-400/40 dark:text-emerald-400'
              : 'border-rose-600/40 text-rose-600 dark:border-rose-400/40 dark:text-rose-400'
          }`}
        >
          {asset.tradable ? 'Tradable' : 'No Trade'}
        </span>
      </div>

      <p className="mt-2.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {asset.exchange}
      </p>
    </div>
  );
};
