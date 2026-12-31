import { KEYS, merge, type Content } from './store';

/** Something the person can act on, already in plain words. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly body: any = {}) { super(message); }
}

async function call(what: string, body?: unknown): Promise<any> {
  const raw = body instanceof Blob;
  let res: Response;
  try {
    res = await fetch(`/api?do=${what}`, {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'X-GCS': '1', ...(body !== undefined && !raw && { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('No internet. Your changes are still here, try again in a moment.', 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new ApiError(data?.error ?? 'The server did not answer. Try again in a minute.', res.status, data ?? {});
  return data;
}

export interface Me { in: boolean; rev: string; content: Content | null; leaked: boolean }
export interface Version { id: string; at: number }

export const me = (): Promise<Me> => call('me');
export const login = (password: string) => call('login', { password });
export const logout = () => call('logout', {});
export const changePassword = (old: string, next: string) => call('password', { old, new: next });
export const listVersions = (): Promise<Version[]> => call('versions').then((r) => r.versions);
export const readVersion = (id: string): Promise<Content> => call(`version&id=${id}`).then((r) => r.content);

/** Pictures wait in the draft as data. They are uploaded here, and each is replaced by its address. */
async function uploadPictures<T>(value: T, done: Map<string, string>): Promise<T> {
  if (typeof value === 'string') {
    if (!value.startsWith('data:image/')) return value;
    if (!done.has(value)) done.set(value, (await call('image', await (await fetch(value)).blob())).path);
    return done.get(value) as T;
  }
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const v of value) out.push(await uploadPictures(v, done));
    return out as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = await uploadPictures(v, done);
    return out as T;
  }
  return value;
}

/** Puts the content on the live site. If another device saved first, both sets of changes are kept. */
export async function save(base: Content, data: Content, rev: string): Promise<{ content: Content; rev: string }> {
  let content = await uploadPictures(data, new Map());
  for (let tries = 0; ; tries++) {
    try {
      return { content, rev: (await call('save', { content, rev })).rev };
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 409 || tries > 2) throw e;
      const theirs: Content = e.body.content ?? base;
      content = Object.fromEntries(KEYS.map((k) => [k, merge(base[k], content[k], theirs[k])])) as unknown as Content;
      base = theirs;
      rev = e.body.rev;
    }
  }
}
