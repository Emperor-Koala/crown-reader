import type {
  InfiniteData,
  UseInfiniteQueryOptions,
  UseInfiniteQueryResult,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetch as expoFetch, FetchRequestInit } from 'expo/fetch';
import { useServerStore } from './store';
import { Platform } from 'react-native';

export async function fetch(url: string | Request, options?: FetchRequestInit): Promise<Response> {
  const store = useServerStore.getState();

  // Get the selected server
  if (!store.selectedServer) {
    throw new Error('No server selected');
  }

  const server = store.availableServers[store.selectedServer];
  if (!server) {
    throw new Error('Selected server not found in availableServers');
  }

  // Build the full URL
  const baseUrl = server.baseUrl.replace(/\/$/, ''); // Remove trailing slash
  const pathUrl = typeof url === 'string' ? url : url.toString();
  const fullUrl = pathUrl.startsWith('http') ? pathUrl : `${baseUrl}${pathUrl}`;

  // Prepare headers
  const headers = new Headers(options?.headers || {});

  // Add Authorization header if not present
  if (!headers.has('Authorization')) {
    const credentials = `${server.email}:${server.password}`;
    const encoded = btoa(credentials);
    headers.set('Authorization', `Basic ${encoded}`);
  }

  // Always assume json if not explicitly set
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Omit credentials if not explicitly set
  if (options && options.credentials === undefined) {
    options.credentials = 'omit';
  }

  // Workaround hanging authentication issues on iOS
  if (options && Platform.OS === 'ios' && !options.signal) {
    const abortController = new AbortController();
    options.signal = abortController.signal;
    setTimeout(() => abortController.abort(), 8000);
  }

  // Call expo/fetch with merged options
  return expoFetch(fullUrl, {
    ...options,
    headers,
  });
}

export function useApiQuery<TQueryFnData = unknown, TError = unknown, TData = TQueryFnData>(
  options: UseQueryOptions<TQueryFnData, TError, TData>
): UseQueryResult<TData, TError> {
  const selectedServer = useServerStore((state) => state.selectedServer);

  // Prepend the selected server key to the query key
  const queryKey = selectedServer ? [selectedServer, ...options.queryKey] : options.queryKey;

  return useQuery({
    ...options,
    queryKey,
  });
}
export function useApiInfiniteQuery<
  TQueryFnData = unknown,
  TError = unknown,
  TData = InfiniteData<TQueryFnData>,
>(
  options: UseInfiniteQueryOptions<TQueryFnData, TError, TData>
): UseInfiniteQueryResult<TData, TError> {
  const selectedServer = useServerStore((state) => state.selectedServer);

  // Prepend the selected server key to the query key
  const queryKey = selectedServer ? [selectedServer, ...options.queryKey] : options.queryKey;

  return useInfiniteQuery({
    ...options,
    queryKey,
  });
}
