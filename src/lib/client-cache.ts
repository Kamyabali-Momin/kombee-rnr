// Lightweight in-memory stale-while-revalidate (SWR) cache for instant tab switches.
const cache = new Map<string, unknown>();

export function getCached<T = unknown>(key: string): T | undefined {
  return cache.get(key) as T | undefined;
}

export function setCached<T = unknown>(key: string, data: T): void {
  cache.set(key, data);
}

export async function cachedFetch<T = unknown>(url: string): Promise<T> {
  const res = await fetch(url);
  const data = (await res.json()) as T;
  if (res.ok) {
    cache.set(url, data);
  }
  return data;
}
