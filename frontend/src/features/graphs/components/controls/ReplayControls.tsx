import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
} from 'lucide-react';

interface ReplayControlsProps {
  enabled: boolean;
  playing: boolean;
  currentStep: number;
  totalSteps: number;
  onToggle: (next: boolean) => void;
  onPlayPause: () => void;
  onRestart: () => void;
  onSeek: (value: number) => void;
  speed: number;
  onSpeedChange: (value: number) => void;
  animate?: boolean;
  onAnimateToggle?: (value: boolean) => void;
  currentLabel?: string;
  isLoadingMore?: boolean;
  className?: string;
  hasMoreHistorical?: boolean;
  onLoadMoreHistorical?: () => void;
  variant?: 'mobile' | 'popover' | 'inline';
}

const SPEED_PRESETS = [0.1, 0.25, 0.5, 1, 2, 4, 8, 16] as const;

const formatSpeedLabel = (speed: number) => {
  if (speed < 1) {
    return `${speed}×`;
  }
  return speed % 1 === 0 ? `${speed.toFixed(0)}×` : `${speed.toFixed(1)}×`;
};

const ReplayControls: React.FC<ReplayControlsProps> = ({
  enabled,
  playing,
  currentStep,
  totalSteps,
  onToggle,
  onPlayPause,
  onRestart,
  onSeek,
  speed,
  onSpeedChange,
  animate = false,
  onAnimateToggle,
  currentLabel,
  isLoadingMore = false,
  className,
  variant = 'mobile',
}) => {
  const sliderValue = React.useMemo(
    () => (totalSteps > 0 ? Math.min(Math.max(currentStep, 1), totalSteps) : 0),
    [currentStep, totalSteps]
  );

  const disableReplayControls = totalSteps <= 1;

  // Inline variant - crisp amber hairline replay ribbon for desktop
  if (variant === 'inline') {
    return (
      <TooltipProvider delayDuration={200}>
        <div
          className={cn(
            'flex items-center h-8 gap-2 px-3 bg-amber-500/5 border-b border-amber-500/30 transition-colors',
            className
          )}
        >
          {/* Replay status indicator */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={cn(
                'w-1.5 h-1.5 rounded-full bg-amber-500',
                playing && 'animate-ping'
              )}
              aria-hidden="true"
            />
            <span className="hidden text-[10px] font-mono uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400 sm:inline">
              Replay Mode
            </span>
          </div>

          <div className="w-px h-3.5 bg-amber-500/25 shrink-0" />

          {/* Play/Pause */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant={playing ? 'default' : 'ghost'}
                onClick={onPlayPause}
                disabled={disableReplayControls}
                className={cn(
                  'rounded-none h-6 w-6 transition-colors shrink-0 shadow-none',
                  playing
                    ? 'bg-amber-500 text-amber-950 hover:bg-amber-400 font-bold'
                    : 'hover:bg-amber-500/15 text-amber-600 dark:text-amber-400'
                )}
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              className="rounded-none text-[10px] font-mono uppercase tracking-wider"
            >
              {playing ? 'Pause' : 'Play'} (Space)
            </TooltipContent>
          </Tooltip>

          {/* Restart */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                onClick={onRestart}
                disabled={disableReplayControls}
                className="w-6 h-6 rounded-none text-muted-foreground hover:text-foreground hover:bg-amber-500/15 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              className="rounded-none text-[10px] font-mono uppercase tracking-wider"
            >
              Restart (R)
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-3.5 bg-amber-500/25 shrink-0" />

          {/* Step Navigation */}
          <div className="flex items-center gap-0.5 shrink-0">
            {/* Back 10 steps */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onSeek(Math.max(1, sliderValue - 10))}
                  disabled={disableReplayControls || sliderValue <= 1}
                  className="w-6 h-6 rounded-none text-muted-foreground hover:text-foreground hover:bg-amber-500/15"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="rounded-none text-[10px] font-mono uppercase tracking-wider"
              >
                Back 10 steps
              </TooltipContent>
            </Tooltip>

            {/* Back 1 step */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onSeek(Math.max(1, sliderValue - 1))}
                  disabled={disableReplayControls || sliderValue <= 1}
                  className="w-6 h-6 rounded-none text-muted-foreground hover:text-foreground hover:bg-amber-500/15"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="rounded-none text-[10px] font-mono uppercase tracking-wider"
              >
                Back 1 step (←)
              </TooltipContent>
            </Tooltip>

            {/* Forward 1 step */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onSeek(Math.min(totalSteps, sliderValue + 1))}
                  disabled={disableReplayControls || sliderValue >= totalSteps}
                  className="w-6 h-6 rounded-none text-muted-foreground hover:text-foreground hover:bg-amber-500/15"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="rounded-none text-[10px] font-mono uppercase tracking-wider"
              >
                Forward 1 step (→)
              </TooltipContent>
            </Tooltip>

            {/* Forward 10 steps */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onSeek(Math.min(totalSteps, sliderValue + 10))}
                  disabled={disableReplayControls || sliderValue >= totalSteps}
                  className="w-6 h-6 rounded-none text-muted-foreground hover:text-foreground hover:bg-amber-500/15"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="rounded-none text-[10px] font-mono uppercase tracking-wider"
              >
                Forward 10 steps
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="w-px h-3.5 bg-amber-500/25 shrink-0" />

          {/* Progress Slider */}
          <div className="flex items-center gap-2.5 flex-1 min-w-[100px] max-w-[380px]">
            <span className="text-[10.5px] font-mono text-muted-foreground min-w-[2.25rem] text-right tabular-nums">
              {sliderValue}
            </span>
            <Slider
              min={1}
              max={Math.max(totalSteps, 1)}
              step={1}
              value={sliderValue > 0 ? [sliderValue] : [1]}
              onValueChange={values => onSeek(values[0])}
              disabled={disableReplayControls}
              className="flex-1 cursor-pointer"
            />
            <span className="text-[10.5px] font-mono text-muted-foreground min-w-[2.25rem] tabular-nums">
              {totalSteps}
            </span>
          </div>

          {currentLabel && (
            <span className="hidden xl:inline text-[10px] font-mono tabular-nums text-muted-foreground shrink-0">
              {currentLabel}
            </span>
          )}

          {/* Speed Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                disabled={disableReplayControls}
                className="h-6 px-2 rounded-none border-amber-500/30 bg-transparent text-[10.5px] font-mono font-bold tabular-nums min-w-[40px] shadow-none hover:bg-amber-500/15"
              >
                {formatSpeedLabel(speed)}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="center"
              className="min-w-[76px] rounded-none border-border bg-background shadow-none"
            >
              {SPEED_PRESETS.map(preset => (
                <DropdownMenuItem
                  key={preset}
                  onClick={() => onSpeedChange(preset)}
                  className={cn(
                    'justify-center rounded-none font-mono text-xs tabular-nums',
                    speed === preset && 'bg-muted font-bold'
                  )}
                >
                  {formatSpeedLabel(preset)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Animate Toggle */}
          {onAnimateToggle && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 ml-1 shrink-0">
                  <Switch
                    checked={animate}
                    onCheckedChange={onAnimateToggle}
                    disabled={disableReplayControls}
                    className="h-4 w-7 data-[state=checked]:bg-amber-500"
                  />
                  <span className="hidden text-[10px] font-mono uppercase tracking-wider lg:inline text-muted-foreground">
                    Animate
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="rounded-none text-[10px] font-mono uppercase tracking-wider"
              >
                Animate candle formation
              </TooltipContent>
            </Tooltip>
          )}

          {/* Loading indicator */}
          {isLoadingMore && (
            <div className="flex items-center gap-1 ml-1 shrink-0">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-1 h-1 rounded-full bg-amber-500 animate-bounce"
                  style={{ animationDelay: `${i * 100}ms` }}
                />
              ))}
            </div>
          )}

          {/* Close */}
          <div className="flex justify-end flex-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onToggle(false)}
                  className="w-6 h-6 rounded-none text-muted-foreground hover:text-destructive hover:bg-transparent"
                  aria-label="Exit replay"
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="rounded-none text-[10px] font-mono uppercase tracking-wider"
              >
                Exit Replay (Esc)
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </TooltipProvider>
    );
  }

  // Mobile variant - flat amber hairline bar at bottom of chart
  if (variant === 'mobile') {
    return (
      <div
        className={cn(
          'flex flex-col gap-2.5 p-3 bg-background border-t border-amber-500/30',
          className
        )}
      >
        {/* Progress Row */}
        <div className="flex items-center gap-2.5">
          {/* Step counter */}
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums min-w-[3.5rem]">
            {sliderValue}/{totalSteps}
          </span>

          {/* Slider */}
          <div className="flex-1">
            <Slider
              min={1}
              max={Math.max(totalSteps, 1)}
              step={1}
              value={sliderValue > 0 ? [sliderValue] : [1]}
              onValueChange={values => onSeek(values[0])}
              disabled={disableReplayControls}
              className="cursor-pointer"
            />
          </div>

          {/* Speed dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                disabled={disableReplayControls}
                className="h-7 px-2 rounded-none border-border text-[11px] font-mono font-bold tabular-nums min-w-[40px] shadow-none"
              >
                {formatSpeedLabel(speed)}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="min-w-[70px] rounded-none border-border bg-background shadow-none"
            >
              {SPEED_PRESETS.map(preset => (
                <DropdownMenuItem
                  key={preset}
                  onClick={() => onSpeedChange(preset)}
                  className={cn(
                    'justify-center rounded-none font-mono text-xs tabular-nums',
                    speed === preset && 'bg-muted font-bold'
                  )}
                >
                  {formatSpeedLabel(preset)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between">
          {/* Left: Step controls */}
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onSeek(Math.max(1, sliderValue - 10))}
              disabled={disableReplayControls || sliderValue <= 1}
              className="w-9 h-9 rounded-none"
            >
              <ChevronsLeft className="w-4 h-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onSeek(Math.max(1, sliderValue - 1))}
              disabled={disableReplayControls || sliderValue <= 1}
              className="w-9 h-9 rounded-none"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </div>

          {/* Center: Play/Pause & Restart */}
          <div className="flex items-center gap-3">
            <Button
              size="icon"
              variant="ghost"
              onClick={onRestart}
              disabled={disableReplayControls}
              className="w-9 h-9 rounded-none text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button
              size="icon"
              variant={playing ? 'default' : 'secondary'}
              onClick={onPlayPause}
              disabled={disableReplayControls}
              className={cn(
                'w-10 h-10 rounded-none border border-amber-500/40 shadow-none',
                playing
                  ? 'bg-amber-500 text-amber-950 hover:bg-amber-400'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
              )}
            >
              {playing ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </Button>
            {isLoadingMore ? (
              <div className="flex items-center justify-center w-9 h-9">
                <div className="flex gap-0.5">
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce"
                      style={{ animationDelay: `${i * 100}ms` }}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onToggle(false)}
                className="w-9 h-9 rounded-none text-muted-foreground hover:text-destructive"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Right: Step controls */}
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onSeek(Math.min(totalSteps, sliderValue + 1))}
              disabled={disableReplayControls || sliderValue >= totalSteps}
              className="w-9 h-9 rounded-none"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onSeek(Math.min(totalSteps, sliderValue + 10))}
              disabled={disableReplayControls || sliderValue >= totalSteps}
              className="w-9 h-9 rounded-none"
            >
              <ChevronsRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Popover variant - for desktop header dropdown
  return (
    <div
      className={cn(
        'p-3.5 space-y-3.5 min-w-[280px] bg-background rounded-none',
        className
      )}
    >
      {/* Header with Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Switch
            checked={enabled}
            onCheckedChange={onToggle}
            aria-label="Toggle candle replay"
          />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-foreground">
            Replay Mode
          </span>
        </div>
        {enabled && (
          <span className="px-1.5 py-0.5 font-mono text-[11px] rounded-none border border-border/80 text-muted-foreground tabular-nums bg-background">
            {sliderValue}/{totalSteps}
          </span>
        )}
      </div>

      {enabled && (
        <>
          {/* Progress Slider */}
          <div className="space-y-2">
            <Slider
              min={1}
              max={Math.max(totalSteps, 1)}
              step={1}
              value={sliderValue > 0 ? [sliderValue] : [1]}
              onValueChange={values => onSeek(values[0])}
              disabled={disableReplayControls}
              className="cursor-pointer"
            />
            {currentLabel && (
              <div className="flex justify-center">
                <span className="text-[10px] font-mono tabular-nums text-muted-foreground border border-border/80 px-2 py-0.5 rounded-none">
                  {currentLabel}
                </span>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between pt-1">
            {/* Playback Controls */}
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                onClick={onRestart}
                disabled={disableReplayControls}
                className="w-7 h-7 rounded-none hover:text-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onSeek(Math.max(1, sliderValue - 1))}
                disabled={disableReplayControls || sliderValue <= 1}
                className="w-7 h-7 rounded-none"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant={playing ? 'default' : 'secondary'}
                onClick={onPlayPause}
                disabled={disableReplayControls}
                className={cn(
                  'rounded-none h-8 w-8 border border-amber-500/40 shadow-none',
                  playing
                    ? 'bg-amber-500 text-amber-950 hover:bg-amber-400'
                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
                )}
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onSeek(Math.min(totalSteps, sliderValue + 1))}
                disabled={disableReplayControls || sliderValue >= totalSteps}
                className="w-7 h-7 rounded-none"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Speed Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={disableReplayControls}
                  className="px-2 rounded-none border-border font-mono text-xs tabular-nums h-7 shadow-none"
                >
                  {formatSpeedLabel(speed)}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-[80px] rounded-none border-border bg-background shadow-none"
              >
                {SPEED_PRESETS.map(preset => (
                  <DropdownMenuItem
                    key={preset}
                    onClick={() => onSpeedChange(preset)}
                    className={cn(
                      'justify-center rounded-none font-mono text-xs tabular-nums',
                      speed === preset && 'bg-muted font-bold'
                    )}
                  >
                    {formatSpeedLabel(preset)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Animate Toggle */}
          {onAnimateToggle && (
            <div className="flex items-center justify-between pt-3 border-t border-border/80">
              <span className="text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground">
                Smooth Animation
              </span>
              <Switch
                checked={animate}
                onCheckedChange={onAnimateToggle}
                disabled={disableReplayControls}
                className="h-4 w-7 data-[state=checked]:bg-amber-500"
              />
            </div>
          )}

          {/* Loading Indicator */}
          {isLoadingMore && (
            <div className="flex items-center justify-center gap-2 pt-2 text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
              <span>Loading...</span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReplayControls;
