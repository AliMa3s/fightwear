/**
 * Demo helpers. Not needed once the real backend is connected.
 */
import { notifyAll } from './events';
import { clearPhotos } from './photos';
import { clearAllKeys, ensureSeeded, KEYS, readJSON, writeJSON } from './storage';

/** Wipe everything stored by this demo in this browser and load the seed data again. */
export async function resetDemo(): Promise<void> {
  // Keep the admin logged in: resetting from the dashboard shouldn't log you out.
  const adminSession = readJSON<unknown>(KEYS.adminSession, null);
  clearAllKeys();
  if (adminSession) writeJSON(KEYS.adminSession, adminSession);
  await clearPhotos();
  ensureSeeded();
  notifyAll();
}
