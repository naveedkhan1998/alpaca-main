import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';
import {
  useCreateWatchListMutation,
  useUpdateWatchListMutation,
} from '@/api/watchlistService';
import { WatchList, CreateWatchListParams } from '@/types/common-types';
import { useRequireAuth } from '@/hooks/useRequireAuth';

interface WatchListDialogProps {
  watchlist?: WatchList;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const WatchListDialog: React.FC<WatchListDialogProps> = ({
  watchlist,
  open,
  onOpenChange,
  onSuccess,
}) => {
  const requireAuth = useRequireAuth();
  const [formData, setFormData] = useState<CreateWatchListParams>({
    name: '',
    description: '',
    is_active: true,
  });

  const [createWatchList, { isLoading: isCreating }] =
    useCreateWatchListMutation();
  const [updateWatchList, { isLoading: isUpdating }] =
    useUpdateWatchListMutation();

  const isLoading = isCreating || isUpdating;
  const isEditing = !!watchlist;

  useEffect(() => {
    if (open) {
      setFormData({
        name: watchlist?.name || '',
        description: watchlist?.description || '',
        is_active: watchlist?.is_active ?? true,
      });
    }
  }, [open, watchlist]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth(isEditing ? 'update watchlists' : 'create watchlists')) {
      return;
    }

    try {
      if (isEditing) {
        await updateWatchList({ id: watchlist.id, data: formData }).unwrap();
      } else {
        await createWatchList(formData).unwrap();
      }

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving watchlist:', error);
    }
  };

  const handleChange = (
    field: keyof CreateWatchListParams,
    value: string | boolean
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] rounded-none border-border/80 bg-background shadow-none">
        <DialogHeader className="border-b border-border/80 pb-3">
          <DialogTitle className="font-mono text-xs font-bold uppercase tracking-wider">
            {isEditing ? 'Edit Watchlist' : 'Create New Watchlist'}
          </DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            {isEditing
              ? 'Update your watchlist details below.'
              : 'Create a new watchlist to organize your favorite assets.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="name"
                className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Name *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={e => handleChange('name', e.target.value)}
                placeholder="Enter watchlist name"
                className="h-8 rounded-none border-border/80 bg-background text-[12px] shadow-none outline-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="description"
                className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={e => handleChange('description', e.target.value)}
                placeholder="Optional description"
                className="min-h-[88px] rounded-none border-border/80 bg-background text-[12px] shadow-none outline-none"
              />
            </div>
          </div>

          <DialogFooter className="border-t border-border/80 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !formData.name.trim()}
              className="h-8 rounded-none font-mono text-[11px] uppercase tracking-wider shadow-none"
            >
              {isLoading && (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              )}
              {isEditing ? 'Update' : 'Create'} Watchlist
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
