import { motion } from 'framer-motion';
import { Loader2, RefreshCcw } from 'lucide-react';

import {
  PageLayout,
  PageHeader,
  PageSubHeader,
  PageContent,
  PageActions,
} from '@/components/PageLayout';

import { useAppSelector } from 'src/app/hooks';
import { getIsAlpacaAccountLoading } from '../auth/authSlice';

import AlpacaStatusCard from '../../shared/components/AlpacaStatusCard';
import { useSyncAssetsMutation } from '@/api/alpacaService';
import { Button } from '@/components/ui/button';

const AccountsPage = () => {
  const isAlpacaAccountLoading = useAppSelector(getIsAlpacaAccountLoading);
  const [syncAssets, { isLoading: isSyncing }] = useSyncAssetsMutation();

  const handleSync = async () => {
    await syncAssets();
  };

  if (isAlpacaAccountLoading) {
    return (
      <div className="flex items-center justify-center h-[100dvh] bg-background font-mono">
        <div className="space-y-3 text-center p-8 border border-border/80 bg-background rounded-none">
          <Loader2 className="w-5 h-5 mx-auto animate-spin text-foreground" />
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Loading account...
          </p>
        </div>
      </div>
    );
  }

  return (
    <PageLayout
      header={<PageHeader>Account Dashboard</PageHeader>}
      subheader={
        <PageSubHeader>
          Monitor connection status and sync assets.
        </PageSubHeader>
      }
      actions={
        <PageActions>
          <Button
            onClick={handleSync}
            disabled={isSyncing}
            className="w-full sm:w-auto h-7 rounded-none font-mono font-bold uppercase tracking-wider text-[10.5px] bg-foreground text-background hover:bg-foreground/90 px-3 shadow-none cursor-pointer"
            size="sm"
          >
            <RefreshCcw
              className={`w-3 h-3 mr-1.5 ${isSyncing ? 'animate-spin' : ''}`}
            />
            {isSyncing ? 'Syncing...' : 'Sync'}
          </Button>
        </PageActions>
      }
    >
      <PageContent>
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.05, duration: 0.2 }}
          className="space-y-4"
        >
          <AlpacaStatusCard />
        </motion.div>
      </PageContent>
    </PageLayout>
  );
};

export default AccountsPage;
