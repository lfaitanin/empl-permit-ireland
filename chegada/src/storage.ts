/**
 * Profile lives in this browser until a backend is connected.
 * No account and no API. Passport scans and portal credentials are not stored.
 */

import {
  freeStatusOnly,
  toAnswers,
  type Answers,
  type StepStatus,
} from './model';

const STORAGE_KEY = 'chegada-espanha';

export interface Profile {
  version: 1;
  answers: Answers;
  status: Record<string, StepStatus>;
  updatedAt: string;
}

const listeners = new Set<() => void>();

/** In-memory copy after a write, including when the browser refuses storage. */
let override: Profile | null | undefined;
let cachedRaw: string | null | undefined;
let cachedProfile: Profile | null = null;

function emit() {
  for (const listener of listeners) listener();
}

export function parseProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  if (data.version !== 1) return null;
  const answers = toAnswers(data.answers);
  if (!answers) return null;
  const updatedAt = typeof data.updatedAt === 'string' ? data.updatedAt : '';
  if (!updatedAt) return null;

  const status: Record<string, StepStatus> = {};
  if (data.status && typeof data.status === 'object') {
    Object.assign(status, freeStatusOnly(data.status as Record<string, StepStatus>));
  }

  return { version: 1, answers, status, updatedAt };
}

function profileFromStorage(): Profile | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw === cachedRaw) return cachedProfile;
  cachedRaw = raw;
  if (!raw) {
    cachedProfile = null;
    return null;
  }
  try {
    cachedProfile = parseProfile(JSON.parse(raw) as unknown);
  } catch {
    cachedProfile = null;
  }
  return cachedProfile;
}

export function subscribeProfile(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Stable snapshot for useSyncExternalStore. Null during prerender and hydration. */
export function getServerProfileSnapshot(): Profile | null {
  return null;
}

export function getProfileSnapshot(): Profile | null {
  if (override !== undefined) return override;
  return profileFromStorage();
}

export function saveProfile(profile: Profile): boolean {
  const stored: Profile = { ...profile, status: freeStatusOnly(profile.status) };
  override = stored;
  let saved = true;
  try {
    const raw = JSON.stringify(stored);
    localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedProfile = stored;
  } catch {
    saved = false;
  }
  emit();
  return saved;
}

export function clearProfile(): void {
  override = null;
  cachedRaw = null;
  cachedProfile = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked. The snapshot is already cleared.
  }
  emit();
}
