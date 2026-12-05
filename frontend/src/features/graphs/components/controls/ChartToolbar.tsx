import React from 'react';
import { useAppDispatch, useAppSelector } from 'src/app/hooks';
import { getIsGuest } from 'src/features/auth/authSlice';
import {
  setTimeframe,
  setChartType,
  setShowVolume,
  setAutoRefresh,
  selectTimeframe,
  selectChartType,
  selectShowVolume,
  selectAutoRefresh,
  selectReplayEnabled,
  setReplayEnabled,
} from '../../graphSlice';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  BarChart2,
  BarChart,
  AreaChart,
  LineChart,
  Activity,
  ChevronDown,
  LayoutTemplate,
  Settings2,
  FunctionSquare,
} from 'lucide-react';
import type { SeriesType } from 'lightweight-charts';
import { timeframeOptions } from '@/lib/constants';
import { useIndicatorUI } from '../../context';
import { useRequireAuth } from '@/hooks/useRequireAuth';

const chartTypeOptions: {
  value: SeriesType;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'Candlestick',
    label: 'Candlesticks',
    icon: <BarChart2 className="w-3.5 h-3.5" />,
  },
  { value: 'Line', label: 'Line', icon: <LineChart className="w-3.5 h-3.5" /> },
  {
    value: 'Area',
    label: 'Area',
    icon: <AreaChart className="w-3.5 h-3.5" />,
  },
  {
    value: 'Bar',
    label: 'Bars',
    icon: <BarChart className="w-3.5 h-3.5" />,
  },
  {
    value: 'Baseline',
    label: 'Baseline',
    icon: <Activity className="w-3.5 h-3.5" />,
  },
];

const presetOptions = [
  {
    id: 'classic',
    label: 'Classic',
    icon: <BarChart2 className="w-3.5 h-3.5" />,
    description: 'Candlesticks + Volume',
  },
  {
    id: 'clean',
    label: 'Clean',
    icon: <LineChart className="w-3.5 h-3.5" />,
    description: 'Line chart only',
  },
  {
    id: 'baseline',
    label: 'Baseline',
    icon: <Activity className="w-3.5 h-3.5" />,
    description: 'Baseline chart',
  },
];

export default function ChartToolbar() {
  const dispatch = useAppDispatch();
  const timeframe = useAppSelector(selectTimeframe);
  const chartType = useAppSelector(selectChartType);
  const showVolume = useAppSelector(selectShowVolume);
  const autoRefresh = useAppSelector(selectAutoRefresh);
  const replayEnabled = useAppSelector(selectReplayEnabled);
  const isGuest = useAppSelector(getIsGuest);
  const requireAuth = useRequireAuth();

  // Use indicator UI context for modal management
  const { instances, openSelector, clearAll } = useIndicatorUI();

  const applyPreset = (preset: 'classic' | 'clean' | 'baseline') => {
    switch (preset) {
      case 'classic':
        dispatch(setChartType('Candlestick'));
        dispatch(setShowVolume(true));
        break;
      case 'clean':
        dispatch(setChartType('Line'));
        dispatch(setShowVolume(false));
        break;
      case 'baseline':
        dispatch(setChartType('Baseline'));
        dispatch(setShowVolume(false));
        break;
    }
  };

  const handleAutoRefreshChange = (value: boolean) => {
    if (!requireAuth('enable live updates')) return;
    if (isGuest) return;
    dispatch(setAutoRefresh(value));
  };

  const activeChartType = chartTypeOptions.find(t => t.value === chartType);

  return (
    <div className="flex items-center h-8 gap-3 px-3 overflow-x-auto scrollbar-hidden border-b border-border/80 bg-background">
      {/* Left Group: Presets & Chart Style */}
      <div className="flex items-center h-full gap-2.5 shrink-0">
        {/* Presets Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center h-full gap-1 rounded-none text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Quick presets"
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Presets</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-52 rounded-none border-border bg-background shadow-none"
          >
            <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Quick Presets
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border/80" />
            {presetOptions.map(preset => (
              <DropdownMenuItem
                key={preset.id}
                onClick={() =>
                  applyPreset(preset.id as 'classic' | 'clean' | 'baseline')
                }
                className="flex items-center gap-2 rounded-none font-mono"
              >
                {preset.icon}
                <div className="flex flex-col">
                  <span className="text-xs font-semibold">{preset.label}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {preset.description}
                  </span>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator
          orientation="vertical"
          className="h-3.5 bg-border/70 shrink-0"
        />

        {/* Chart Style Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center h-full gap-1.5 rounded-none text-[10.5px] font-mono font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Chart style"
            >
              {activeChartType?.icon}
              <span className="hidden sm:inline">{activeChartType?.label}</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-44 rounded-none border-border bg-background shadow-none font-mono"
          >
            <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Chart Style
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border/80" />
            {chartTypeOptions.map(type => (
              <DropdownMenuItem
                key={type.value}
                onClick={() => dispatch(setChartType(type.value))}
                className={`flex items-center gap-2 rounded-none text-xs ${
                  chartType === type.value
                    ? 'bg-muted text-foreground font-bold'
                    : ''
                }`}
              >
                {type.icon}
                {type.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Separator
        orientation="vertical"
        className="h-3.5 bg-border/70 shrink-0"
      />

      {/* Indicators Button */}
      <button
        type="button"
        className="inline-flex items-center h-full gap-1.5 rounded-none text-[10.5px] font-mono font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors shrink-0 cursor-pointer"
        onClick={openSelector}
      >
        <FunctionSquare className="w-3.5 h-3.5 text-foreground/80" />
        <span className="hidden sm:inline">Indicators</span>
        {instances.length > 0 && (
          <span className="text-[10px] font-mono font-bold tabular-nums text-foreground">
            {instances.length}
          </span>
        )}
      </button>

      {/* Spacer pushes timeframe & settings to the right */}
      <div className="flex-1 min-w-[8px]" />

      {/* Timeframe Strip (borderless ghost switches with crisp bottom underline) */}
      <div
        className="flex items-center h-full gap-2.5 shrink-0"
        role="group"
        aria-label="Chart timeframe"
      >
        {timeframeOptions.map(tf => {
          const active = timeframe === tf.value;
          return (
            <button
              key={tf.value}
              type="button"
              aria-pressed={active}
              onClick={() => dispatch(setTimeframe(tf.value))}
              className={`h-full px-0.5 rounded-none text-[10.5px] font-mono uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-foreground text-foreground font-bold'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tf.label}
            </button>
          );
        })}
      </div>

      <Separator
        orientation="vertical"
        className="h-3.5 bg-border/70 shrink-0"
      />

      {/* Settings Popover */}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 rounded-none hover:bg-transparent text-muted-foreground hover:text-foreground transition-colors shrink-0"
            aria-label="Settings"
          >
            <Settings2 className="w-3.5 h-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-56 p-3 rounded-none shadow-none border border-border bg-background"
        >
          <div className="space-y-3">
            <h4 className="text-[10px] font-mono uppercase font-bold tracking-wider text-muted-foreground border-b border-border/80 pb-1.5">
              Display
            </h4>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="show-volume"
                  className="text-xs font-mono text-foreground"
                >
                  Show Volume
                </Label>
                <Switch
                  id="show-volume"
                  checked={showVolume}
                  onCheckedChange={show => dispatch(setShowVolume(show))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label
                  htmlFor="candle-replay"
                  className="text-xs font-mono text-foreground"
                >
                  Candle Replay
                </Label>
                <Switch
                  id="candle-replay"
                  checked={replayEnabled}
                  onCheckedChange={value => dispatch(setReplayEnabled(value))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label
                  htmlFor="auto-refresh"
                  className="text-xs font-mono text-foreground"
                >
                  Live Data
                </Label>
                <Switch
                  id="auto-refresh"
                  checked={autoRefresh}
                  onCheckedChange={handleAutoRefreshChange}
                />
              </div>
            </div>

            {instances.length > 0 && (
              <>
                <Separator className="bg-border/80" />
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={clearAll}
                  className="w-full h-7 rounded-none font-mono text-[10px] uppercase tracking-wider"
                >
                  Clear All Indicators
                </Button>
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Compact borderless Live indicator on mobile */}
      {autoRefresh && (
        <div className="sm:hidden flex items-center gap-1 text-[10px] font-mono font-bold tracking-wider text-emerald-600 dark:text-emerald-400 uppercase shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          LIVE
        </div>
      )}
    </div>
  );
}
