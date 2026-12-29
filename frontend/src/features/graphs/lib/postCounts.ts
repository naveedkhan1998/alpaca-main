/**
 * Helpers for the daily post counts indicator.
 *
 * The backend returns one value per UTC day. Daily candles are stored on UTC
 * day buckets, and the price chart shifts their time to US Eastern for
 * display. The counts are matched to candles by the UTC date of the candle,
 * not by the shifted chart time.
 * Days without a candle (weekends, holidays) have no slot and are skipped.
 */
import type { Time, WhitespaceData } from 'lightweight-charts';
import { formatDate } from '@/lib/functions';
import type { Candle } from '@/types/common-types';

export interface PostCountPoint {
  date: string; // YYYY-MM-DD
  value: number | null; // null is a missing value, not zero
}

export interface PostCountsResponse {
  available: boolean;
  reason: string;
  symbol: string;
  unit: string | null;
  last_full_date: string | null;
  series: PostCountPoint[];
}

export interface PostCountBar {
  time: Time;
  value: number;
}

export type PostCountData = PostCountBar | WhitespaceData<Time>;

const REASON_MESSAGES: Record<string, string> = {
  invalid_key: 'AssetFeed: this key was not accepted, check ASSETFEED_API_KEY',
  days_not_allowed:
    'AssetFeed: this key does not include that many days, set ASSETFEED_DAYS to 7 or fewer',
  rate_limited: 'AssetFeed: this key has no requests left for now',
  key_refused: 'AssetFeed: this key cannot be used for this request',
};

/** Text shown in the panel when the backend could not return counts. */
export function postCountsMessage(reason: string): string {
  return REASON_MESSAGES[reason] ?? 'Posts per day: no data';
}

/** The daily chart is the only interval that shows the indicator. */
export const DAILY_TIMEFRAME = 1440;

export function isPostCountsEnabled(
  timeframe: number,
  assetClass: string | undefined,
  symbol: string | undefined
): boolean {
  return (
    timeframe === DAILY_TIMEFRAME && assetClass === 'us_equity' && !!symbol
  );
}

/** Map from chart time (as used by the price chart) to the candle UTC date. */
export function buildCandleDateMap(
  candles: Pick<Candle, 'timestamp'>[]
): Map<number, string> {
  const map = new Map<number, string>();
  for (const candle of candles) {
    const parsed = new Date(candle.timestamp);
    if (Number.isNaN(parsed.getTime())) continue;
    map.set(formatDate(candle.timestamp), parsed.toISOString().slice(0, 10));
  }
  return map;
}

/**
 * Build the histogram data for the candle times of the price chart.
 * Every candle time gets a point so both charts share the same time axis.
 * A candle without a count (missing or null) gets an empty point.
 */
export function alignPostCounts(
  candleTimes: Time[],
  dateByTime: Map<number, string>,
  series: PostCountPoint[]
): PostCountData[] {
  const byDate = new Map<string, number>();
  for (const point of series) {
    if (typeof point.value === 'number') byDate.set(point.date, point.value);
  }
  return candleTimes.map(time => {
    const date = typeof time === 'number' ? dateByTime.get(time) : undefined;
    const value = date ? byDate.get(date) : undefined;
    return value === undefined ? { time } : { time, value };
  });
}

export function hasBars(data: PostCountData[]): boolean {
  return data.some(point => 'value' in point);
}
