// Small fetch-based client for Encore's own API (replaces supabase-js).
// The session lives in an httpOnly cookie, so requests just need same-origin credentials.

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Network error, please try again');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Request failed (${res.status})`);
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  del: <T>(path: string) => request<T>('DELETE', path),
};

export interface AppUser {
  id: string;
  email: string | null;
  is_guest: boolean;
  first_name: string | null;
  last_name: string | null;
  nickname: string | null;
  guest_expires_at: string | null;
}

export interface Artist {
  id: string;
  name: string;
  country: string | null;
  image_url: string | null;
  genres?: string[];
}

export interface Concert {
  id: string;
  user_id: string;
  artist_id: string;
  venue: string;
  city: string;
  country: string;
  concert_date: string;
  rating: number | null;
  notes: string | null;
  created_at: string;
  artist: { name: string; image_url: string | null };
  profile?: { first_name: string | null; nickname: string | null } | null;
}
