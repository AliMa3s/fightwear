/**
 * Tiny change-notification bus so the UI refreshes after data changes
 * (also across browser tabs via the "storage" event).
 * With Supabase this can be replaced by realtime subscriptions.
 */

export type DataTopic = 'products' | 'users' | 'orders' | 'cart' | 'session' | 'admin' | 'payments' | 'sizeTables' | 'contact';

const TOPICS: DataTopic[] = ['products', 'users', 'orders', 'cart', 'session', 'admin', 'payments', 'sizeTables', 'contact'];

const listeners = new Map<DataTopic, Set<() => void>>(TOPICS.map((topic) => [topic, new Set()]));
const versions = new Map<DataTopic, number>(TOPICS.map((topic) => [topic, 0]));

export function notify(...topics: DataTopic[]): void {
  for (const topic of topics) {
    versions.set(topic, (versions.get(topic) ?? 0) + 1);
    listeners.get(topic)?.forEach((listener) => listener());
  }
}

export function notifyAll(): void {
  notify(...TOPICS);
}

export function getVersion(topic: DataTopic): number {
  return versions.get(topic) ?? 0;
}

let storageListenerInstalled = false;
let keyToTopic: (key: string) => DataTopic | 'all' | null = () => null;

/** Registered by the storage module (avoids a circular import). */
export function setStorageKeyResolver(resolver: (key: string) => DataTopic | 'all' | null): void {
  keyToTopic = resolver;
}

function installStorageListener() {
  if (storageListenerInstalled || typeof window === 'undefined') return;
  storageListenerInstalled = true;
  window.addEventListener('storage', (event) => {
    if (event.storageArea && event.storageArea !== window.localStorage) return;
    const topic = event.key === null ? 'all' : keyToTopic(event.key);
    if (topic === 'all') notifyAll();
    else if (topic) notify(topic);
  });
}

export function subscribe(topic: DataTopic, listener: () => void): () => void {
  installStorageListener();
  const set = listeners.get(topic)!;
  set.add(listener);
  return () => {
    set.delete(listener);
  };
}
