import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

const json = (name: string) => JSON.parse(readFileSync(`src/content/${name}.json`, 'utf8'));

/** Sitemap and page head for the content that ships with the code. The server updates both from saved content. */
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
    },
  };
}

export default defineConfig(({ mode }) => ({
  // `npx vite build --mode preview` makes a copy that can be opened from any folder.
  base: mode === 'preview' ? './' : '/',
  plugins: [contentFiles()],
}));
