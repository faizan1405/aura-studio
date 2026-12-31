import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ARTICLES } from '../data/articles';
import { asset } from '../lib/site';
import { SmartImage } from './Skeleton';

interface BlogPageProps {
  slug: string | null;
  onOpenPost: (slug: string | null) => void;
}

export function BlogPage({ slug, onOpenPost }: BlogPageProps) {
  const post = ARTICLES.find((p) => p.id === slug) ?? null;

  useEffect(() => {
    if (post) document.title = `${post.title} | Global Cloudshift`;
  }, [post]);

  if (post) {
    const next = ARTICLES[(ARTICLES.indexOf(post) + 1) % ARTICLES.length];
    return (
      <main className="wrap reader">
        <button type="button" className="back" onClick={() => onOpenPost(null)}><ArrowLeft size={18} aria-hidden="true" />All posts</button>
        <h1>{post.title}</h1>
        <p className="meta">{post.category}, {post.readTime}</p>
        {post.image && <div className="cover"><SmartImage src={asset(post.image)} alt="" /></div>}
        <div className="prose">{post.content.map((para, i) => <p key={i}>{para}</p>)}</div>
        <button type="button" className="next-post" onClick={() => onOpenPost(next.id)}><span>Read next</span>{next.title}</button>
      </main>
    );
  }

  return (
    <main>
      <header className="page-head"><div className="wrap">
        <h1>Notes on websites that sell</h1>
        <p>Short reads on speed, search, online stores and design.</p>
      </div></header>
      <div className="wrap page-body posts">
        {ARTICLES.map((a) => (
          <a key={a.id} className="post" href={`/blog/${a.id}`} onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onOpenPost(a.id);
          }}>
            {a.image && <span className="cover"><SmartImage src={asset(a.image)} alt="" loading="lazy" decoding="async" /></span>}
            <h2>{a.title}</h2>
            <p>{a.excerpt}</p>
            <span className="meta">{a.category}, {a.readTime}</span>
          </a>
        ))}
      </div>
    </main>
  );
}
