import { useAppSelector } from 'src/app/hooks';
import { getCurrentToken } from 'src/features/auth/authSlice';
import { baseApi } from '@/api/baseApi';
import { postCountsMessage, type PostCountsResponse } from '../lib/postCounts';

const postCountsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getPostCounts: builder.query<PostCountsResponse, string>({
      query: symbol => ({
        url: 'core/post-counts/',
        method: 'GET',
        params: { symbol },
      }),
    }),
  }),
});

export const { useGetPostCountsQuery } = postCountsApi;

export type PostCountsState =
  | { status: 'hidden' }
  | { status: 'no-data'; message: string }
  | { status: 'ready'; data: PostCountsResponse };

/**
 * Loads daily post counts for a symbol.
 *
 * The indicator is for signed-in users: guests make no request at all. It also
 * stays hidden while loading, on request errors and when the server has no key.
 * When the server could not return counts it shows a short message that says
 * why.
 */
export function usePostCounts(
  symbol: string | undefined,
  enabled: boolean
): PostCountsState {
  const signedIn = Boolean(useAppSelector(getCurrentToken));
  const active = enabled && signedIn && Boolean(symbol);
  const { data } = useGetPostCountsQuery(symbol ?? '', { skip: !active });

  if (!active || !data) return { status: 'hidden' };
  if (!data.available) {
    // No key configured: the indicator is switched off.
    return data.reason === 'not_configured'
      ? { status: 'hidden' }
      : { status: 'no-data', message: postCountsMessage(data.reason) };
  }
  return { status: 'ready', data };
}
