/**
 * Photo store for images uploaded in the admin.
 * Demo: IndexedDB (localStorage is far too small for images).
 * Later: a Supabase Storage bucket with the same functions.
 */
import { randomId } from '@/lib/utils';

const DB_NAME = 'fastgear-demo';
const DB_VERSION = 1;
const STORE = 'photos';

export interface StoredPhoto {
  id: string;
  full: Blob;
  thumb: Blob;
  createdAt: string;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('IndexedDB is niet beschikbaar'));
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) {
          request.result.createObjectStore(STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        dbPromise = null;
        reject(request.error);
      };
    });
  }
  return dbPromise;
}

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest | void): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = action(tx.objectStore(STORE));
        tx.oncomplete = () => resolve((request ? request.result : undefined) as T);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

export async function savePhoto(full: Blob, thumb: Blob): Promise<string> {
  const photo: StoredPhoto = { id: randomId('photo'), full, thumb, createdAt: new Date().toISOString() };
  await run('readwrite', (store) => store.put(photo));
  return photo.id;
}

export async function getPhoto(id: string): Promise<StoredPhoto | null> {
  const photo = await run<StoredPhoto | undefined>('readonly', (store) => store.get(id));
  return photo ?? null;
}

const urlCache = new Map<string, Promise<{ full: string; thumb: string } | null>>();

/** Object URLs for an uploaded photo (cached for the lifetime of the page). */
export function getPhotoUrls(id: string): Promise<{ full: string; thumb: string } | null> {
  let cached = urlCache.get(id);
  if (!cached) {
    cached = getPhoto(id)
      .then((photo) =>
        photo ? { full: URL.createObjectURL(photo.full), thumb: URL.createObjectURL(photo.thumb) } : null,
      )
      .catch(() => null);
    urlCache.set(id, cached);
  }
  return cached;
}

export async function deletePhotos(ids: string[]): Promise<void> {
  if (!ids.length) return;
  try {
    await run('readwrite', (store) => {
      ids.forEach((id) => store.delete(id));
    });
  } catch {
    // Photo cleanup is best effort in the demo.
  }
  ids.forEach((id) => {
    urlCache.get(id)?.then((urls) => {
      if (urls) {
        URL.revokeObjectURL(urls.full);
        URL.revokeObjectURL(urls.thumb);
      }
    });
    urlCache.delete(id);
  });
}

export async function clearPhotos(): Promise<void> {
  try {
    await run('readwrite', (store) => store.clear());
  } catch {
    // ignore
  }
  urlCache.clear();
}
