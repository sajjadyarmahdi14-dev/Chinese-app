import type { CharacterJson } from 'hanzi-writer';
import { db } from '../db/storage';

const memoryCache = new Map<string, CharacterJson>();

export async function loadHanziStrokeData(char: string): Promise<CharacterJson> {
  const cleanChar = char.trim().charAt(0);
  if (!cleanChar) {
    throw new Error('No character provided');
  }

  const memHit = memoryCache.get(cleanChar);
  if (memHit) return memHit;

  // 1. Check IndexedDB offline stroke cache
  try {
    const idbHit = await db.hanziStrokeCache.get(cleanChar);
    if (idbHit?.data) {
      const data = idbHit.data as CharacterJson;
      memoryCache.set(cleanChar, data);
      return data;
    }
  } catch {
    // Continue to local bundle fetch
  }

  // 2. Check precached local PWA asset (respecting Vite BASE_URL e.g. /Chinese-app/ on GitHub Pages)
  try {
    const baseUrl = import.meta.env.BASE_URL || '/';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const localRes = await fetch(`${normalizedBase}hanzi-data/${encodeURIComponent(cleanChar)}.json`);
    if (localRes.ok) {
      const contentType = localRes.headers.get('content-type') || '';
      if (contentType.includes('json') || contentType === '') {
        const data = (await localRes.json()) as CharacterJson;
        if (data && Array.isArray(data.strokes)) {
          memoryCache.set(cleanChar, data);
          void db.hanziStrokeCache.put({ char: cleanChar, data, cachedAt: Date.now() }).catch(() => {});
          return data;
        }
      }
    }
  } catch {
    // Continue to CDN fallback if online
  }

  // 3. Fallback to jsDelivr CDN when online for arbitrary characters outside base corpus
  const cdnUrl = `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(cleanChar)}.json`;
  const cdnRes = await fetch(cdnUrl);
  if (!cdnRes.ok) {
    throw new Error(`Stroke data unavailable offline for “${cleanChar}”.`);
  }
  const data = (await cdnRes.json()) as CharacterJson;
  memoryCache.set(cleanChar, data);
  void db.hanziStrokeCache.put({ char: cleanChar, data, cachedAt: Date.now() }).catch(() => {});
  return data;
}
