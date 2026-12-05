import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  PageLayout,
  PageHeader,
  PageSubHeader,
  PageContent,
  PageActions,
} from '@/components/PageLayout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Heart, AlertTriangle } from 'lucide-react';
import { AssetDetails } from './components/AssetDetails';
import { useGetAssetByIdQuery } from '@/api/assetService';
import { AddToWatchlistDialog } from './components/AddToWatchlistDialog';

export const AssetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showWatchlistDialog, setShowWatchlistDialog] = useState(false);

  // Parse ID safely
  const assetId = id ? parseInt(id) : undefined;

  const {
    data: asset,
    isLoading,
    error,
  } = useGetAssetByIdQuery(assetId ?? 0, {
    skip: !assetId,
  });

  const handleBack = () => {
    navigate('/instruments');
  };

  // --- Render Logic ---

  if (!assetId) {
    return (
      <PageLayout
        title="Not Found"
        header={<PageHeader>Not Found</PageHeader>}
        subheader={<PageSubHeader>Invalid instrument ID</PageSubHeader>}
      >
        <PageContent>
          <div className="border border-border/80 rounded-none bg-background py-10 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={handleBack}
              className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              Back
            </Button>
          </div>
        </PageContent>
      </PageLayout>
    );
  }

  let title = 'Instrument';
  let headerContent: React.ReactNode = (
    <div className="space-y-2">
      <Skeleton className="w-32 h-8 rounded-none" />
      <Skeleton className="w-48 h-4 rounded-none" />
    </div>
  );
  let subheaderContent: React.ReactNode = null;
  let actionsContent: React.ReactNode = (
    <PageActions>
      <Button
        variant="outline"
        size="sm"
        disabled
        className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none"
      >
        <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
        Back
      </Button>
    </PageActions>
  );
  let mainContent: React.ReactNode = (
    <div className="grid grid-cols-1 gap-px border border-border/80 bg-border/80 md:grid-cols-2 lg:grid-cols-3">
      <div className="bg-background p-4">
        <Skeleton className="h-44 w-full rounded-none" />
      </div>
      <div className="bg-background p-4">
        <Skeleton className="h-44 w-full rounded-none" />
      </div>
      <div className="bg-background p-4">
        <Skeleton className="h-44 w-full rounded-none" />
      </div>
    </div>
  );

  if (error || (!isLoading && !asset)) {
    title = 'Error';
    headerContent = <PageHeader>Error</PageHeader>;
    subheaderContent = (
      <PageSubHeader>Failed to load instrument details</PageSubHeader>
    );
    actionsContent = (
      <PageActions>
        <Button
          variant="outline"
          size="sm"
          onClick={handleBack}
          className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Back
        </Button>
      </PageActions>
    );
    mainContent = (
      <div className="flex items-center gap-2.5 p-4 border rounded-none border-rose-600/40 dark:border-rose-400/40 bg-background font-mono text-[12px] text-rose-600 dark:text-rose-400">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          Could not retrieve asset information. Please try again later.
        </span>
      </div>
    );
  } else if (asset) {
    title = asset.symbol;
    headerContent = (
      <PageHeader>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold tracking-tight">
            {asset.symbol}
          </span>
          <span className="inline-flex items-center border border-border/80 rounded-none bg-background px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {asset.asset_class.replace('_', ' ')}
          </span>
          <span
            className={`inline-flex items-center border rounded-none bg-background px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
              asset.status === 'active'
                ? 'border-emerald-600/40 text-emerald-600 dark:border-emerald-400/40 dark:text-emerald-400'
                : 'border-rose-600/40 text-rose-600 dark:border-rose-400/40 dark:text-rose-400'
            }`}
          >
            {asset.status}
          </span>
        </div>
      </PageHeader>
    );
    subheaderContent = (
      <PageSubHeader className="text-[13px]">{asset.name}</PageSubHeader>
    );
    actionsContent = (
      <PageActions>
        <Button
          variant="outline"
          size="sm"
          onClick={handleBack}
          className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Back
        </Button>
        <Button
          size="sm"
          onClick={() => setShowWatchlistDialog(true)}
          className="h-8 rounded-none font-mono text-[11px] uppercase tracking-wider shadow-none gap-1.5"
        >
          <Heart className="w-3.5 h-3.5" />
          Add to Watchlist
        </Button>
      </PageActions>
    );
    mainContent = (
      <>
        <AssetDetails asset={asset} />
        <AddToWatchlistDialog
          asset={asset}
          open={showWatchlistDialog}
          onOpenChange={setShowWatchlistDialog}
        />
      </>
    );
  }

  return (
    <PageLayout
      title={title}
      header={headerContent}
      subheader={subheaderContent}
      actions={actionsContent}
    >
      <PageContent>{mainContent}</PageContent>
    </PageLayout>
  );
};

export default AssetDetailPage;
