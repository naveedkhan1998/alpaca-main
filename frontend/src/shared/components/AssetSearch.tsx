import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Heart,
  TrendingUp,
  Loader2,
  X,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useSearchAssetsOptimizedQuery } from '@/api/assetService';
import { AddToWatchlistDialog } from '../../features/assets/components/AddToWatchlistDialog';
import { Asset } from '@/types/common-types';
import { useDebounce } from '@/hooks/useDebounce';
import { useRequireAuth } from '@/hooks/useRequireAuth';

interface AssetSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isMobile?: boolean;
  /**
   * If provided, clicking the add button will call this callback instead of opening the generic "Add to Watchlist" dialog.
   * Use this when you already have a target watchlist context.
   */
  onAssetSelect?: (asset: Asset) => void;
  /**
   * Label for the action button. Defaults to "Add to Watchlist".
   */
  actionLabel?: string;
  /**
   * Set of asset IDs that are already added to the target context.
   * If an asset ID is in this set, the button will show as "Added" and be disabled.
   */
  existingAssetIds?: Set<number>;
}

const AssetSearchItem: React.FC<{
  asset: Asset;
  onAddToWatchlist: (asset: Asset) => void;
  actionLabel?: string;
  isAdded?: boolean;
}> = ({ asset, onAddToWatchlist, actionLabel, isAdded }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className="group border-b border-border/60 last:border-b-0"
    >
      <div className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-muted/25">
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-2">
            <h4 className="truncate font-mono text-xs font-bold tracking-tight text-foreground">
              {asset.symbol}
            </h4>
            <span className="border border-border/80 bg-muted/20 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
              {asset.asset_class.replace('_', ' ')}
            </span>
          </div>
          <p className="line-clamp-1 font-mono text-[11px] text-muted-foreground">
            {asset.name}
          </p>
          <div className="flex items-center gap-2.5 font-mono text-[10px] text-muted-foreground/80">
            <span>{asset.exchange}</span>
            {asset.tradable && (
              <span className="text-emerald-600 dark:text-emerald-400">
                TRADABLE
              </span>
            )}
          </div>
        </div>

        <Button
          size="sm"
          variant={isAdded ? 'secondary' : 'ghost'}
          disabled={isAdded}
          onClick={e => {
            e.stopPropagation();
            onAddToWatchlist(asset);
          }}
          className={`h-7 shrink-0 gap-1.5 rounded-none border px-2.5 font-mono text-[10.5px] uppercase tracking-wider transition-colors ${
            isAdded
              ? 'cursor-not-allowed border-border/60 bg-muted/30 text-muted-foreground opacity-70'
              : 'border-border/80 text-muted-foreground hover:border-foreground hover:bg-muted/30 hover:text-foreground'
          }`}
        >
          {isAdded ? (
            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Heart className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {isAdded ? 'Added' : actionLabel || 'Add to Watchlist'}
          </span>
        </Button>
      </div>
    </motion.div>
  );
};

export const AssetSearch: React.FC<AssetSearchProps> = ({
  open,
  onOpenChange,
  isMobile = false,
  onAssetSelect,
  actionLabel,
  existingAssetIds,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showWatchlistDialog, setShowWatchlistDialog] = useState(false);
  const debouncedSearch = useDebounce(searchQuery, 300);
  const requireAuth = useRequireAuth();

  const { data, isLoading, isFetching, error } = useSearchAssetsOptimizedQuery(
    {
      q: debouncedSearch,
      limit: 20,
    },
    {
      skip: !debouncedSearch || debouncedSearch.length < 2,
    }
  );

  const assets = data?.results || [];
  const errorStatus =
    error && typeof error === 'object' && 'status' in error
      ? (error as { status?: number }).status
      : undefined;
  const errorMessage =
    errorStatus === 429
      ? 'Rate limit reached. Please wait a moment or log in for higher limits.'
      : 'Unable to load search results. Please try again.';

  const handleAddToWatchlist = useCallback(
    (asset: Asset) => {
      if (onAssetSelect) {
        onAssetSelect(asset);
        return;
      }

      if (!requireAuth('add assets to watchlists')) return;
      setSelectedAsset(asset);
      setShowWatchlistDialog(true);
    },
    [requireAuth, onAssetSelect]
  );

  const handleClose = useCallback(() => {
    setSearchQuery('');
    onOpenChange(false);
  }, [onOpenChange]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === 'Escape' && open) {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange, handleClose]);

  const content = (
    <div className="flex flex-col">
      {/* Search Input */}
      <div className="relative border-b border-border/80 px-4 py-2.5">
        <Search className="pointer-events-none absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search assets by symbol or name..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="h-9 rounded-none border-border/80 bg-background pl-9 pr-9 font-mono text-xs focus-visible:border-foreground focus-visible:ring-0"
          autoFocus
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-none text-muted-foreground hover:bg-muted/30 hover:text-foreground"
            onClick={() => setSearchQuery('')}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Results */}
      <ScrollArea className="max-h-[65dvh] flex-1">
        <div className="pb-2">
          {!searchQuery || searchQuery.length < 2 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="mb-3 h-5 w-5 text-muted-foreground/50" />
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Start typing to search assets
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground/70">
                Search by symbol, name, or exchange
              </p>
            </div>
          ) : isLoading || isFetching ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="mb-3 h-5 w-5 animate-spin text-foreground" />
              <p className="font-mono text-xs text-muted-foreground">
                Searching assets...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="mb-3 h-5 w-5 text-rose-600 dark:text-rose-400" />
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                {errorStatus === 429 ? 'Rate limit reached' : 'Search error'}
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                {errorMessage}
              </p>
            </div>
          ) : assets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <TrendingUp className="mb-3 h-5 w-5 text-muted-foreground/50" />
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                No assets found
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground/70">
                Try a different search term
              </p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div>
                <p className="border-b border-border/60 bg-muted/15 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider tabular-nums text-muted-foreground">
                  {assets.length} {assets.length === 1 ? 'Result' : 'Results'}
                </p>
                {assets.map(asset => (
                  <AssetSearchItem
                    key={asset.id}
                    asset={asset}
                    onAddToWatchlist={handleAddToWatchlist}
                    actionLabel={actionLabel}
                    isAdded={existingAssetIds?.has(asset.id)}
                  />
                ))}
              </div>
            </AnimatePresence>
          )}
        </div>
      </ScrollArea>

      {/* Footer hint */}
      {!isMobile && (
        <div className="flex items-center justify-center gap-2 border-t border-border/80 bg-background px-4 py-2 font-mono text-[10px] text-muted-foreground">
          <kbd className="rounded-none border border-border/80 bg-muted/30 px-1.5 py-0.5 font-mono text-[10px] font-bold">
            Ctrl
          </kbd>
          <span>+</span>
          <kbd className="rounded-none border border-border/80 bg-muted/30 px-1.5 py-0.5 font-mono text-[10px] font-bold">
            K
          </kbd>
          <span>to open</span>
          <span className="mx-1.5">&middot;</span>
          <kbd className="rounded-none border border-border/80 bg-muted/30 px-1.5 py-0.5 font-mono text-[10px] font-bold">
            ESC
          </kbd>
          <span>to close</span>
        </div>
      )}
    </div>
  );

  // Desktop Dialog
  if (!isMobile) {
    return (
      <>
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogContent className="max-h-[85dvh] max-w-2xl gap-0 rounded-none border border-border bg-background p-0 shadow-none">
            <DialogHeader className="border-b border-border/80 px-4 py-3">
              <DialogTitle className="flex items-center gap-2 font-mono text-xs font-black uppercase tracking-wider text-foreground">
                <Search className="h-3.5 w-3.5" />
                {actionLabel || 'Add Asset to Watchlist'}
              </DialogTitle>
            </DialogHeader>
            {content}
          </DialogContent>
        </Dialog>

        <AddToWatchlistDialog
          asset={selectedAsset}
          open={showWatchlistDialog}
          onOpenChange={setShowWatchlistDialog}
        />
      </>
    );
  }

  // Mobile Drawer
  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="h-[90dvh] rounded-none border-t border-border bg-background p-0">
          <DrawerHeader className="border-b border-border/80 px-4 py-3 text-left">
            <DrawerTitle className="flex items-center gap-2 font-mono text-xs font-black uppercase tracking-wider text-foreground">
              <Search className="h-3.5 w-3.5" />
              {actionLabel || 'Add Asset to Watchlist'}
            </DrawerTitle>
          </DrawerHeader>
          {content}
        </DrawerContent>
      </Drawer>

      <AddToWatchlistDialog
        asset={selectedAsset}
        open={showWatchlistDialog}
        onOpenChange={setShowWatchlistDialog}
      />
    </>
  );
};

export default AssetSearch;
