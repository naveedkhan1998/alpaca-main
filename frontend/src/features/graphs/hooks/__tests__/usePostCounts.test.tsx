import { configureStore } from '@reduxjs/toolkit';
import { renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { baseApi } from '@/api/baseApi';
import { authSlice, setCredentials } from 'src/features/auth/authSlice';
import { usePostCounts } from '../usePostCounts';

const answer = {
  available: true,
  reason: 'ok',
  symbol: 'TEST',
  unit: 'mentions per day',
  last_full_date: '2026-01-13',
  series: [{ date: '2026-01-13', value: 40 }],
};

function setup(token?: string) {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>(
    async () =>
      new Response(JSON.stringify(answer), {
        headers: { 'Content-Type': 'application/json' },
      })
  );
  vi.stubGlobal('fetch', fetchMock);

  const store = configureStore({
    reducer: {
      auth: authSlice.reducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: getDefault => getDefault().concat(baseApi.middleware),
  });
  if (token) store.dispatch(setCredentials({ access: token }));

  const view = renderHook(() => usePostCounts('TEST', true), {
    wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
  });
  return { ...view, fetchMock };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('usePostCounts', () => {
  it('makes no request and stays hidden when signed out', async () => {
    const { result, fetchMock } = setup();
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(result.current.status).toBe('hidden');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the counts for a signed-in user', async () => {
    const { result, fetchMock } = setup('test-token');
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0].url).toContain(
      'core/post-counts/?symbol=TEST'
    );
  });
});
