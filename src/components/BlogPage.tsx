import { SmartImage } from './Skeleton';
import { useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, Clock, MessageCircle } from 'lucide-react';
import { ARTICLES } from '../data/articles';

interface BlogPageProps {
  slug: string | null;
  onOpenPost: (slug: string | null) => void;
}

export function BlogPage({ slug, onOpenPost }: BlogPageProps) {
  const posts = ARTICLES;
  const selectedPost = posts.find((p) => p.id === slug) ?? null;

  useEffect(() => {
    if (selectedPost) document.title = `${selectedPost.title} | Global Cloudshift`;
  }, [selectedPost]);

  if (selectedPost) {
    return (
      <div className="info-page">
        <section className="info-section" style={{ paddingTop: '3rem' }}>
          <div className="editorial-container" style={{ maxWidth: '820px' }}>
            <button
              type="button"
              onClick={() => onOpenPost(null)}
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

            {selectedPost.image && (
              <div className="blog-reader-cover">
                <SmartImage
                  src={selectedPost.image}
                  alt={selectedPost.title}
                  loading="eager"
                />
              </div>
            )}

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
              {article.image && (
                <button
                  type="button"
                  onClick={() => onOpenPost(article.id)}
                  className="article-cover-wrap"
                  aria-label={`Read ${article.title}`}
                >
                  <SmartImage
                    src={article.image}
                    alt={article.title}
                    className="article-cover-img"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              )}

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
                onClick={() => onOpenPost(article.id)}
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
