import { FILES, IMAGE_FOLDER, KEYS, merge, same, setAt, tidy, type Content, type Draft, type Path } from './store';

export const REPO = 'faizan1405/aura-studio';
export const BRANCH = 'master';

class NotFound extends Error {}

async function api<T>(token: string, path: string, init?: RequestInit & { raw?: boolean }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: init?.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      },
    });
  } catch {
    throw new Error('Could not reach GitHub. Check your internet and try again.');
  }
  if (!res.ok) {
    if (res.status === 401) throw new Error('GitHub token is wrong or expired. Connect a new one in Publishing.');
    if (res.status === 404 && init?.raw) throw new NotFound();
    if (res.status === 403 || res.status === 404)
      throw new Error('This token cannot write to aura-studio. Give it "Contents: Read and write".');
    if (res.status === 422) throw new Error('The site changed while publishing. Press Publish again.');
    throw new Error(`GitHub error ${res.status}. Please try again.`);
  }
  return res.json() as Promise<T>;
}

const post = <T>(token: string, path: string, body: unknown, method = 'POST') =>
  api<T>(token, path, { method, body: JSON.stringify(body) });

/** Checks a token before it is saved. */
export async function checkToken(token: string) {
  const repo = await api<{ permissions?: { push?: boolean } }>(token, '');
  if (!repo.permissions?.push) throw new Error('This token can read but not write. Give it "Contents: Read and write".');
}

const readFile = <T>(token: string, key: keyof Content, ref: string) =>
  api<T>(token, `/contents/${FILES[key]}?ref=${ref}`, { raw: true }).catch((e) => {
    if (e instanceof NotFound) return null;
    throw e;
  });

/** Every freshly uploaded picture in a section, with the place it belongs. */
function uploads(value: unknown, path: Path, out: { path: Path; type: string; data: string }[]) {
  if (typeof value === 'string') {
    const m = value.match(/^data:image\/(webp|jpeg|png);base64,(.+)$/);
    if (m) out.push({ path, type: m[1] === 'jpeg' ? 'jpg' : m[1], data: m[2] });
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) uploads(v, [...path, Array.isArray(value) ? Number(k) : k], out);
  }
}

/** Puts every changed section and new picture online in one commit. Edits made elsewhere meanwhile are kept. */
export async function publish(token: string, draft: Draft, summary: string): Promise<Content> {
  const head = (await api<{ object: { sha: string } }>(token, `/git/ref/heads/${BRANCH}`)).object.sha;
  const baseTree = (await api<{ tree: { sha: string } }>(token, `/git/commits/${head}`)).tree.sha;

  let data = { ...draft.data };
  const remotes = await Promise.all(KEYS.map((k) => readFile<Content[typeof k]>(token, k, head)));
  KEYS.forEach((k, i) => {
    if (remotes[i]) (data as any)[k] = merge(draft.base[k], draft.data[k], remotes[i]);
  });
  data = tidy(data);
  const changed = KEYS.filter((k, i) => !same(data[k], remotes[i]));
  if (!changed.length) return data;

  const tree: Record<string, string>[] = [];
  const stamp = Date.now().toString(36);
  for (const key of changed) {
    const found: { path: Path; type: string; data: string }[] = [];
    uploads(data[key], [], found);
    for (const [n, f] of found.entries()) {
      const file = `${IMAGE_FOLDER[key] ?? 'uploads'}/up-${stamp}-${n}.${f.type}`;
      const blob = await post<{ sha: string }>(token, '/git/blobs', { content: f.data, encoding: 'base64' });
      tree.push({ path: `public/${file}`, mode: '100644', type: 'blob', sha: blob.sha });
      data = { ...data, [key]: setAt(data[key], f.path, `/${file}`) };
    }
    tree.push({ path: FILES[key], mode: '100644', type: 'blob', content: `${JSON.stringify(data[key], null, 2)}\n` });
  }

  const newTree = await post<{ sha: string }>(token, '/git/trees', { base_tree: baseTree, tree });
  const commit = await post<{ sha: string }>(token, '/git/commits', { message: `Admin: ${summary}`, tree: newTree.sha, parents: [head] });
  await post(token, `/git/refs/heads/${BRANCH}`, { sha: commit.sha }, 'PATCH');
  return data;
}

export interface Version { sha: string; date: string; text: string }

export async function listVersions(token: string): Promise<Version[]> {
  const commits = await api<{ sha: string; commit: { message: string; committer: { date: string } } }[]>(
    token, `/commits?sha=${BRANCH}&path=src/content&per_page=15`);
  return commits.map((c) => ({ sha: c.sha, date: c.commit.committer.date, text: c.commit.message.split('\n')[0] }));
}

/** Content as it was at an earlier version. Sections that did not exist yet are left out. */
export async function readVersion(token: string, sha: string): Promise<Partial<Content>> {
  const files = await Promise.all(KEYS.map((k) => readFile<unknown>(token, k, sha)));
  return Object.fromEntries(KEYS.map((k, i) => [k, files[i]]).filter(([, v]) => v)) as Partial<Content>;
}
