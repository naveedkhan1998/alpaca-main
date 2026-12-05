import {
  CrosshairMode,
  type DeepPartial,
  type ChartOptions,
} from 'lightweight-charts';

export function getBaseChartOptions(mode: boolean): DeepPartial<ChartOptions> {
  return {
    layout: {
      textColor: mode ? 'hsl(0, 0%, 62%)' : 'hsl(0, 0%, 36%)',
      background: { color: 'transparent' },
      fontSize: 11,
      fontFamily:
        "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    },
    timeScale: {
      timeVisible: true,
      secondsVisible: false,
      borderColor: mode ? 'hsl(0, 0%, 14%)' : 'hsl(0, 0%, 88%)',
    },
    rightPriceScale: {
      borderColor: mode ? 'hsl(0, 0%, 14%)' : 'hsl(0, 0%, 88%)',
      scaleMargins: { top: 0.05, bottom: 0.05 },
    },
    crosshair: {
      mode: CrosshairMode.Normal,
      vertLine: {
        width: 1,
        color: mode ? 'hsl(0, 0%, 42%)' : 'hsl(0, 0%, 55%)',
        style: 2,
      },
      horzLine: {
        visible: true,
        labelVisible: true,
        color: mode ? 'hsl(0, 0%, 42%)' : 'hsl(0, 0%, 55%)',
        width: 1,
        style: 2,
      },
    },
    grid: {
      vertLines: {
        color: mode ? 'hsl(0, 0%, 9%)' : 'hsl(0, 0%, 94%)',
        style: 1,
      },
      horzLines: {
        color: mode ? 'hsl(0, 0%, 9%)' : 'hsl(0, 0%, 94%)',
        style: 1,
      },
    },
    handleScroll: true,
    handleScale: true,
  };
}
