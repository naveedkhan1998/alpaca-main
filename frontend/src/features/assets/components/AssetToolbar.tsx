import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Search, RefreshCw, Grid3X3, List, Filter, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from 'src/app/hooks';
import {
  clearFilters,
  setAssetClassFilter,
  setExchangeFilter,
  setMarginableFilter,
  setShortableFilter,
  setFractionableFilter,
  setQuickFilterText,
  setTradableFilter,
  setViewMode,
} from '../assetSlice';
import { useGetAssetStatsQuery } from '@/api/assetService';

type AssetStatItem = { value: string; label: string; count: number };
type AssetStats = {
  asset_classes?: AssetStatItem[];
  exchanges?: AssetStatItem[];
  total_count?: number;
};

type Props = { onRefresh: () => void; refreshing?: boolean };

export const AssetToolbar: React.FC<Props> = ({ onRefresh, refreshing }) => {
  const dispatch = useAppDispatch();
  const {
    quickFilterText,
    assetClassFilter,
    exchangeFilter,
    tradableFilter,
    marginableFilter,
    shortableFilter,
    fractionableFilter,
    viewMode,
  } = useAppSelector(s => s.asset);
  const { data: stats } = useGetAssetStatsQuery() as {
    data: AssetStats | undefined;
  };
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (assetClassFilter) count++;
    if (exchangeFilter) count++;
    if (tradableFilter) count++;
    if (marginableFilter) count++;
    if (shortableFilter) count++;
    if (fractionableFilter) count++;
    return count;
  }, [
    assetClassFilter,
    exchangeFilter,
    tradableFilter,
    marginableFilter,
    shortableFilter,
    fractionableFilter,
  ]);

  const getAssetClassName = (value: string) => {
    return stats?.asset_classes?.find(ac => ac.value === value)?.label || value;
  };

  const getExchangeName = (value: string) => {
    return stats?.exchanges?.find(ex => ex.value === value)?.label || value;
  };

  const BooleanFilterSelect = ({
    value,
    onChange,
    label,
  }: {
    value: string;
    onChange: (val: string) => void;
    label: string;
  }) => (
    <Select
      value={value || 'all'}
      onValueChange={v => onChange(v === 'all' ? '' : v)}
    >
      <SelectTrigger className="w-32 h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
        <SelectItem value="all" className="rounded-none font-mono text-[11px]">
          All {label}
        </SelectItem>
        <SelectItem value="true" className="rounded-none font-mono text-[11px]">
          Yes
        </SelectItem>
        <SelectItem
          value="false"
          className="rounded-none font-mono text-[11px]"
        >
          No
        </SelectItem>
      </SelectContent>
    </Select>
  );

  return (
    <div className="space-y-3">
      {/* Search and Primary Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute w-3.5 h-3.5 -translate-y-1/2 left-2.5 top-1/2 text-muted-foreground" />
          <Input
            placeholder="Search symbols or names..."
            value={quickFilterText}
            onChange={e => dispatch(setQuickFilterText(e.target.value))}
            className="h-8 pl-8 pr-8 rounded-none border-border/80 bg-background font-mono text-[12px] shadow-none outline-none"
          />
          {quickFilterText && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute w-6 h-6 p-0 rounded-none -translate-y-1/2 right-1 top-1/2 text-muted-foreground hover:bg-transparent hover:text-foreground"
              onClick={() => dispatch(setQuickFilterText(''))}
            >
              <X className="w-3 h-3" />
              <span className="sr-only">Clear search</span>
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Filter Button */}
          <Sheet open={filterSheetOpen} onOpenChange={setFilterSheetOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
              >
                <Filter className="w-3.5 h-3.5" />
                <span className="ml-1.5">Filters</span>
                {activeFilterCount > 0 && (
                  <Badge
                    variant="outline"
                    className="ml-1.5 h-4 px-1 rounded-none border-foreground/40 bg-background font-mono tabular-nums text-[10px] text-foreground"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="h-[85dvh] overflow-y-auto rounded-none border-t border-border/80 bg-background shadow-none"
            >
              <SheetHeader>
                <SheetTitle className="font-mono text-xs font-bold uppercase tracking-wider">
                  Filters
                </SheetTitle>
                <SheetDescription className="text-[12px]">
                  Filter instruments
                </SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Asset Class
                  </label>
                  <Select
                    value={assetClassFilter || 'all'}
                    onValueChange={v =>
                      dispatch(setAssetClassFilter(v === 'all' ? '' : v))
                    }
                  >
                    <SelectTrigger className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
                      <SelectItem
                        value="all"
                        className="rounded-none font-mono text-[11px]"
                      >
                        All
                      </SelectItem>
                      {stats?.asset_classes?.map(ac => (
                        <SelectItem
                          key={ac.value}
                          value={ac.value}
                          className="rounded-none font-mono text-[11px]"
                        >
                          {ac.label} ({ac.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Exchange
                  </label>
                  <Select
                    value={exchangeFilter || 'all'}
                    onValueChange={v =>
                      dispatch(setExchangeFilter(v === 'all' ? '' : v))
                    }
                  >
                    <SelectTrigger className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
                      <SelectItem
                        value="all"
                        className="rounded-none font-mono text-[11px]"
                      >
                        All
                      </SelectItem>
                      {stats?.exchanges?.map(ex => (
                        <SelectItem
                          key={ex.value}
                          value={ex.value}
                          className="rounded-none font-mono text-[11px]"
                        >
                          {ex.label} ({ex.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Tradable
                    </label>
                    <Select
                      value={tradableFilter || 'all'}
                      onValueChange={v =>
                        dispatch(setTradableFilter(v === 'all' ? '' : v))
                      }
                    >
                      <SelectTrigger className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
                        <SelectItem
                          value="all"
                          className="rounded-none font-mono text-[11px]"
                        >
                          All
                        </SelectItem>
                        <SelectItem
                          value="true"
                          className="rounded-none font-mono text-[11px]"
                        >
                          Yes
                        </SelectItem>
                        <SelectItem
                          value="false"
                          className="rounded-none font-mono text-[11px]"
                        >
                          No
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Marginable
                    </label>
                    <Select
                      value={marginableFilter || 'all'}
                      onValueChange={v =>
                        dispatch(setMarginableFilter(v === 'all' ? '' : v))
                      }
                    >
                      <SelectTrigger className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
                        <SelectItem
                          value="all"
                          className="rounded-none font-mono text-[11px]"
                        >
                          All
                        </SelectItem>
                        <SelectItem
                          value="true"
                          className="rounded-none font-mono text-[11px]"
                        >
                          Yes
                        </SelectItem>
                        <SelectItem
                          value="false"
                          className="rounded-none font-mono text-[11px]"
                        >
                          No
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Shortable
                    </label>
                    <Select
                      value={shortableFilter || 'all'}
                      onValueChange={v =>
                        dispatch(setShortableFilter(v === 'all' ? '' : v))
                      }
                    >
                      <SelectTrigger className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
                        <SelectItem
                          value="all"
                          className="rounded-none font-mono text-[11px]"
                        >
                          All
                        </SelectItem>
                        <SelectItem
                          value="true"
                          className="rounded-none font-mono text-[11px]"
                        >
                          Yes
                        </SelectItem>
                        <SelectItem
                          value="false"
                          className="rounded-none font-mono text-[11px]"
                        >
                          No
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Fractionable
                    </label>
                    <Select
                      value={fractionableFilter || 'all'}
                      onValueChange={v =>
                        dispatch(setFractionableFilter(v === 'all' ? '' : v))
                      }
                    >
                      <SelectTrigger className="h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
                        <SelectItem
                          value="all"
                          className="rounded-none font-mono text-[11px]"
                        >
                          All
                        </SelectItem>
                        <SelectItem
                          value="true"
                          className="rounded-none font-mono text-[11px]"
                        >
                          Yes
                        </SelectItem>
                        <SelectItem
                          value="false"
                          className="rounded-none font-mono text-[11px]"
                        >
                          No
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full mt-4 h-8 rounded-none border-border/80 bg-background font-mono text-[11px] uppercase tracking-wider shadow-none hover:bg-muted/40"
                  onClick={() => {
                    dispatch(clearFilters());
                    setFilterSheetOpen(false);
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <TooltipProvider>
            <div className="flex items-center gap-1">
              <div
                className="flex items-center border-b border-border/80"
                role="tablist"
                aria-label="View mode"
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'table'}
                      aria-label="Table view"
                      onClick={() => dispatch(setViewMode('table'))}
                      className={`inline-flex items-center justify-center w-8 h-8 -mb-px rounded-none border-b-2 transition-colors ${
                        viewMode === 'table'
                          ? 'border-foreground text-foreground font-bold'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="rounded-none border-border/80 bg-background text-foreground shadow-none font-mono text-[10px] uppercase">
                    Table
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'grid'}
                      aria-label="Grid view"
                      onClick={() => dispatch(setViewMode('grid'))}
                      className={`inline-flex items-center justify-center w-8 h-8 -mb-px rounded-none border-b-2 transition-colors ${
                        viewMode === 'grid'
                          ? 'border-foreground text-foreground font-bold'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Grid3X3 className="w-3.5 h-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="rounded-none border-border/80 bg-background text-foreground shadow-none font-mono text-[10px] uppercase">
                    Grid
                  </TooltipContent>
                </Tooltip>
              </div>

              <Button
                variant="ghost"
                size="sm"
                aria-label="Refresh instruments"
                onClick={onRefresh}
                disabled={refreshing}
                className="w-8 h-8 p-0 ml-1 rounded-none text-muted-foreground hover:bg-muted/40 hover:text-foreground"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                />
              </Button>
            </div>
          </TooltipProvider>
        </div>
      </div>

      {/* Desktop Filters */}
      <div className="flex-wrap items-center hidden gap-2 pt-2 border-t border-border/80 lg:flex">
        <Select
          value={assetClassFilter || 'all'}
          onValueChange={v =>
            dispatch(setAssetClassFilter(v === 'all' ? '' : v))
          }
        >
          <SelectTrigger className="w-40 h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
            <SelectValue placeholder="Asset Class" />
          </SelectTrigger>
          <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
            <SelectItem
              value="all"
              className="rounded-none font-mono text-[11px]"
            >
              All Classes
            </SelectItem>
            {stats?.asset_classes?.map(ac => (
              <SelectItem
                key={ac.value}
                value={ac.value}
                className="rounded-none font-mono text-[11px]"
              >
                {ac.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={exchangeFilter || 'all'}
          onValueChange={v => dispatch(setExchangeFilter(v === 'all' ? '' : v))}
        >
          <SelectTrigger className="w-32 h-8 rounded-none border-border/80 bg-background font-mono text-[11px] shadow-none">
            <SelectValue placeholder="Exchange" />
          </SelectTrigger>
          <SelectContent className="rounded-none border-border/80 bg-background shadow-none">
            <SelectItem
              value="all"
              className="rounded-none font-mono text-[11px]"
            >
              All Exchanges
            </SelectItem>
            {stats?.exchanges?.map(ex => (
              <SelectItem
                key={ex.value}
                value={ex.value}
                className="rounded-none font-mono text-[11px]"
              >
                {ex.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <BooleanFilterSelect
          label="Tradable"
          value={tradableFilter}
          onChange={v => dispatch(setTradableFilter(v))}
        />
        <BooleanFilterSelect
          label="Marginable"
          value={marginableFilter}
          onChange={v => dispatch(setMarginableFilter(v))}
        />
        <BooleanFilterSelect
          label="Shortable"
          value={shortableFilter}
          onChange={v => dispatch(setShortableFilter(v))}
        />
        <BooleanFilterSelect
          label="Fractionable"
          value={fractionableFilter}
          onChange={v => dispatch(setFractionableFilter(v))}
        />

        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch(clearFilters())}
            className="h-8 rounded-none px-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          >
            Clear
          </Button>
        )}

        {typeof stats?.total_count === 'number' && (
          <span className="ml-auto font-mono tabular-nums text-[11px] uppercase tracking-wider text-muted-foreground">
            {stats.total_count.toLocaleString()} instruments
          </span>
        )}
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 lg:hidden">
          {assetClassFilter && (
            <Badge
              variant="outline"
              className="h-6 gap-1 rounded-none border-border/80 bg-background px-2 font-mono text-[10px] uppercase tracking-wider text-foreground"
            >
              {getAssetClassName(assetClassFilter)}
              <button
                type="button"
                aria-label="Remove asset class filter"
                onClick={() => dispatch(setAssetClassFilter(''))}
                className="ml-1 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {exchangeFilter && (
            <Badge
              variant="outline"
              className="h-6 gap-1 rounded-none border-border/80 bg-background px-2 font-mono text-[10px] uppercase tracking-wider text-foreground"
            >
              {getExchangeName(exchangeFilter)}
              <button
                type="button"
                aria-label="Remove exchange filter"
                onClick={() => dispatch(setExchangeFilter(''))}
                className="ml-1 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {tradableFilter && (
            <Badge
              variant="outline"
              className="h-6 gap-1 rounded-none border-border/80 bg-background px-2 font-mono text-[10px] uppercase tracking-wider text-foreground"
            >
              {tradableFilter === 'true' ? 'Tradable' : 'Not Tradable'}
              <button
                type="button"
                aria-label="Remove tradable filter"
                onClick={() => dispatch(setTradableFilter(''))}
                className="ml-1 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {marginableFilter && (
            <Badge
              variant="outline"
              className="h-6 gap-1 rounded-none border-border/80 bg-background px-2 font-mono text-[10px] uppercase tracking-wider text-foreground"
            >
              {marginableFilter === 'true' ? 'Marginable' : 'Not Marginable'}
              <button
                type="button"
                aria-label="Remove marginable filter"
                onClick={() => dispatch(setMarginableFilter(''))}
                className="ml-1 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {shortableFilter && (
            <Badge
              variant="outline"
              className="h-6 gap-1 rounded-none border-border/80 bg-background px-2 font-mono text-[10px] uppercase tracking-wider text-foreground"
            >
              {shortableFilter === 'true' ? 'Shortable' : 'Not Shortable'}
              <button
                type="button"
                aria-label="Remove shortable filter"
                onClick={() => dispatch(setShortableFilter(''))}
                className="ml-1 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {fractionableFilter && (
            <Badge
              variant="outline"
              className="h-6 gap-1 rounded-none border-border/80 bg-background px-2 font-mono text-[10px] uppercase tracking-wider text-foreground"
            >
              {fractionableFilter === 'true'
                ? 'Fractionable'
                : 'Not Fractionable'}
              <button
                type="button"
                aria-label="Remove fractionable filter"
                onClick={() => dispatch(setFractionableFilter(''))}
                className="ml-1 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};

export default AssetToolbar;
