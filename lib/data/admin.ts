/**
 * Admin session — DEMO ONLY.
 * The username/password "admin"/"admin" is hard-coded for the prototype.
 * Real authentication (Supabase Auth with an admin role) comes with the backend.
 */
import { notify } from './events';
import { KEYS, readJSON, removeKey, writeJSON } from './storage';

const DEMO_ADMIN = { username: 'admin', password: 'admin' };

export async function adminLogin(username: string, password: string): Promise<boolean> {
  const ok = username.trim().toLowerCase() === DEMO_ADMIN.username && password === DEMO_ADMIN.password;
  if (ok) {
    writeJSON(KEYS.adminSession, { at: new Date().toISOString() });
    notify('admin');
  }
  return ok;
}

export async function adminLogout(): Promise<void> {
  removeKey(KEYS.adminSession);
  notify('admin');
}

export async function isAdminLoggedIn(): Promise<boolean> {
  return readJSON<{ at: string } | null>(KEYS.adminSession, null) !== null;
}
