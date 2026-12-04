import type { LessonProgress, User } from '../types/qa';

const TOKEN_KEY = 'learning_qa_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string; message?: string }).error || (data as { message?: string }).message || `Error HTTP ${res.status}`);
  }
  return data as T;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  targetLevel?: string;
}): Promise<{ user: User; token: string }> {
  const data = await apiFetch<{ user: User; token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setStoredToken(data.token);
  return data;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<{ user: User; token: string }> {
  const data = await apiFetch<{ user: User; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setStoredToken(data.token);
  return data;
}

export async function logoutUser(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } finally {
    setStoredToken(null);
  }
}

export async function requestPasswordReset(email: string): Promise<{
  ok: boolean;
  sentViaEmail: boolean;
  demoCode?: string;
  message: string;
}> {
  return apiFetch('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function confirmPasswordReset(payload: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  return apiFetch('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const data = await apiFetch<{ user: User }>('/api/auth/me');
    return data.user;
  } catch {
    setStoredToken(null);
    return null;
  }
}

export async function fetchAllProgress(): Promise<LessonProgress[]> {
  const data = await apiFetch<{ items: LessonProgress[] }>('/api/progress');
  return data.items;
}

export async function saveLessonProgress(
  lessonId: string,
  payload: {
    completed?: boolean;
    exerciseCompleted?: boolean;
    quizScore?: number;
    notes?: string;
  }
): Promise<LessonProgress> {
  const data = await apiFetch<{ item: LessonProgress }>(`/api/progress/${encodeURIComponent(lessonId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.item;
}

export async function runSandboxSql(query: string): Promise<{
  columns: string[];
  rows: Record<string, unknown>[];
  totalRows: number;
}> {
  return apiFetch('/api/sandbox/sql', {
    method: 'POST',
    body: JSON.stringify({ query }),
  });
}
