import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import {
  Check,
  Heart,
  Loader2,
  Plus,
  Search,
  Building2,
  Globe,
  Layers,
} from 'lucide-react';
import {
  useGetWatchListsQuery,
  useAddAssetToWatchListMutation,
  useCreateWatchListMutation,
} from '@/api/watchlistService';
import { Asset } from '@/types/common-types';
import { useIsMobile } from '@/hooks/useMobile';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { toast } from 'sonner';

interface AddToWatchlistDialogProps {
  asset: Asset | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AddToWatchlistDialog: React.FC<AddToWatchlistDialogProps> = ({
  asset,
  open,
  onOpenChange,
}) => {
  const isMobile = useIsMobile();
  const [selectedWatchlistId, setSelectedWatchlistId] = useState<number | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState('');

  const requireAuth = useRequireAuth();
  const { data: watchlistsData, isLoading: loadingWatchlists } =
    useGetWatchListsQuery({});
  const [addAssetToWatchlist, { isLoading: isAdding }] =
    useAddAssetToWatchListMutation();
  const [createWatchList, { isLoading: isCreatingWatchlist }] =
    useCreateWatchListMutation();

  const watchlists = useMemo(
    () => watchlistsData?.results || [],
    [watchlistsData]
  );

  // Filter watchlists based on search query
  const filteredWatchlists = useMemo(() => {
    if (!searchQuery.trim()) return watchlists;
    return watchlists.filter(w =>
      w.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [watchlists, searchQuery]);

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => {
      setSelectedWatchlistId(null);
      setSearchQuery('');
    }, 300);
  };

  const handleCreateAndAdd = async () => {
    if (!asset || !searchQuery.trim()) return;
    if (!requireAuth('create watchlists')) return;

    try {
      const newWatchlist = await createWatchList({
        name: searchQuery,
        is_active: true,
      }).unwrap();

      try {
        await addAssetToWatchlist({
          watchlist_id: newWatchlist.data.id,
          asset_id: asset.id,
        }).unwrap();
        toast.success(`Created "${searchQuery}" and added ${asset.symbol}`);
        handleClose();
      } catch (addError) {
        console.error('Error adding asset to new watchlist:', addError);
        toast.warning(
          `Watchlist "${searchQuery}" created, but failed to add asset.`
        );
        handleClose();
      }
    } catch (createError) {
      console.error('Error creating watchlist:', createError);
      toast.error('Failed to create watchlist');
    }
  };

  const handleAdd = async () => {
    if (!asset || !selectedWatchlistId) return;
    if (!requireAuth('add assets to watchlists')) return;

    try {
      await addAssetToWatchlist({
        watchlist_id: selectedWatchlistId,
        asset_id: asset.id,
      }).unwrap();

      const watchlistName = watchlists.find(
        w => w.id === selectedWatchlistId
      )?.name;
      toast.success(`Added ${asset.symbol} to ${watchlistName}`);
      handleClose();
    } catch (error) {
      console.error('Error adding asset to watchlist:', error);
      toast.error('Failed to add to watchlist');
    }
  };

  const assetPreview = asset ? (
    <div className="flex items-start gap-3 p-3 mb-4 border border-border/80 rounded-none bg-background">
      <div className="flex items-center justify-center w-9 h-9 border border-border/80 rounded-none bg-background shrink-0">
        {asset.asset_class === 'crypto' ? (
          <Globe className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
        ) : (
          <Building2 className="w-4 h-4 text-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-mono tabular-nums text-sm font-bold tracking-tight text-foreground">
            {asset.symbol}
          </h3>
          <span className="inline-flex items-center border border-border/80 rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {asset.asset_class.replace('_', ' ')}
          </span>
        </div>
        <p className="text-[12px] truncate text-muted-foreground">
          {asset.name}
        </p>
        <div className="flex items-center gap-2 mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          <span className="flex items-center gap-1">
            <Layers className="w-3 h-3" /> {asset.exchange}
          </span>
        </div>
      </div>
    </div>
  ) : null;

  const watchlistList = (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute w-3.5 h-3.5 -translate-y-1/2 left-2.5 top-1/2 text-muted-foreground" />
        <Input
          placeholder="Search or create watchlist..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="h-8 pl-8 rounded-none border-border/80 bg-background font-mono text-[12px] shadow-none outline-none"
        />
      </div>

      <ScrollArea className="h-[280px] -mx-1 pr-3">
        {loadingWatchlists ? (
          <div className="space-y-1.5 py-2">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="w-full h-12 rounded-none" />
            ))}
          </div>
        ) : (
          <div className="space-y-1.5 py-2">
            {/* Create New Option (if search doesn't match exactly) */}
            {searchQuery &&
              !watchlists.some(
                w => w.name.toLowerCase() === searchQuery.toLowerCase()
              ) && (
                <button
                  type="button"
                  onClick={handleCreateAndAdd}
                  disabled={isCreatingWatchlist || isAdding}
                  className="flex items-center w-full gap-3 p-2.5 transition-colors border border-dashed rounded-none group border-border/80 bg-background hover:border-foreground hover:bg-muted/30"
                >
                  <div className="flex items-center justify-center w-8 h-8 border border-border/80 rounded-none bg-background group-hover:border-foreground">
                    {isCreatingWatchlist ? (
                      <Loader2 className="w-4 h-4 animate-spin text-foreground" />
                    ) : (
                      <Plus className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-[12px] font-medium text-foreground">
                      Create "{searchQuery}"
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Create new watchlist and add asset
                    </p>
                  </div>
                </button>
              )}

            {/* Existing Watchlists */}
            {filteredWatchlists.map(watchlist => {
              const isSelected = selectedWatchlistId === watchlist.id;
              const hasAsset = watchlist.assets?.some(
                a => a.asset.id === asset?.id
              );

              return (
                <button
                  type="button"
                  key={watchlist.id}
                  onClick={() =>
                    !hasAsset && setSelectedWatchlistId(watchlist.id)
                  }
                  disabled={hasAsset}
                  className={`relative flex items-center w-full gap-3 p-2.5 transition-colors border rounded-none group text-left
                    ${
                      hasAsset
                        ? 'opacity-50 cursor-not-allowed bg-background border-border/50'
                        : isSelected
                          ? 'border-foreground bg-muted/40'
                          : 'border-border/80 bg-background hover:border-foreground/50 hover:bg-muted/20'
                    }`}
                >
                  <div
                    className={`flex items-center justify-center w-8 h-8 border rounded-none transition-colors
                    ${
                      isSelected
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border/80 bg-background text-muted-foreground group-hover:text-foreground'
                    }`}
                  >
                    {isSelected ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Heart className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium truncate text-foreground">
                      {watchlist.name}
                    </p>
                    <p className="font-mono tabular-nums text-[10px] uppercase tracking-wider text-muted-foreground">
                      {hasAsset
                        ? 'Already added'
                        : `${watchlist.asset_count} asset${watchlist.asset_count !== 1 ? 's' : ''}`}
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Empty State */}
            {filteredWatchlists.length === 0 && !searchQuery && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="p-2.5 mb-2 border border-border/80 rounded-none bg-background">
                  <Heart className="w-5 h-5 text-muted-foreground" />
                </div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
                  No watchlists found
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Start typing to create one
                </p>
              </div>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );

  const dialogContent = (
    <div className="flex flex-col h-full">
      {assetPreview}
      <div className="flex-1 min-h-0">
        <h4 className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Select Watchlist
        </h4>
        {watchlistList}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[85vh] rounded-none border-t border-border/80 bg-background shadow-none">
          <DrawerHeader className="text-left border-b border-border/80 pb-3">
            <DrawerTitle className="font-mono text-xs font-bold uppercase tracking-wider">
              Add to Watchlist
            </DrawerTitle>
          </DrawerHeader>
          <div className="px-4 py-4 overflow-hidden">{dialogContent}</div>
          <DrawerFooter className="pt-2 border-t border-border/80">
            <Button
              onClick={handleAdd}
              disabled={!selectedWatchlistId || isAdding}
              className="w-full h-8 rounded-none font-mono text-[11px] uppercase tracking-wider shadow-none"
            >
              {isAdding && (
                <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
              )}
              Add Asset
            </Button>
            <Button
              variant="outline"
              onClick={handleClose}
              className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
            >
              Cancel
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-none border-border/80 bg-background shadow-none">
        <DialogHeader className="border-b border-border/80 pb-3">
          <DialogTitle className="font-mono text-xs font-bold uppercase tracking-wider">
            Add to Watchlist
          </DialogTitle>
        </DialogHeader>
        {dialogContent}
        <DialogFooter className="border-t border-border/80 pt-3">
          <Button
            variant="ghost"
            onClick={handleClose}
            className="h-8 rounded-none font-mono text-[11px] uppercase tracking-wider hover:bg-muted/40"
          >
            Cancel
          </Button>
          <Button
            onClick={handleAdd}
            disabled={!selectedWatchlistId || isAdding}
            className="h-8 rounded-none font-mono text-[11px] uppercase tracking-wider shadow-none"
          >
            {isAdding && <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />}
            Add Asset
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
