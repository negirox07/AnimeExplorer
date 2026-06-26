import { JikanAnime } from '../types';

interface CacheItem<T> {
  data: T;
  timestamp: number;
}

const CACHE_PREFIX = 'anime_explorer_cache_';
const DEFAULT_EXPIRY = 10 * 60 * 1000; // 10 minutes cache

export const cache = {
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(CACHE_PREFIX + key);
      if (!item) return null;
      const parsed = JSON.parse(item) as CacheItem<T>;
      // If the cache is expired, we still keep it as offline fallback but return null for online freshness checks
      return parsed.data;
    } catch (e) {
      console.error('Error reading from cache', e);
      return null;
    }
  },

  set<T>(key: string, data: T): void {
    try {
      const item: CacheItem<T> = {
        data,
        timestamp: Date.now(),
      };
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(item));
    } catch (e) {
      // If quota exceeded, clean old caches
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        this.clearOldCaches();
        try {
          const item: CacheItem<T> = { data, timestamp: Date.now() };
          localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(item));
        } catch (_) {}
      }
    }
  },

  isExpired(key: string, maxAgeMs: number = DEFAULT_EXPIRY): boolean {
    try {
      const item = localStorage.getItem(CACHE_PREFIX + key);
      if (!item) return true;
      const parsed = JSON.parse(item) as CacheItem<any>;
      return Date.now() - parsed.timestamp > maxAgeMs;
    } catch {
      return true;
    }
  },

  clearOldCaches(): void {
    try {
      const keys = Object.keys(localStorage);
      const cacheKeys = keys.filter(k => k.startsWith(CACHE_PREFIX));
      // Delete 50% oldest caches
      const parsedItems = cacheKeys.map(k => {
        try {
          const parsed = JSON.parse(localStorage.getItem(k) || '') as CacheItem<any>;
          return { key: k, timestamp: parsed.timestamp };
        } catch {
          return { key: k, timestamp: 0 };
        }
      });
      parsedItems.sort((a, b) => a.timestamp - b.timestamp);
      const itemsToDelete = parsedItems.slice(0, Math.ceil(parsedItems.length / 2));
      itemsToDelete.forEach(item => localStorage.removeItem(item.key));
    } catch (e) {
      console.error('Failed to clear old caches', e);
    }
  },

  getAllCachedAnime(): JikanAnime[] {
    try {
      const animeList: JikanAnime[] = [];
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(CACHE_PREFIX) && (key.includes('/anime/') || key.includes('anime_details_'))) {
          try {
            const parsed = JSON.parse(localStorage.getItem(key) || '') as CacheItem<any>;
            // If it's single anime object, collect it
            if (parsed.data && parsed.data.mal_id) {
              animeList.push(parsed.data);
            }
          } catch {}
        }
      });
      return animeList;
    } catch {
      return [];
    }
  }
};

// Queue mechanism to prevent overlapping requests (helps bypass Jikan's 3reqs/sec limit)
let requestQueue: Promise<any> = Promise.resolve();

export async function fetchWithRateLimit<T>(url: string, retries = 2): Promise<T> {
  // Wrap in queue
  return new Promise((resolve, reject) => {
    requestQueue = requestQueue
      .then(async () => {
        for (let attempt = 0; attempt <= retries; attempt++) {
          try {
            const response = await fetch(url);
            
            if (response.status === 429) {
              // Rate limited - wait 1 second and retry
              await new Promise(r => setTimeout(r, 1000 + Math.random() * 500));
              continue;
            }

            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }

            const json = await response.json();
            return json.data as T;
          } catch (error) {
            if (attempt === retries) {
              throw error;
            }
            await new Promise(r => setTimeout(r, 800));
          }
        }
        throw new Error('Failed to fetch after multiple retries');
      })
      .then(resolve)
      .catch(reject);
  });
}

export async function fetchJikan<T>(endpoint: string, forceRefresh = false): Promise<T> {
  const cacheKey = endpoint.replace(/[^a-zA-Z0-9]/g, '_');
  const isOnline = navigator.onLine;

  if (!isOnline) {
    const cachedData = cache.get<T>(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    throw new Error('offline_no_cache');
  }

  // If online, check cache expiration unless forceRefresh
  if (!forceRefresh && !cache.isExpired(cacheKey)) {
    const cachedData = cache.get<T>(cacheKey);
    if (cachedData) {
      return cachedData;
    }
  }

  const url = `https://api.jikan.moe/v4${endpoint}`;
  try {
    const data = await fetchWithRateLimit<T>(url);
    cache.set(cacheKey, data);
    return data;
  } catch (err) {
    // If request fails (e.g. rate limit, or internet drops mid-request), fall back to expired cache
    const fallback = cache.get<T>(cacheKey);
    if (fallback) {
      console.warn('Network request failed, returning expired cached version', err);
      return fallback;
    }
    throw err;
  }
}
