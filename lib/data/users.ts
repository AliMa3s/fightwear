/**
 * Customer accounts (demo implementation on localStorage).
 * Later: Supabase Auth (incl. Google / Microsoft) + a "profiles" table.
 */
import { hashPassword, isCryptoAvailable, verifyPassword } from '@/lib/crypto';
import type { CustomerType, User } from '@/lib/types';
import { isValidEmail, randomId } from '@/lib/utils';
import { notify } from './events';
import { ensureSeeded, KEYS, readJSON, removeKey, writeJSON } from './storage';

/** What is stored in the demo "database". Never leaves this module with the hash. */
export interface StoredUser extends User {
  passwordHash: string;
}

interface Session {
  userId: string;
  createdAt: string;
}

export type AuthErrorCode = 'email_taken' | 'invalid_credentials' | 'insecure_context' | 'invalid_input' | 'not_found';

export class AuthError extends Error {
  constructor(public code: AuthErrorCode) {
    super(code);
    this.name = 'AuthError';
  }
}

function readUsers(): StoredUser[] {
  ensureSeeded();
  return readJSON<StoredUser[]>(KEYS.users, []);
}

function writeUsers(users: StoredUser[]) {
  writeJSON(KEYS.users, users);
  notify('users');
}

function toPublic(user: StoredUser): User {
  const { passwordHash: _passwordHash, ...rest } = user;
  void _passwordHash;
  return rest;
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

function startSession(userId: string) {
  const session: Session = { userId, createdAt: new Date().toISOString() };
  writeJSON(KEYS.session, session);
  notify('session');
}

export async function registerUser(input: { name: string; email: string; password: string }): Promise<User> {
  if (!isCryptoAvailable()) throw new AuthError('insecure_context');
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  if (!name || !isValidEmail(email) || input.password.length < 8) throw new AuthError('invalid_input');

  const users = readUsers();
  if (users.some((u) => u.email === email)) throw new AuthError('email_taken');

  const user: StoredUser = {
    id: randomId('user'),
    name,
    email,
    phone: '',
    childName: '',
    customerType: 'klant',
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(input.password),
  };
  writeUsers([...users, user]);
  startSession(user.id);
  return toPublic(user);
}

export async function loginUser(emailInput: string, password: string): Promise<User> {
  if (!isCryptoAvailable()) throw new AuthError('insecure_context');
  const email = normalizeEmail(emailInput);
  const user = readUsers().find((u) => u.email === email);
  // Always run the hash so a wrong e-mail takes as long as a wrong password.
  const valid = await verifyPassword(password, user?.passwordHash ?? 'pbkdf2-sha256$100000$AAAA$AAAA');
  if (!user || !valid) throw new AuthError('invalid_credentials');
  startSession(user.id);
  return toPublic(user);
}

export async function logoutUser(): Promise<void> {
  removeKey(KEYS.session);
  notify('session');
}

export async function getCurrentUser(): Promise<User | null> {
  const session = readJSON<Session | null>(KEYS.session, null);
  if (!session) return null;
  const user = readUsers().find((u) => u.id === session.userId);
  return user ? toPublic(user) : null;
}

export async function updateProfile(
  userId: string,
  patch: Partial<Pick<User, 'name' | 'email' | 'phone' | 'childName'>>,
): Promise<User> {
  const users = readUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) throw new AuthError('not_found');

  if (patch.email !== undefined) {
    const email = normalizeEmail(patch.email);
    if (!isValidEmail(email)) throw new AuthError('invalid_input');
    if (users.some((u) => u.email === email && u.id !== userId)) throw new AuthError('email_taken');
    user.email = email;
  }
  if (patch.name !== undefined) {
    if (!patch.name.trim()) throw new AuthError('invalid_input');
    user.name = patch.name.trim();
  }
  if (patch.phone !== undefined) user.phone = patch.phone.trim();
  if (patch.childName !== undefined) user.childName = patch.childName.trim();
  writeUsers(users);
  return toPublic(user);
}

/** Admin: all registered customers, newest first. */
export async function getUsers(): Promise<User[]> {
  return readUsers()
    .map(toPublic)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Admin only: the customer type decides member / staff prices. */
export async function setCustomerType(userId: string, customerType: CustomerType): Promise<User> {
  const users = readUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) throw new AuthError('not_found');
  user.customerType = customerType;
  writeUsers(users);
  return toPublic(user);
}
