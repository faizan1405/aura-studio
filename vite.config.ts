import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { fingerprint } from './src/lib/fingerprint';

const json = (name: string) => JSON.parse(readFileSync(`src/content/${name}.json`, 'utf8'));

/** Keeps the files search engines read in step with the content the admin panel edits. */
function contentFiles(): Plugin {
  const digits: string = json('site').contact.whatsapp;
  const price: string = json('pricing')[0].price;
  return {
    name: 'gcs-content-files',
    transformIndexHtml: (html) =>
      html.replaceAll('+91-9873721207', `+${digits.slice(0, 2)}-${digits.slice(2)}`).replaceAll('₹1,500', price),
    closeBundle() {
      if (this.meta.watchMode) return;
      const posts: { id: string }[] = json('articles');
      const paths = ['/', '/work', '/about', '/pricing', '/blog', '/faq', '/terms', ...posts.map((p) => `/blog/${p.id}`)];
      writeFileSync(
        'dist/sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
          .map((p) => `  <url><loc>https://globalcloudshift.com${p}</loc></url>`)
          .join('\n')}\n</urlset>\n`
      );
      // The admin panel compares this with what it published. Same order as FILES in src/admin/store.ts.
      const content = fingerprint(['projects', 'pricing', 'articles', 'faqs', 'site', 'terms'].map(json));
      writeFileSync('dist/version.json', JSON.stringify({ content }));
    },
  };
}

export default defineConfig(({ mode }) => ({
  // `npx vite build --mode preview` makes a copy that can be opened from any folder.
  base: mode === 'preview' ? './' : '/',
  plugins: [contentFiles()],
}));
