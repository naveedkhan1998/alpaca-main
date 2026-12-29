import { describe, expect, it } from 'vitest';
import type { Time } from 'lightweight-charts';
import { formatDate } from '@/lib/functions';
import {
  alignPostCounts,
  buildCandleDateMap,
  hasBars,
  isPostCountsEnabled,
  postCountsMessage,
} from '../postCounts';

// Daily candles are stored at 00:00 UTC. The chart shows them shifted to
// US Eastern, so the chart time is on the evening of the previous day.
const candle = (isoDay: string) => ({ timestamp: `${isoDay}T00:00:00+00:00` });
const chartTime = (isoDay: string) => formatDate(`${isoDay}T00:00:00+00:00`);

describe('buildCandleDateMap', () => {
  it('maps chart time to the UTC date of the candle', () => {
    const map = buildCandleDateMap([
      candle('2026-01-12'),
      candle('2026-07-13'),
    ]);
    expect(map.get(chartTime('2026-01-12'))).toBe('2026-01-12');
    expect(map.get(chartTime('2026-07-13'))).toBe('2026-07-13');
  });

  it('skips candles with an invalid timestamp', () => {
    expect(buildCandleDateMap([{ timestamp: 'nope' }]).size).toBe(0);
  });
});

describe('alignPostCounts', () => {
  const days = ['2026-01-12', '2026-01-13', '2026-01-14'];
  const times = days.map(chartTime) as Time[];
  const dates = buildCandleDateMap(days.map(candle));

  it('gives every candle a point and matches counts by UTC date', () => {
    const data = alignPostCounts(times, dates, [
      { date: '2026-01-12', value: 20 },
      { date: '2026-01-14', value: 40 },
    ]);
    expect(data).toEqual([
      { time: times[0], value: 20 },
      { time: times[1] },
      { time: times[2], value: 40 },
    ]);
  });

  it('keeps null as an empty point, not as a zero bar', () => {
    const data = alignPostCounts(times, dates, [
      { date: '2026-01-12', value: null },
      { date: '2026-01-13', value: 0 },
    ]);
    expect(data).toEqual([
      { time: times[0] },
      { time: times[1], value: 0 },
      { time: times[2] },
    ]);
  });

  it('skips counts for days without a candle', () => {
    // 2026-01-17 has a count but no candle (for example a weekend)
    const data = alignPostCounts(times, dates, [
      { date: '2026-01-17', value: 99 },
    ]);
    expect(hasBars(data)).toBe(false);
  });

  it('draws a delayed 7 day series and leaves the newest candles empty', () => {
    // Today is 2026-01-15. Candles run up to yesterday, the counts cover
    // 7 days ending the day before yesterday, weekend included.
    const candleDays = ['08', '09', '12', '13', '14'].map(d => `2026-01-${d}`);
    const candleTimes = candleDays.map(chartTime) as Time[];
    const series = [7, 8, 9, 10, 11, 12, 13].map(day => ({
      date: `2026-01-${String(day).padStart(2, '0')}`,
      value: day,
    }));

    const data = alignPostCounts(
      candleTimes,
      buildCandleDateMap(candleDays.map(candle)),
      series
    );

    expect(data).toEqual([
      { time: candleTimes[0], value: 8 },
      { time: candleTimes[1], value: 9 },
      { time: candleTimes[2], value: 12 },
      { time: candleTimes[3], value: 13 },
      { time: candleTimes[4] },
    ]);
    expect(hasBars(data)).toBe(true);
  });

  it('handles empty input', () => {
    expect(alignPostCounts([], new Map(), [])).toEqual([]);
  });
});

describe('isPostCountsEnabled', () => {
  it('is on only for daily stock charts', () => {
    expect(isPostCountsEnabled(1440, 'us_equity', 'AAPL')).toBe(true);
    expect(isPostCountsEnabled(60, 'us_equity', 'AAPL')).toBe(false);
    expect(isPostCountsEnabled(1, 'us_equity', 'AAPL')).toBe(false);
    expect(isPostCountsEnabled(1440, 'crypto', 'BTC/USD')).toBe(false);
    expect(isPostCountsEnabled(1440, 'us_equity', undefined)).toBe(false);
  });
});

describe('postCountsMessage', () => {
  it('says why the counts are missing', () => {
    expect(postCountsMessage('invalid_key')).toContain('was not accepted');
    expect(postCountsMessage('days_not_allowed')).toContain('7 or fewer');
    expect(postCountsMessage('rate_limited')).toContain('no requests left');
    expect(postCountsMessage('unknown_asset')).toBe('Posts per day: no data');
  });
});
