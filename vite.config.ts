import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Builds sitemap.xml from the content files so new blog posts are listed automatically. */
function sitemap(): Plugin {
  return {
    name: 'gcs-sitemap',
    apply: 'build',
    closeBundle() {
      const posts: { id: string }[] = JSON.parse(readFileSync('src/content/articles.json', 'utf8'));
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
  plugins: [sitemap()],
}));
