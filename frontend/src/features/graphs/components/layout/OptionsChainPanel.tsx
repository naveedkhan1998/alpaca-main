import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Crosshair, Info, Loader2, RefreshCw, X } from 'lucide-react';
import {
  useGetAssetOptionExpirationsQuery,
  useGetAssetOptionsChainQuery,
} from '@/api/assetService';
import type { OptionContract } from '@/types/common-types';
import OptionContractDialog from './OptionContractDialog';
import OptionMiniChart from './OptionMiniChart';
import {
  SPREAD_LEGEND,
  fmt,
  fmtDollar,
  fmtVol,
  getSpreadInfo,
} from '../../lib/optionFormat';

type ChainViewMode = 'dense' | 'price' | 'greeks' | 'volume';
type OptionTypeFilter = 'all' | 'call' | 'put';
type StrikeRange = 'all' | 'atm5' | 'atm10' | 'itm' | 'otm';

interface OptionsChainPanelProps {
  assetId: number;
  symbol: string;
  currentPrice?: number;
  isDarkMode: boolean;
  isMobile?: boolean;
  onClose?: () => void;
}

interface ChainCell {
  key: string;
  node: React.ReactNode;
  bg?: string;
  title?: string;
}

const VIEW_MODES: { id: ChainViewMode; label: string }[] = [
  { id: 'dense', label: 'Dense' },
  { id: 'price', label: 'Price' },
  { id: 'greeks', label: 'Greeks' },
  { id: 'volume', label: 'Vol' },
];

const STRIKE_RANGES: { id: StrikeRange; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'atm5', label: '±5' },
  { id: 'atm10', label: '±10' },
  { id: 'itm', label: 'ITM' },
  { id: 'otm', label: 'OTM' },
];

const CALL_HEADERS: Record<ChainViewMode, string[]> = {
  price: ['Spd', 'Bid', 'Ask', 'Last'],
  dense: ['Vol', 'Bid', 'Ask', 'Last'],
  greeks: ['Spd', 'IV %', 'Theta', 'Delta'],
  volume: ['OI', 'Vol/OI', 'Vol', 'Last'],
};

const ivPct = (contract: OptionContract) =>
  contract.implied_volatility != null
    ? `${(contract.implied_volatility * 100).toFixed(0)}%`
    : '—';

const volOi = (contract: OptionContract) => {
  const volume = contract.volume ?? 0;
  const openInterest = contract.open_interest ?? 0;
  return openInterest > 0 ? `${(volume / openInterest).toFixed(1)}x` : '—';
};

const SpreadBadge: React.FC<{ contract?: OptionContract }> = ({ contract }) => {
  const info = getSpreadInfo(contract?.bid, contract?.ask);
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[9px] font-bold tabular-nums ${info.color}`}
    >
      <span
        className={`inline-block w-1.5 h-1.5 ${info.color.replace('text-', 'bg-')}`}
      />
      {info.pct != null ? `${info.pct.toFixed(0)}%` : '—'}
    </span>
  );
};

const SpotPriceBannerRow: React.FC<{ spotPrice: number }> = ({ spotPrice }) => (
  <tr>
    <td colSpan={9} className="p-0">
      <div className="flex items-center justify-between px-3 py-1 bg-amber-500/5 border-y border-amber-500/40 font-mono text-[10px]">
        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-[9px] uppercase tracking-wider">
          CALLS ITM ↑
        </span>
        <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider tabular-nums">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span>SPOT ${spotPrice.toFixed(2)}</span>
        </div>
        <span className="font-bold text-chart-4 dark:text-chart-4 text-[9px] uppercase tracking-wider">
          PUTS ITM ↓
        </span>
      </div>
    </td>
  </tr>
);

const buildCells = (
  contract: OptionContract | undefined,
  mode: ChainViewMode,
  isCall: boolean
): ChainCell[] => {
  const spreadInfo = getSpreadInfo(contract?.bid, contract?.ask);
  const toneClass = isCall
    ? 'text-emerald-500 dark:text-emerald-400'
    : 'text-chart-4 dark:text-chart-4';

  const muted = (value: string) => (
    <span className="text-muted-foreground/80">{value}</span>
  );
  const strong = (value: string) => (
    <span className={`font-bold ${toneClass}`}>{value}</span>
  );

  const spreadCell: ChainCell = {
    key: 'spd',
    node: <SpreadBadge contract={contract} />,
    bg: spreadInfo.bg,
    title:
      spreadInfo.pct != null
        ? `$${spreadInfo.label} spread (${spreadInfo.pct.toFixed(1)}%)`
        : undefined,
  };

  let cells: ChainCell[];
  switch (mode) {
    case 'price':
      cells = [
        spreadCell,
        { key: 'bid', node: muted(fmt(contract?.bid)) },
        { key: 'ask', node: muted(fmt(contract?.ask)) },
        { key: 'last', node: strong(fmtDollar(contract?.last_price)) },
      ];
      break;
    case 'greeks':
      cells = [
        spreadCell,
        { key: 'iv', node: muted(contract ? ivPct(contract) : '—') },
        { key: 'theta', node: muted(fmt(contract?.theta)) },
        { key: 'delta', node: strong(fmt(contract?.delta)) },
      ];
      break;
    case 'volume':
      cells = [
        { key: 'oi', node: muted(fmtVol(contract?.open_interest)) },
        { key: 'voloi', node: muted(contract ? volOi(contract) : '—') },
        { key: 'vol', node: muted(fmtVol(contract?.volume)) },
        { key: 'last', node: strong(fmtDollar(contract?.last_price)) },
      ];
      break;
    default:
      cells = [
        { key: 'vol', node: muted(fmtVol(contract?.volume)) },
        { key: 'bid', node: muted(fmt(contract?.bid)) },
        { key: 'ask', node: muted(fmt(contract?.ask)) },
        { key: 'last', node: strong(fmtDollar(contract?.last_price)) },
      ];
  }

  return isCall ? cells : [...cells].reverse();
};

const OptionsChainPanel: React.FC<OptionsChainPanelProps> = ({
  assetId,
  symbol,
  currentPrice,
  isDarkMode,
  isMobile = false,
  onClose,
}) => {
  const [selectedExpiry, setSelectedExpiry] = useState<string>('');
  const [optionTypeFilter, setOptionTypeFilter] =
    useState<OptionTypeFilter>('all');
  const [chainViewMode, setChainViewMode] = useState<ChainViewMode>('dense');
  const [strikeRange, setStrikeRange] = useState<StrikeRange>('all');
  const [expandedStrike, setExpandedStrike] = useState<number | null>(null);
  const [hoveredContract, setHoveredContract] = useState<string | null>(null);
  const [spreadInfoOpen, setSpreadInfoOpen] = useState(false);
  const [selectedContract, setSelectedContract] =
    useState<OptionContract | null>(null);
  const [contractDialogOpen, setContractDialogOpen] = useState(false);

  const atmRowRef = useRef<HTMLTableRowElement>(null);

  const { data: expirationsData, isFetching: isExpirationsFetching } =
    useGetAssetOptionExpirationsQuery(assetId, { skip: !assetId });

  const availableExpiries = useMemo(
    () => expirationsData?.expirations ?? [],
    [expirationsData]
  );

  useEffect(() => {
    if (
      availableExpiries.length > 0 &&
      !availableExpiries.includes(selectedExpiry)
    ) {
      setSelectedExpiry(availableExpiries[0]);
    }
  }, [availableExpiries, selectedExpiry]);

  const {
    data: chainData,
    isFetching: isChainFetching,
    refetch: refetchChain,
  } = useGetAssetOptionsChainQuery(
    { id: assetId, expiration: selectedExpiry },
    { skip: !assetId || !selectedExpiry }
  );

  const filteredContracts = useMemo(() => {
    const contracts = chainData?.contracts ?? [];
    if (optionTypeFilter === 'all') return contracts;
    return contracts.filter(c => c.option_type === optionTypeFilter);
  }, [chainData, optionTypeFilter]);

  const chainByStrike = useMemo(() => {
    const map = new Map<
      number,
      { call?: OptionContract; put?: OptionContract }
    >();
    for (const contract of filteredContracts) {
      const entry = map.get(contract.strike) ?? {};
      if (contract.option_type === 'call') entry.call = contract;
      else entry.put = contract;
      map.set(contract.strike, entry);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredContracts]);

  const atmStrike = useMemo(() => {
    if (currentPrice == null || chainByStrike.length === 0) return null;
    return chainByStrike.reduce(
      (closest, [strike]) =>
        Math.abs(strike - currentPrice) < Math.abs(closest - currentPrice)
          ? strike
          : closest,
      chainByStrike[0][0]
    );
  }, [currentPrice, chainByStrike]);

  const displayedChain = useMemo(() => {
    if (!chainByStrike.length) return [];
    if (strikeRange === 'all') return chainByStrike;

    if (strikeRange === 'itm' || strikeRange === 'otm') {
      if (currentPrice == null) return chainByStrike;
      return chainByStrike.filter(([strike]) =>
        strikeRange === 'itm' ? strike <= currentPrice : strike > currentPrice
      );
    }

    if (atmStrike == null) return chainByStrike;
    const count = strikeRange === 'atm5' ? 5 : 10;
    const atmIndex = chainByStrike.findIndex(([s]) => s === atmStrike);
    if (atmIndex === -1) return chainByStrike;
    return chainByStrike.slice(
      Math.max(0, atmIndex - count),
      Math.min(chainByStrike.length, atmIndex + count + 1)
    );
  }, [chainByStrike, strikeRange, atmStrike, currentPrice]);

  const scrollToAtm = React.useCallback(() => {
    atmRowRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(scrollToAtm);
    return () => cancelAnimationFrame(frame);
  }, [atmStrike, displayedChain, chainViewMode, scrollToAtm]);

  const openContract = (contract?: OptionContract) => {
    if (!contract) return;
    setSelectedContract(contract);
    setContractDialogOpen(true);
  };

  const isLoading = isChainFetching && !chainData;
  const callHeaders = CALL_HEADERS[chainViewMode];
  const putHeaders = [...callHeaders].reverse();

  return (
    <div className="flex flex-col h-full min-h-0 bg-background">
      {/* Row 1: Compact 32px Quant Header */}
      <div className="flex items-center justify-between gap-2 h-8 px-2.5 border-b border-border/80 bg-background font-mono text-[10.5px]">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-foreground truncate shrink-0">
            {symbol}
          </h3>
          {currentPrice != null && (
            <span className="text-[10.5px] font-mono font-semibold tabular-nums text-muted-foreground shrink-0">
              ${currentPrice.toFixed(2)}
            </span>
          )}
          <span
            className="text-border select-none text-xs shrink-0"
            aria-hidden="true"
          >
            /
          </span>
          <Select
            value={selectedExpiry}
            onValueChange={setSelectedExpiry}
            disabled={availableExpiries.length === 0}
          >
            <SelectTrigger className="h-6 px-1 text-[10.5px] font-mono font-bold border-0 rounded-none bg-transparent shadow-none focus:ring-0 w-auto gap-1 text-foreground shrink-0">
              <SelectValue
                placeholder={isExpirationsFetching ? 'Loading…' : 'Expiry'}
              />
            </SelectTrigger>
            <SelectContent className="rounded-none border-border bg-background shadow-none">
              {availableExpiries.map(expiry => (
                <SelectItem
                  key={expiry}
                  value={expiry}
                  className="rounded-none text-[10.5px] font-mono"
                >
                  {expiry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!isMobile && (
            <span className="hidden xl:inline text-[9.5px] uppercase tracking-wider text-muted-foreground shrink-0">
              Info only
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            className="inline-flex h-6 w-6 items-center justify-center rounded-none text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Recenter on ATM"
            aria-label="Recenter on ATM"
            onClick={scrollToAtm}
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            className="inline-flex h-6 w-6 items-center justify-center rounded-none text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Spread legend"
            aria-label="Spread legend"
            onClick={() => setSpreadInfoOpen(true)}
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            className="inline-flex h-6 w-6 items-center justify-center rounded-none text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Refresh chain"
            aria-label="Refresh options chain"
            onClick={() => refetchChain()}
          >
            <RefreshCw
              className={`w-3 h-3 ${isChainFetching ? 'animate-spin' : ''}`}
            />
          </button>
          {onClose && (
            <button
              type="button"
              className="inline-flex h-6 w-6 items-center justify-center rounded-none text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Close options"
              aria-label="Close options chain"
              onClick={onClose}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Row 2: 28px Borderless Ghost Controls */}
      <div className="flex items-center justify-between gap-2 h-7 px-2.5 border-b border-border/80 bg-background font-mono text-[10px] overflow-x-auto scrollbar-hidden">
        {/* View Mode Ghost Tabs */}
        <div
          className="flex items-center h-full gap-2.5 shrink-0"
          role="group"
          aria-label="Chain view mode"
        >
          {VIEW_MODES.map(mode => {
            const active = chainViewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => setChainViewMode(mode.id)}
                className={`h-full rounded-none uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-foreground text-foreground font-bold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center h-full gap-2.5 shrink-0">
          {/* Option Type Filter */}
          <div
            className="flex items-center h-full gap-1.5 border-l border-border/70 pl-2.5"
            role="group"
            aria-label="Option type filter"
          >
            {(['all', 'call', 'put'] as const).map(type => (
              <button
                key={type}
                type="button"
                aria-pressed={optionTypeFilter === type}
                onClick={() => setOptionTypeFilter(type)}
                className={`rounded-none uppercase transition-colors cursor-pointer ${
                  optionTypeFilter === type
                    ? 'text-foreground font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Strike Range Filter */}
          <div
            className="flex items-center h-full gap-1.5 border-l border-border/70 pl-2.5"
            role="group"
            aria-label="Strike range"
          >
            {STRIKE_RANGES.map(range => (
              <button
                key={range.id}
                type="button"
                aria-pressed={strikeRange === range.id}
                onClick={() => setStrikeRange(range.id)}
                className={`rounded-none uppercase transition-colors cursor-pointer ${
                  strikeRange === range.id
                    ? 'text-foreground font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Keyboard-Scrollable Chain Table */}
      <div
        role="region"
        aria-label="Options chain"
        tabIndex={0}
        className="flex-1 min-h-0 overflow-auto overscroll-contain focus:outline-none"
      >
        {isLoading ? (
          <div className="px-3 py-3 space-y-1.5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-1.5 animate-pulse"
              >
                <div className="flex-1 h-5 rounded-none bg-muted/40" />
                <div className="w-16 h-5 rounded-none bg-muted/60" />
                <div className="flex-1 h-5 rounded-none bg-muted/40" />
              </div>
            ))}
          </div>
        ) : displayedChain.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            {isChainFetching && (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            )}
            {availableExpiries.length === 0
              ? 'No option contracts available'
              : 'No contracts matching current filters'}
          </div>
        ) : (
          <table
            className={`w-full tabular-nums border-collapse ${
              isMobile ? 'min-w-[560px] text-[10px]' : 'text-[11px]'
            }`}
          >
            <thead className="sticky top-0 z-10 bg-background border-b border-border/80">
              <tr className="border-b border-border/50 bg-background">
                <th
                  colSpan={4}
                  className="py-1 text-center text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 tracking-wider border-r border-border/50"
                >
                  CALLS{' '}
                  <span className="text-[8.5px] font-normal opacity-80">
                    (ITM ↑)
                  </span>
                </th>
                <th className="bg-background" />
                <th
                  colSpan={4}
                  className="py-1 text-center text-[10px] font-mono font-bold text-chart-4 dark:text-chart-4 tracking-wider border-l border-border/50"
                >
                  PUTS{' '}
                  <span className="text-[8.5px] font-normal opacity-80">
                    (ITM ↓)
                  </span>
                </th>
              </tr>
              <tr className="text-[9.5px] uppercase tracking-wider text-muted-foreground font-mono bg-background">
                {callHeaders.map((header, index) => (
                  <th
                    key={`call-${header}-${index}`}
                    className="py-1.5 px-1.5 text-right font-semibold text-emerald-600/90 dark:text-emerald-400/90"
                  >
                    {header}
                  </th>
                ))}
                <th className="py-1.5 px-2 text-center font-bold text-foreground bg-muted/20 w-24 border-x border-border/50">
                  Strike
                </th>
                {putHeaders.map((header, index) => (
                  <th
                    key={`put-${header}-${index}`}
                    className="py-1.5 px-1.5 text-left font-semibold text-chart-4 dark:text-chart-4"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayedChain.map(([strike, { call, put }], index) => {
                const nextStrike = displayedChain[index + 1]?.[0];
                const isAtm = atmStrike === strike;
                const isExpanded = expandedStrike === strike;
                const isItmCall = currentPrice != null && strike < currentPrice;
                const isItmPut = currentPrice != null && strike > currentPrice;

                const callBg =
                  hoveredContract === call?.symbol
                    ? 'bg-emerald-500/15 dark:bg-emerald-500/20'
                    : isItmCall
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/12'
                      : 'hover:bg-muted/40';
                const putBg =
                  hoveredContract === put?.symbol
                    ? 'bg-chart-4/15 dark:bg-chart-4/20'
                    : isItmPut
                      ? 'bg-chart-4/10 dark:bg-chart-4/12'
                      : 'hover:bg-muted/40';

                const showBannerBefore =
                  currentPrice != null && index === 0 && currentPrice < strike;
                const showBannerAfter =
                  currentPrice != null &&
                  strike <= currentPrice &&
                  (nextStrike == null || currentPrice < nextStrike);

                const renderSide = (
                  contract: OptionContract | undefined,
                  isCall: boolean
                ) =>
                  buildCells(contract, chainViewMode, isCall).map(cell => (
                    <td
                      key={`${isCall ? 'call' : 'put'}-${cell.key}`}
                      title={cell.title}
                      className={`py-1.5 px-1.5 font-mono transition-colors ${
                        isCall ? 'text-right' : 'text-left'
                      } ${contract ? 'cursor-pointer' : ''} ${
                        cell.bg || (isCall ? callBg : putBg)
                      }`}
                      onClick={() => openContract(contract)}
                      onMouseEnter={() =>
                        contract && setHoveredContract(contract.symbol)
                      }
                      onMouseLeave={() => setHoveredContract(null)}
                    >
                      {cell.node}
                    </td>
                  ));

                return (
                  <React.Fragment key={strike}>
                    {showBannerBefore && (
                      <SpotPriceBannerRow spotPrice={currentPrice} />
                    )}
                    <tr
                      ref={isAtm ? atmRowRef : undefined}
                      className={`border-b border-border/20 transition-colors ${
                        isAtm
                          ? 'bg-amber-500/10'
                          : isExpanded
                            ? 'bg-primary/5'
                            : ''
                      }`}
                    >
                      {renderSide(call, true)}

                      <td
                        className={`py-1.5 px-2 text-center font-mono font-bold text-[11px] cursor-pointer select-none border-x border-border/30 transition-all ${
                          isAtm
                            ? 'text-amber-500 bg-amber-500/20 font-black'
                            : isExpanded
                              ? 'text-primary bg-primary/20'
                              : 'text-foreground/90 bg-muted/40 hover:bg-muted/70'
                        }`}
                        title="Toggle inline price charts"
                        onClick={() =>
                          setExpandedStrike(isExpanded ? null : strike)
                        }
                      >
                        <div className="flex flex-col items-center">
                          <span>
                            ${strike.toFixed(strike % 1 === 0 ? 0 : 2)}
                          </span>
                          {currentPrice != null && (
                            <span className="text-[8px] opacity-60 font-normal">
                              {(
                                ((strike - currentPrice) / currentPrice) *
                                100
                              ).toFixed(1)}
                              %
                            </span>
                          )}
                        </div>
                      </td>

                      {renderSide(put, false)}
                    </tr>

                    {isExpanded && (
                      <tr className="bg-muted/10 border-b border-border/80">
                        <td colSpan={9} className="p-2.5">
                          <div className="flex flex-col xl:flex-row gap-2.5">
                            {call && (
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1 px-0.5 font-mono">
                                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                                    Call ${strike.toFixed(2)}
                                  </span>
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                    CALL
                                  </span>
                                </div>
                                <div className="rounded-none border border-border/80 bg-background overflow-hidden">
                                  <OptionMiniChart
                                    assetId={assetId}
                                    symbol={call.symbol}
                                    isDarkMode={isDarkMode}
                                    height={150}
                                    type="call"
                                  />
                                </div>
                              </div>
                            )}
                            {put && (
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1 px-0.5 font-mono">
                                  <span className="text-[10px] font-bold text-chart-4 dark:text-chart-4 uppercase tracking-wider">
                                    Put ${strike.toFixed(2)}
                                  </span>
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-chart-4">
                                    PUT
                                  </span>
                                </div>
                                <div className="rounded-none border border-border/80 bg-background overflow-hidden">
                                  <OptionMiniChart
                                    assetId={assetId}
                                    symbol={put.symbol}
                                    isDarkMode={isDarkMode}
                                    height={150}
                                    type="put"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}

                    {showBannerAfter && (
                      <SpotPriceBannerRow spotPrice={currentPrice} />
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <OptionContractDialog
        assetId={assetId}
        contract={selectedContract}
        currentPrice={currentPrice}
        isDarkMode={isDarkMode}
        open={contractDialogOpen}
        onOpenChange={setContractDialogOpen}
      />

      <Dialog open={spreadInfoOpen} onOpenChange={setSpreadInfoOpen}>
        <DialogContent className="sm:max-w-[400px] gap-0 p-0 overflow-hidden rounded-none border border-border bg-background shadow-none">
          <DialogHeader className="px-4 py-3 border-b border-border/80 bg-background text-left">
            <DialogTitle className="text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 text-foreground">
              <Info className="w-3.5 h-3.5" />
              Bid-ask spread legend
            </DialogTitle>
          </DialogHeader>
          <div className="divide-y divide-border/50">
            {SPREAD_LEGEND.map(entry => (
              <div
                key={entry.tier}
                className="flex items-center gap-2.5 px-4 py-2"
              >
                <span
                  className={`inline-block w-2 h-2 rounded-none shrink-0 ${entry.color}`}
                />
                <span className="text-[11px] font-mono font-bold w-16 tabular-nums text-foreground">
                  {entry.pct}
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">
                  {entry.desc}
                </span>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OptionsChainPanel;
