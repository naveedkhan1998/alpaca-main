import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  TrendingUp,
} from 'lucide-react';
import { useGetAssetsQuery } from '@/api/assetService';
import { Asset, GetAssetsParams } from '@/types/common-types';
import { useDebounce } from '@/hooks/useDebounce';
import { useIsMobile } from '@/hooks/useMobile';

import {
  setCurrentPage,
  setPageSize,
  setSort,
  setQuickFilterText,
  setAssetClassFilter,
} from '../assetSlice';
import { SortableHeader } from './SortableHeader';
import { AddToWatchlistDialog } from './AddToWatchlistDialog';
import { AssetToolbar } from './AssetToolbar';
import { AssetCard } from './AssetCard';
import { useAppDispatch, useAppSelector } from 'src/app/hooks';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export const AssetTable: React.FC<{ refetchTrigger?: number }> = ({
  refetchTrigger,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const {
    currentPage,
    pageSize,
    sortField,
    sortDirection,
    assetClassFilter,
    exchangeFilter,
    tradableFilter,
    marginableFilter,
    shortableFilter,
    fractionableFilter,
    quickFilterText,
    viewMode,
    density,
  } = useAppSelector(state => state.asset);

  const [addToWatchlistAsset, setAddToWatchlistAsset] = useState<Asset | null>(
    null
  );
  const debouncedQuickFilter = useDebounce(quickFilterText, 300);
  const requireAuth = useRequireAuth();

  const queryParams: GetAssetsParams = useMemo(() => {
    const params: GetAssetsParams = {
      limit: pageSize,
      offset: currentPage * pageSize,
      ordering: sortDirection === 'desc' ? `-${sortField}` : sortField,
    };
    if (debouncedQuickFilter) params.q = debouncedQuickFilter;
    if (assetClassFilter) params.asset_class = assetClassFilter;
    if (exchangeFilter) params.exchange = exchangeFilter;
    if (tradableFilter) params.tradable = tradableFilter === 'true';
    if (marginableFilter) params.marginable = marginableFilter === 'true';
    if (shortableFilter) params.shortable = shortableFilter === 'true';
    if (fractionableFilter) params.fractionable = fractionableFilter === 'true';
    return params;
  }, [
    currentPage,
    pageSize,
    sortField,
    sortDirection,
    debouncedQuickFilter,
    assetClassFilter,
    exchangeFilter,
    tradableFilter,
    marginableFilter,
    shortableFilter,
    fractionableFilter,
  ]);

  const { data, isLoading, error, refetch } = useGetAssetsQuery(queryParams);
  const errorStatus =
    error && typeof error === 'object' && 'status' in error
      ? (error as { status?: number }).status
      : undefined;
  const errorMessage =
    errorStatus === 429
      ? 'Rate limit reached. Please wait a moment or log in for higher limits.'
      : 'Failed to load assets. Please try again.';

  // Trigger refetch when refetchTrigger changes (e.g., after sync completion)
  useEffect(() => {
    if (refetchTrigger && refetchTrigger > 0) {
      refetch();
    }
  }, [refetchTrigger, refetch]);

  const assets = data?.results || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / Math.max(1, pageSize));

  const handleSort = useCallback(
    (field: string) => {
      const newSortDirection =
        sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
      dispatch(setSort({ sortField: field, sortDirection: newSortDirection }));
      dispatch(setCurrentPage(0));
    },
    [sortField, sortDirection, dispatch]
  );

  const handlePageChange = (newPage: number) =>
    dispatch(setCurrentPage(newPage));
  const handlePageSizeChange = (newSize: string) => {
    dispatch(setPageSize(parseInt(newSize)));
    dispatch(setCurrentPage(0));
  };

  const handleAddToWatchlist = (asset: Asset, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!requireAuth('add assets to watchlists')) return;
    setAddToWatchlistAsset(asset);
  };

  // Density helpers for compact rows - force compact on mobile
  const effectiveDensity = isMobile ? 'compact' : density;
  const isCompact = effectiveDensity === 'compact';
  const headerCellClass = isCompact ? 'px-2.5 py-2' : 'px-3 py-2';
  const bodyCellClass = isCompact ? 'px-2.5 py-2' : 'px-3 py-2.5';

  return (
    <div className="space-y-4">
      <AssetToolbar onRefresh={() => refetch()} refreshing={isLoading} />

      {error && (
        <Alert className="rounded-none border border-rose-600/40 dark:border-rose-400/40 bg-background text-rose-600 dark:text-rose-400 shadow-none">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <AlertDescription className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
            {errorMessage}
          </AlertDescription>
        </Alert>
      )}

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-px border border-border/80 bg-border/80 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: pageSize }).map((_, i) => (
              <div key={i} className="bg-background p-3.5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Skeleton className="w-16 h-4 rounded-none" />
                    <Skeleton className="w-6 h-6 rounded-none" />
                  </div>
                  <Skeleton className="w-32 h-3.5 rounded-none" />
                  <div className="flex gap-1.5">
                    <Skeleton className="w-16 h-5 rounded-none" />
                    <Skeleton className="w-16 h-5 rounded-none" />
                  </div>
                </div>
              </div>
            ))
          ) : assets.length > 0 ? (
            assets.map(asset => (
              <AssetCard
                key={asset.id}
                asset={asset}
                onSelect={a => navigate(`/instruments/${a.id}`)}
                onWatchlist={handleAddToWatchlist}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center bg-background col-span-full">
              <div className="flex items-center justify-center w-12 h-12 mb-3 border border-border/80 rounded-none bg-background">
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
                No assets found
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Try adjusting your search or filters
              </p>
            </div>
          )}
        </div>
      ) : (
        <div
          role="region"
          tabIndex={0}
          aria-label="Instruments table"
          className="border border-border/80 rounded-none bg-background overflow-x-auto"
        >
          <Table className="min-w-[800px]">
            <TableHeader>
              <TableRow className="bg-background border-b border-border/80 hover:bg-transparent">
                <SortableHeader
                  className={`${headerCellClass} w-[100px]`}
                  field="symbol"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Symbol
                </SortableHeader>
                <SortableHeader
                  className={`${headerCellClass} w-[250px]`}
                  field="name"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Name
                </SortableHeader>
                <SortableHeader
                  className={`${headerCellClass} w-[120px]`}
                  field="asset_class"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Class
                </SortableHeader>
                <SortableHeader
                  className={`${headerCellClass} w-[100px]`}
                  field="exchange"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Exchange
                </SortableHeader>
                <TableHead
                  className={`${headerCellClass} h-auto font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-[140px]`}
                >
                  Attrs
                </TableHead>
                <SortableHeader
                  className={`${headerCellClass} w-[120px]`}
                  field="tradable"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                >
                  Status
                </SortableHeader>
                <TableHead
                  className={`${headerCellClass} h-auto font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-[80px]`}
                >
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: pageSize }).map((_, i) => (
                  <TableRow
                    key={i}
                    className={`border-b border-border/60 ${isCompact ? 'h-10' : 'h-11'}`}
                  >
                    <TableCell className={bodyCellClass}>
                      <Skeleton className="w-16 h-4 rounded-none" />
                    </TableCell>
                    <TableCell className={bodyCellClass}>
                      <Skeleton className="w-36 h-4 rounded-none" />
                    </TableCell>
                    <TableCell className={bodyCellClass}>
                      <Skeleton className="w-20 h-5 rounded-none" />
                    </TableCell>
                    <TableCell className={bodyCellClass}>
                      <Skeleton className="w-14 h-4 rounded-none" />
                    </TableCell>
                    <TableCell className={bodyCellClass}>
                      <div className="flex gap-1">
                        <Skeleton className="w-5 h-5 rounded-none" />
                        <Skeleton className="w-5 h-5 rounded-none" />
                      </div>
                    </TableCell>
                    <TableCell className={bodyCellClass}>
                      <Skeleton className="w-14 h-5 rounded-none" />
                    </TableCell>
                    <TableCell className={bodyCellClass}>
                      <Skeleton className="w-14 h-6 rounded-none" />
                    </TableCell>
                  </TableRow>
                ))
              ) : assets.length > 0 ? (
                assets.map(asset => (
                  <TableRow
                    key={asset.id}
                    className="border-b border-border/60 cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => navigate(`/instruments/${asset.id}`)}
                  >
                    <TableCell
                      className={`${bodyCellClass} text-[11px] font-bold font-mono tabular-nums text-foreground`}
                    >
                      {asset.symbol}
                    </TableCell>
                    <TableCell
                      className={`${bodyCellClass} text-[11px] max-w-[250px]`}
                    >
                      <div
                        className="truncate font-medium text-foreground/90"
                        title={asset.name}
                      >
                        {asset.name}
                      </div>
                    </TableCell>
                    <TableCell className={`${bodyCellClass} text-[11px]`}>
                      <span className="inline-flex items-center border border-border/80 rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider whitespace-nowrap text-muted-foreground">
                        {asset.asset_class.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell
                      className={`${bodyCellClass} font-mono text-[11px] text-muted-foreground uppercase`}
                    >
                      {asset.exchange}
                    </TableCell>
                    <TableCell className={`${bodyCellClass} text-[11px]`}>
                      <div className="flex gap-1 flex-wrap">
                        {asset.marginable && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center justify-center w-5 h-5 rounded-none border border-amber-600/40 dark:border-amber-400/40 bg-background font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400 cursor-help">
                                  M
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="rounded-none border-border/80 bg-background text-foreground shadow-none font-mono text-[10px] uppercase">
                                Marginable
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        {asset.shortable && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center justify-center w-5 h-5 rounded-none border border-cyan-600/40 dark:border-cyan-400/40 bg-background font-mono text-[10px] font-bold text-cyan-600 dark:text-cyan-400 cursor-help">
                                  S
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="rounded-none border-border/80 bg-background text-foreground shadow-none font-mono text-[10px] uppercase">
                                Shortable
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        {asset.fractionable && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center justify-center w-5 h-5 rounded-none border border-emerald-600/40 dark:border-emerald-400/40 bg-background font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 cursor-help">
                                  F
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="rounded-none border-border/80 bg-background text-foreground shadow-none font-mono text-[10px] uppercase">
                                Fractionable
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className={`${bodyCellClass} text-[11px]`}>
                      <span
                        className={`inline-flex items-center border rounded-none bg-background px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap ${
                          asset.tradable
                            ? 'border-emerald-600/40 text-emerald-600 dark:border-emerald-400/40 dark:text-emerald-400'
                            : 'border-rose-600/40 text-rose-600 dark:border-rose-400/40 dark:text-rose-400'
                        }`}
                      >
                        {asset.tradable ? 'Active' : 'Halted'}
                      </span>
                    </TableCell>
                    <TableCell className={`${bodyCellClass} text-[11px]`}>
                      <div className="flex items-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Add ${asset.symbol} to watchlist`}
                          onClick={e => handleAddToWatchlist(asset, e)}
                          className="w-7 h-7 rounded-none text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                        >
                          <Heart className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`View ${asset.symbol} details`}
                          onClick={e => {
                            e.stopPropagation();
                            navigate(`/instruments/${asset.id}`);
                          }}
                          className="w-7 h-7 rounded-none text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={7}>
                    <div className="flex flex-col items-center justify-center py-14 text-center">
                      <div className="flex items-center justify-center w-12 h-12 mb-3 border border-border/80 rounded-none bg-background">
                        <TrendingUp className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                        No assets found
                      </p>
                      <p className="mt-1.5 text-[11px] text-muted-foreground max-w-xs mx-auto">
                        We couldn't find any assets matching your filters. Try
                        adjusting your search criteria.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-5 h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
                        onClick={() => {
                          dispatch(setQuickFilterText(''));
                          dispatch(setAssetClassFilter(''));
                          // clear other filters if needed via dispatch(clearFilters())
                        }}
                      >
                        Clear Filters
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {!isLoading && totalCount > 0 && (
        <div className="flex flex-col gap-3 pt-3 border-t border-border/80 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono tabular-nums text-[11px] text-muted-foreground">
            Showing {currentPage * pageSize + 1}-
            {Math.min((currentPage + 1) * pageSize, totalCount)} of{' '}
            {totalCount.toLocaleString()}
          </p>
          <div className="flex items-center gap-2">
            <Select
              value={pageSize.toString()}
              onValueChange={handlePageSizeChange}
            >
              <SelectTrigger className="w-16 h-7 rounded-none border-border/80 bg-background font-mono tabular-nums text-[11px] shadow-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
                <SelectItem
                  value="10"
                  className="rounded-none font-mono tabular-nums text-[11px]"
                >
                  10
                </SelectItem>
                <SelectItem
                  value="25"
                  className="rounded-none font-mono tabular-nums text-[11px]"
                >
                  25
                </SelectItem>
                <SelectItem
                  value="50"
                  className="rounded-none font-mono tabular-nums text-[11px]"
                >
                  50
                </SelectItem>
                <SelectItem
                  value="100"
                  className="rounded-none font-mono tabular-nums text-[11px]"
                >
                  100
                </SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                aria-label="Previous page"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="h-7 px-2 rounded-none border-border/80 bg-background shadow-none hover:bg-muted/40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              <span className="px-2 font-mono tabular-nums text-[11px] text-foreground">
                {currentPage + 1} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                aria-label="Next page"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="h-7 px-2 rounded-none border-border/80 bg-background shadow-none hover:bg-muted/40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      <AddToWatchlistDialog
        asset={addToWatchlistAsset}
        open={!!addToWatchlistAsset}
        onOpenChange={open => !open && setAddToWatchlistAsset(null)}
      />
    </div>
  );
};
