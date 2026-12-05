import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Helmet } from '@dr.pogodin/react-helmet';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  MoreVertical,
  Download,
  Play,
  Pause,
  RotateCw,
  BarChart2,
  CandlestickChart,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from 'src/app/hooks';
import { getIsGuest } from 'src/features/auth/authSlice';
import {
  selectAutoRefresh,
  selectIsFullscreen,
  selectShowVolume,
  setAutoRefresh,
  setShowVolume,
} from '../../graphSlice';
import { Asset } from '@/types/common-types';
import { ModeToggle } from '@/components/ModeToggle';
import { useIsMobile } from '@/hooks/useMobile';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { cn } from '@/lib/utils';

interface GraphHeaderProps {
  obj: Asset;
  lastPrice?: number;
  previousClose?: number;
  handleDownload: () => void;
  refetch: () => void;
  toggleFullscreen: () => void;
  optionsOpen: boolean;
  onToggleOptions: () => void;
  replayControls: {
    enabled: boolean;
    playing: boolean;
    currentStep: number;
    totalSteps: number;
    onToggle: (value: boolean) => void;
    onPlayPause: () => void;
    onRestart: () => void;
    onSeek: (value: number) => void;
    speed: number;
    onSpeedChange: (value: number) => void;
    currentLabel?: string;
    isLoadingMore?: boolean;
    hasMoreHistorical?: boolean;
    onLoadMoreHistorical?: () => void;
  };
}

const GraphHeader: React.FC<GraphHeaderProps> = ({
  obj,
  lastPrice,
  previousClose,
  handleDownload,
  refetch,
  toggleFullscreen,
  optionsOpen,
  onToggleOptions,
  replayControls,
}) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const autoRefresh = useAppSelector(selectAutoRefresh);
  const showVolume = useAppSelector(selectShowVolume);
  const isFullscreen = useAppSelector(selectIsFullscreen);
  const isMobile = useIsMobile();
  const isGuest = useAppSelector(getIsGuest);
  const requireAuth = useRequireAuth();
  const {
    enabled: replayEnabled,
    playing: replayPlaying,
    onToggle: toggleReplay,
    onPlayPause: playPauseReplay,
  } = replayControls;

  // Calculate price change
  const hasChange = lastPrice !== undefined && previousClose !== undefined;
  const priceChange = hasChange ? lastPrice - previousClose : 0;
  const priceChangePercent =
    hasChange && previousClose !== 0 ? (priceChange / previousClose) * 100 : 0;
  const isPositive = priceChange >= 0;

  const handleToggleAutoRefresh = () => {
    if (!requireAuth('enable live updates')) return;
    if (isGuest) return;
    dispatch(setAutoRefresh(!autoRefresh));
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background transition-colors">
      <Helmet>
        <title>
          {obj?.symbol} {lastPrice ? `$${lastPrice.toFixed(2)}` : ''} - Alpaca
        </title>
      </Helmet>
      <TooltipProvider delayDuration={200}>
        <div className="flex items-center h-11 px-3 gap-3">
          {/* Left Section - Navigation & Hero Instrument Readout */}
          <div className="flex items-center flex-1 gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="w-7 h-7 rounded-none shrink-0 text-muted-foreground hover:text-foreground hover:bg-transparent transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>

            <div className="flex items-baseline gap-2.5 min-w-0 overflow-hidden">
              <div className="flex items-center gap-1.5 shrink-0">
                {autoRefresh && !replayEnabled && (
                  <span
                    className="relative flex h-1.5 w-1.5 shrink-0"
                    aria-hidden="true"
                  >
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                  </span>
                )}
                <h1 className="text-sm sm:text-base font-black tracking-tight font-mono uppercase text-foreground leading-none">
                  {obj?.symbol || 'Chart'}
                </h1>
              </div>

              {/* Hero Live Price */}
              {lastPrice !== undefined && (
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums tracking-tight text-foreground leading-none shrink-0">
                  ${lastPrice.toFixed(2)}
                </span>
              )}

              {/* Borderless Delta Text */}
              {hasChange && (
                <span
                  className={cn(
                    'hidden sm:inline-flex items-center gap-1 text-xs font-mono font-semibold tabular-nums shrink-0',
                    isPositive
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  )}
                >
                  <span>
                    {priceChange >= 0 ? '+' : ''}
                    {priceChange.toFixed(2)}
                  </span>
                  <span>
                    ({priceChangePercent >= 0 ? '+' : ''}
                    {priceChangePercent.toFixed(2)}%)
                  </span>
                </span>
              )}

              {!isMobile && obj?.exchange && (
                <span className="hidden md:inline text-[10px] font-mono uppercase tracking-wider text-muted-foreground shrink-0">
                  {obj.exchange}
                </span>
              )}

              {!isMobile && obj?.name && (
                <span className="hidden lg:inline text-xs text-muted-foreground truncate">
                  {obj.name}
                </span>
              )}
            </div>
          </div>

          {/* Right Section - Inline Status & Borderless Ghost Controls */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5">
              {!isMobile && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={handleToggleAutoRefresh}
                      className={cn(
                        'inline-flex items-center gap-1.5 h-7 px-1.5 rounded-none text-[10px] font-mono font-semibold uppercase tracking-wider transition-colors cursor-pointer',
                        replayEnabled
                          ? 'text-amber-600 dark:text-amber-400'
                          : autoRefresh
                            ? 'text-emerald-600 dark:text-emerald-400 hover:text-emerald-500'
                            : 'text-muted-foreground hover:text-foreground'
                      )}
                      aria-label={
                        isGuest
                          ? 'Log in to enable live updates'
                          : autoRefresh
                            ? 'Pause Live Data'
                            : 'Enable Live Data'
                      }
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          replayEnabled
                            ? 'bg-amber-500'
                            : autoRefresh
                              ? 'bg-emerald-500'
                              : 'bg-muted-foreground/50'
                        )}
                        aria-hidden="true"
                      />
                      <span>
                        {replayEnabled
                          ? 'Replay Mode'
                          : autoRefresh
                            ? 'Live'
                            : 'Paused'}
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="rounded-none text-[10px] font-mono uppercase tracking-wider">
                    {isGuest
                      ? 'Log in to enable live updates'
                      : autoRefresh
                        ? 'Pause Live Data'
                        : 'Enable Live Data'}
                  </TooltipContent>
                </Tooltip>
              )}

              {!isMobile && (
                <span
                  className="text-border select-none text-xs"
                  aria-hidden="true"
                >
                  /
                </span>
              )}

              {/* Borderless Bottom-Bordered Replay Toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      'inline-flex items-center gap-1 h-11 px-1 rounded-none text-[10px] font-mono font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer',
                      replayEnabled
                        ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                    onClick={() => toggleReplay(!replayEnabled)}
                    aria-label={
                      replayEnabled ? 'Exit replay mode' : 'Start candle replay'
                    }
                    aria-pressed={replayEnabled}
                  >
                    <Play
                      className={cn(
                        'w-3 h-3',
                        replayEnabled && 'text-amber-500 fill-amber-500'
                      )}
                    />
                    {!isMobile && (
                      <span>{replayEnabled ? 'Replay Mode' : 'Replay'}</span>
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="bottom"
                  className="rounded-none text-[10px] font-mono uppercase tracking-wider"
                >
                  {replayEnabled ? 'Exit replay mode' : 'Start candle replay'}
                </TooltipContent>
              </Tooltip>

              {/* Quick play/pause when replay is active */}
              {replayEnabled && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-7 h-7 rounded-none text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                  onClick={playPauseReplay}
                  aria-label={replayPlaying ? 'Pause replay' : 'Play replay'}
                >
                  {replayPlaying ? (
                    <Pause className="w-3.5 h-3.5 animate-pulse" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                </Button>
              )}
            </div>

            {!isMobile && (
              <div className="flex items-center gap-0.5 border-l border-border/70 pl-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={refetch}
                      className="w-7 h-7 rounded-none text-muted-foreground hover:text-foreground hover:bg-transparent"
                      aria-label="Refresh chart data"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="rounded-none text-[10px] font-mono uppercase tracking-wider">
                    Refresh
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleFullscreen}
                      className="w-7 h-7 rounded-none text-muted-foreground hover:text-foreground hover:bg-transparent"
                      aria-label={
                        isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'
                      }
                    >
                      {isFullscreen ? (
                        <Minimize2 className="w-3.5 h-3.5" />
                      ) : (
                        <Maximize2 className="w-3.5 h-3.5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="rounded-none text-[10px] font-mono uppercase tracking-wider">
                    {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  </TooltipContent>
                </Tooltip>
              </div>
            )}

            <ModeToggle />

            {/* Labeled Underlined Options Chain Toggle */}
            {obj.asset_class === 'us_equity' && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={onToggleOptions}
                    aria-label={
                      optionsOpen ? 'Hide Options Chain' : 'Show Options Chain'
                    }
                    aria-pressed={optionsOpen}
                    className={cn(
                      'inline-flex items-center gap-1 h-11 px-1.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer',
                      optionsOpen
                        ? 'border-foreground text-foreground'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <CandlestickChart className="w-3.5 h-3.5 sm:hidden" />
                    <span className="hidden sm:inline">Options Chain</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent className="rounded-none text-[10px] font-mono uppercase tracking-wider">
                  {optionsOpen ? 'Hide options' : 'Show options'}
                </TooltipContent>
              </Tooltip>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-7 h-7 rounded-none text-muted-foreground hover:text-foreground hover:bg-transparent"
                  aria-label="More options"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 rounded-none border-border bg-background shadow-none font-mono text-[10px] uppercase tracking-wider"
              >
                <DropdownMenuItem
                  className="rounded-none"
                  onClick={() => dispatch(setShowVolume(!showVolume))}
                >
                  <BarChart2 className="w-3.5 h-3.5 mr-2" />
                  {showVolume ? 'Hide' : 'Show'} Volume
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="rounded-none"
                  onClick={handleDownload}
                >
                  <Download className="w-3.5 h-3.5 mr-2" />
                  Export CSV
                </DropdownMenuItem>
                {isMobile && (
                  <>
                    <DropdownMenuItem
                      className="rounded-none"
                      onClick={handleToggleAutoRefresh}
                    >
                      {autoRefresh ? (
                        <Pause className="w-3.5 h-3.5 mr-2" />
                      ) : (
                        <Play className="w-3.5 h-3.5 mr-2" />
                      )}
                      {autoRefresh ? 'Pause Live' : 'Enable Live'}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="rounded-none"
                      onClick={refetch}
                    >
                      <RotateCw className="w-3.5 h-3.5 mr-2" />
                      Refresh
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="rounded-none"
                      onClick={toggleFullscreen}
                    >
                      {isFullscreen ? (
                        <Minimize2 className="w-3.5 h-3.5 mr-2" />
                      ) : (
                        <Maximize2 className="w-3.5 h-3.5 mr-2" />
                      )}
                      {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </TooltipProvider>
    </header>
  );
};

export default GraphHeader;
