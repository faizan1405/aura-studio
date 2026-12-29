import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, Clock, MessageCircle } from 'lucide-react';
import { ARTICLES, type ArticleItem } from '../data/articles';

export function BlogPage() {
  const [selectedPost, setSelectedPost] = useState<ArticleItem | null>(null);
  const posts: ArticleItem[] = (() => {
    try {
      const saved = localStorage.getItem('gcs_blog_posts_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return ARTICLES;
  })();

  if (selectedPost) {
    return (
      <div className="info-page">
        <section className="info-section" style={{ paddingTop: '3rem' }}>
          <div className="editorial-container" style={{ maxWidth: '820px' }}>
            <button
              type="button"
              onClick={() => {
                setSelectedPost(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="pricing-back-link"
              style={{ marginBottom: '2rem' }}
            >
              <ArrowLeft size={15} />
              <span>Back to All Blog Posts</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <span className="article-category">{selectedPost.category}</span>
              <span className="article-meta">
                <Clock size={13} />
                <span>{selectedPost.date} · {selectedPost.readTime}</span>
              </span>
            </div>

            <h1 className="hero-title" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)', marginBottom: '1.5rem' }}>
              {selectedPost.title}
            </h1>

            <div className="blog-reader-card">
              {selectedPost.content.map((para, idx) => (
                <p key={idx} className="blog-reader-para">
                  {para}
                </p>
              ))}
            </div>

            <div className="pricing-custom-banner" style={{ marginTop: '2.5rem' }}>
              <div>
                <span className="hero-eyebrow">NEED A WEBSITE?</span>
                <h3 className="pricing-custom-title">Let&apos;s build yours with Global Cloudshift.</h3>
              </div>
              <a
                href="https://wa.me/919873721207?text=Hi!%20I%20read%20your%20blog%20and%20want%20to%20inquire%20about%20a%20website."
                target="_blank"
                rel="noopener noreferrer"
                className="pricing-cta pricing-cta-solid"
              >
                <MessageCircle size={16} />
                <span>Chat on WhatsApp</span>
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="info-page">
      <header className="hero">
        <div className="editorial-container">
          <div className="hero-top-row">
            <span className="hero-eyebrow">INSIGHTS &amp; BLOG</span>
            <span className="hero-count">{posts.length} Posts</span>
          </div>
          <h1 className="hero-title" style={{ maxWidth: '16ch' }}>
            Global Cloudshift <em>Blog</em>
          </h1>
          <p className="hero-subtitle">
            Practical guides on website speed, SEO, e-commerce, and high-converting digital design.
          </p>
        </div>
      </header>

      <section className="articles-section editorial-container" style={{ borderTop: 'none', paddingTop: '3rem' }}>
        <div className="articles-grid">
          {posts.map((article) => (
            <article key={article.id} className="article-card">
              <div className="article-card-top">
                <span className="article-category">{article.category}</span>
                <span className="article-meta">
                  <Clock size={12} />
                  <span>{article.readTime}</span>
                </span>
              </div>

              <h2 className="article-title">{article.title}</h2>
              <p className="article-excerpt">{article.excerpt}</p>

              <button
                type="button"
                onClick={() => {
                  setSelectedPost(article);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="article-read-btn"
              >
                <BookOpen size={14} />
                <span>Read Blog</span>
                <ArrowUpRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
