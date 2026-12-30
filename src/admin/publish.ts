import { FILES, KEYS, same, type Content, type Draft } from './store';

export const REPO = 'faizan1405/aura-studio';
export const BRANCH = 'master';

async function api<T>(token: string, path: string, init?: RequestInit & { raw?: boolean }): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: init?.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
    },
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error('GitHub token is wrong or expired.');
    if (res.status === 403 || res.status === 404)
      throw new Error('Token cannot write to this repository. Give it "Contents: Read and write" access.');
    if (res.status === 422) throw new Error('The repository changed while publishing. Please try again.');
    throw new Error(`GitHub error ${res.status}. Please try again.`);
  }
  return res.json() as Promise<T>;
}

const post = <T>(token: string, path: string, body: unknown, method = 'POST') =>
  api<T>(token, path, { method, body: JSON.stringify(body) });

/** Commits every changed section (and new screenshots) in one commit. */
export async function publish(token: string, draft: Draft): Promise<Content> {
  const head = (await api<{ object: { sha: string } }>(token, `/git/ref/heads/${BRANCH}`)).object.sha;
  const baseTree = (await api<{ tree: { sha: string } }>(token, `/git/commits/${head}`)).tree.sha;

  const changed = KEYS.filter((k) => !same(draft.data[k], draft.base[k]));
  for (const key of changed) {
    const remote = await api<unknown>(token, `/contents/${FILES[key]}?ref=${head}`, { raw: true });
    if (!same(remote, draft.base[key]) && !same(remote, draft.data[key])) {
      throw new Error(
        `"${key}" was changed somewhere else after you started editing. Export a backup, discard your draft, reload and edit again.`
      );
    }
  }

  const tree: Record<string, string>[] = [];
  const projects = [...draft.data.projects];
  for (let i = 0; i < projects.length; i++) {
    const match = projects[i].screenshot.match(/^data:image\/(webp|jpeg|png);base64,(.+)$/);
    if (!match) continue;
    const file = `screenshots/${projects[i].id}-${Date.now()}.${match[1] === 'jpeg' ? 'jpg' : match[1]}`;
    const blob = await post<{ sha: string }>(token, '/git/blobs', { content: match[2], encoding: 'base64' });
    tree.push({ path: `public/${file}`, mode: '100644', type: 'blob', sha: blob.sha });
    projects[i] = { ...projects[i], screenshot: `/${file}` };
  }

  const posts = [...draft.data.posts];
  for (let i = 0; i < posts.length; i++) {
    const match = posts[i].image?.match(/^data:image\/(webp|jpeg|png);base64,(.+)$/);
    if (!match) continue;
    const file = `blog/${posts[i].id}-${Date.now()}.${match[1] === 'jpeg' ? 'jpg' : match[1]}`;
    const blob = await post<{ sha: string }>(token, '/git/blobs', { content: match[2], encoding: 'base64' });
    tree.push({ path: `public/${file}`, mode: '100644', type: 'blob', sha: blob.sha });
    posts[i] = { ...posts[i], image: `/${file}` };
  }

  const data: Content = { ...draft.data, projects, posts };
  for (const key of changed) {
    tree.push({ path: FILES[key], mode: '100644', type: 'blob', content: `${JSON.stringify(data[key], null, 2)}\n` });
  }

  const newTree = await post<{ sha: string }>(token, '/git/trees', { base_tree: baseTree, tree });
  const commit = await post<{ sha: string }>(token, '/git/commits', {
    message: `Admin: update ${changed.join(', ')}`,
    tree: newTree.sha,
    parents: [head],
  });
  await post(token, `/git/refs/heads/${BRANCH}`, { sha: commit.sha }, 'PATCH');
  return data;
}
