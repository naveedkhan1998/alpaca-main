import React, { useMemo } from 'react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import PriceChartPanel from '../charts/PriceChartPanel';
import IndicatorPanel from '../charts/IndicatorPanel';
import PostCountsPanel, { PostCountsEmpty } from '../charts/PostCountsPanel';
import OptionsChainPanel from './OptionsChainPanel';
import { useIsMobile } from '@/hooks/useMobile';
import type {
  ITimeScaleApi,
  Time,
  BarData,
  LineData,
  HistogramData,
} from 'lightweight-charts';
import type { CalculatedIndicator } from '../../lib/indicators';
import { usePostCounts } from '../../hooks/usePostCounts';
import { isPostCountsEnabled } from '../../lib/postCounts';

const EMPTY_DATES = new Map<number, string>();

interface GraphPanelLayoutProps {
  // Data
  seriesData: (BarData<Time> | LineData<Time>)[];
  volumeData: HistogramData<Time>[];

  // UI State
  showVolume: boolean;
  isDarkMode: boolean;
  isLoadingMore: boolean;
  hasMoreData: boolean;

  // Replay State
  isReplayEnabled: boolean;
  replayStep: number;

  // Indicators
  overlayIndicators: CalculatedIndicator[];
  panelIndicators: CalculatedIndicator[];

  // Callbacks
  setMainChartTimeScale: (timeScale: ITimeScaleApi<Time>) => void;
  setIndicatorTimeScale: (
    instanceId: string
  ) => (timeScale: ITimeScaleApi<Time>) => void;
  onLoadMoreData: () => void;
  onRemoveIndicator: (instanceId: string) => void;
  onToggleVisibility: (instanceId: string) => void;

  // Sync
  mainTimeScale: ITimeScaleApi<Time> | null;

  assetId?: number;
  symbol?: string;
  assetClass?: string;
  timeframe?: number;
  candleDates?: Map<number, string>;
  currentPrice?: number;
  optionsOpen?: boolean;
  onToggleOptions?: () => void;
}

const GraphPanelLayout: React.FC<GraphPanelLayoutProps> = ({
  seriesData,
  volumeData,
  showVolume,
  isDarkMode,
  isLoadingMore,
  hasMoreData,
  isReplayEnabled,
  replayStep,
  overlayIndicators,
  panelIndicators,
  setMainChartTimeScale,
  setIndicatorTimeScale,
  onLoadMoreData,
  onRemoveIndicator,
  onToggleVisibility,
  mainTimeScale,
  assetId,
  symbol,
  assetClass,
  timeframe = 0,
  candleDates,
  currentPrice,
  optionsOpen = false,
  onToggleOptions,
}) => {
  const isMobile = useIsMobile();

  // Daily post counts (daily stock chart only)
  const postCounts = usePostCounts(
    symbol,
    isPostCountsEnabled(timeframe, assetClass, symbol)
  );
  const candleTimes = useMemo(() => seriesData.map(p => p.time), [seriesData]);
  const showPostCounts = postCounts.status !== 'hidden';
  // Calculate panel sizes
  const hasPanelIndicators = panelIndicators.length > 0;
  const lowerPanels = panelIndicators.length + (showPostCounts ? 1 : 0);
  const mainChartSize = hasPanelIndicators || showPostCounts ? 70 : 100;
  const indicatorSize =
    lowerPanels > 0 ? Math.floor((100 - mainChartSize) / lowerPanels) : 0;

  return (
    <ResizablePanelGroup
      key={`${optionsOpen ? 'options-open' : 'options-closed'}-${
        isMobile ? 'mobile' : 'desktop'
      }`}
      direction={isMobile ? 'vertical' : 'horizontal'}
      className="min-h-0 flex-1 overflow-hidden bg-background"
    >
      <ResizablePanel
        defaultSize={optionsOpen ? (isMobile ? 62 : 72) : 100}
        minSize={isMobile ? 30 : 45}
        className="min-w-0"
      >
        <ResizablePanelGroup direction="vertical">
          {/* Main Chart with Volume Overlay */}
          <ResizablePanel defaultSize={mainChartSize} minSize={30}>
            <div className="relative h-full">
              <PriceChartPanel
                seriesData={seriesData}
                volumeData={volumeData}
                showVolume={showVolume}
                mode={isDarkMode}
                setTimeScale={setMainChartTimeScale}
                overlayIndicators={overlayIndicators}
                onLoadMoreData={onLoadMoreData}
                isLoadingMore={isLoadingMore}
                hasMoreData={hasMoreData}
                isReplayEnabled={isReplayEnabled}
                replayStep={replayStep}
              />
            </div>
            {isLoadingMore && (
              <div className="flex items-center justify-center py-1.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground animate-pulse">
                Loading more…
              </div>
            )}
          </ResizablePanel>

          {/* Dynamic Indicator Panels */}
          {panelIndicators.map(indicator => (
            <React.Fragment key={indicator.instance.instanceId}>
              <ResizableHandle
                className="p-0 bg-border/80 transition-colors hover:bg-foreground/40"
                withHandle
              />
              <ResizablePanel defaultSize={indicatorSize} minSize={10}>
                <IndicatorPanel
                  indicator={indicator}
                  isDarkMode={isDarkMode}
                  setTimeScale={setIndicatorTimeScale(
                    indicator.instance.instanceId
                  )}
                  mainTimeScale={mainTimeScale}
                  onRemove={onRemoveIndicator}
                  onToggleVisibility={onToggleVisibility}
                />
              </ResizablePanel>
            </React.Fragment>
          ))}

          {/* Daily post counts */}
          {showPostCounts && (
            <>
              <ResizableHandle
                className="p-0 bg-border/80 transition-colors hover:bg-foreground/40"
                withHandle
              />
              <ResizablePanel defaultSize={indicatorSize} minSize={8}>
                {postCounts.status === 'ready' ? (
                  <PostCountsPanel
                    candleTimes={candleTimes}
                    dateByTime={candleDates ?? EMPTY_DATES}
                    series={postCounts.data.series}
                    isDarkMode={isDarkMode}
                    mainTimeScale={mainTimeScale}
                  />
                ) : (
                  <PostCountsEmpty message={postCounts.message} />
                )}
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </ResizablePanel>

      {optionsOpen && assetId && symbol && (
        <>
          <ResizableHandle
            withHandle
            className="bg-border/80 transition-colors hover:bg-foreground/40"
          />
          <ResizablePanel
            defaultSize={isMobile ? 38 : 28}
            minSize={isMobile ? 20 : 22}
            maxSize={isMobile ? 70 : 50}
            className="min-h-0 min-w-0"
          >
            <OptionsChainPanel
              assetId={assetId}
              symbol={symbol}
              currentPrice={currentPrice}
              isDarkMode={isDarkMode}
              isMobile={isMobile}
              onClose={onToggleOptions}
            />
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  );
};

export default GraphPanelLayout;
