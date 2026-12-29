/**
 * PostCountsPanel
 *
 * Small panel under the daily candles. One bar per day shows how many posts
 * mentioned the stock. The panel follows the visible range of the main chart.
 */

import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  createChart,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type ITimeScaleApi,
  type MouseEventParams,
  type Time,
} from 'lightweight-charts';
import { getBaseChartOptions } from '../../lib/chartOptions';
import { useResizeObserver } from '../../hooks/useResizeObserver';
import {
  alignPostCounts,
  hasBars,
  type PostCountData,
  type PostCountPoint,
} from '../../lib/postCounts';

interface PostCountsPanelProps {
  /** Times of the candles shown on the price chart */
  candleTimes: Time[];
  /** UTC date of each candle, keyed by chart time */
  dateByTime: Map<number, string>;
  /** Normalized series from the backend */
  series: PostCountPoint[];
  isDarkMode: boolean;
  /** Main chart time scale, used to keep both charts in step */
  mainTimeScale?: ITimeScaleApi<Time> | null;
}

const BAR_COLOR = 'rgba(99, 102, 241, 0.75)';

const getPanelOptions = (isDarkMode: boolean) => {
  const base = getBaseChartOptions(isDarkMode);
  return {
    ...base,
    timeScale: { ...base.timeScale, visible: false },
    rightPriceScale: {
      ...base.rightPriceScale,
      scaleMargins: { top: 0.2, bottom: 0 },
      // Close to the width of the price chart scale, so the bars line up
      minimumWidth: 62,
    },
    grid: {
      vertLines: { ...(base.grid?.vertLines ?? {}), visible: false },
      horzLines: base.grid?.horzLines,
    },
  };
};

export const PostCountsEmpty: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex h-full items-center px-3 font-mono text-[10.5px] text-muted-foreground">
    {message}
  </div>
);

const PostCountsPanel: React.FC<PostCountsPanelProps> = memo(
  ({ candleTimes, dateByTime, series, isDarkMode, mainTimeScale }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
    const [legendValue, setLegendValue] = useState<number | null>(null);
    const [chartReady, setChartReady] = useState(false);

    const data: PostCountData[] = useMemo(
      () => alignPostCounts(candleTimes, dateByTime, series),
      [candleTimes, dateByTime, series]
    );
    const showBars = hasBars(data);

    // Create the chart once
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const chart = createChart(el, getPanelOptions(isDarkMode));
      const histogram = chart.addSeries(HistogramSeries, {
        color: BAR_COLOR,
        priceLineVisible: false,
        lastValueVisible: false,
        priceFormat: { type: 'volume' },
      });
      chartRef.current = chart;
      seriesRef.current = histogram;

      const onCrosshair = (param: MouseEventParams<Time>) => {
        const point = param.seriesData.get(histogram);
        setLegendValue(
          point && 'value' in point && typeof point.value === 'number'
            ? point.value
            : null
        );
      };
      chart.subscribeCrosshairMove(onCrosshair);
      setChartReady(true);

      return () => {
        chart.unsubscribeCrosshairMove(onCrosshair);
        chart.remove();
        chartRef.current = null;
        seriesRef.current = null;
        setChartReady(false);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useResizeObserver(containerRef, rect => {
      chartRef.current?.applyOptions({
        width: rect.width,
        height: rect.height,
      });
    });

    useEffect(() => {
      chartRef.current?.applyOptions(getPanelOptions(isDarkMode));
    }, [isDarkMode]);

    // Data
    useEffect(() => {
      if (!chartReady || !seriesRef.current) return;
      seriesRef.current.setData(data);
    }, [chartReady, data]);

    // Follow the main chart. Both charts have one point per candle time, so
    // the logical range (bar indexes) lines up exactly, even when the main
    // chart shows empty space left of the first candle.
    useEffect(() => {
      if (!chartReady || !mainTimeScale || !chartRef.current) return;
      const follow = () => {
        const range = mainTimeScale.getVisibleLogicalRange();
        if (!range || !chartRef.current) return;
        try {
          chartRef.current.timeScale().setVisibleLogicalRange(range);
        } catch {
          // ignore sync errors
        }
      };
      mainTimeScale.subscribeVisibleLogicalRangeChange(follow);
      follow();
      return () => mainTimeScale.unsubscribeVisibleLogicalRangeChange(follow);
    }, [chartReady, mainTimeScale, data]);

    return (
      <div className="relative h-full w-full" data-testid="post-counts-panel">
        <div
          ref={containerRef}
          className="absolute inset-0"
          aria-label="Posts per day · AssetFeed"
        />
        <div className="pointer-events-none absolute left-3 top-1.5 z-10 flex items-center gap-1.5 font-mono text-[10.5px] tabular-nums">
          <span className="font-bold tracking-tight text-foreground">
            Posts per day · AssetFeed
          </span>
          {legendValue !== null && (
            <span className="font-medium text-foreground">{legendValue}</span>
          )}
          {!showBars && (
            <span className="text-muted-foreground">
              no posts in the loaded range
            </span>
          )}
        </div>
      </div>
    );
  }
);

PostCountsPanel.displayName = 'PostCountsPanel';

export default PostCountsPanel;
