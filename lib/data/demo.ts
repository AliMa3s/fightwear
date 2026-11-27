/**
 * Demo helpers. Not needed once the real backend is connected.
 */
import { notifyAll } from './events';
import { clearPhotos } from './photos';
import { clearAllKeys, ensureSeeded } from './storage';

/** Wipe everything stored by this demo in this browser and load the seed data again. */
export async function resetDemo(): Promise<void> {
  clearAllKeys();
  await clearPhotos();
  ensureSeeded();
  notifyAll();
}
