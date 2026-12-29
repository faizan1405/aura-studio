import { useState } from 'react';
import { ArrowUpRight, BookOpen, Clock, X } from 'lucide-react';
import { ARTICLES, type ArticleItem } from '../data/articles';

export function ArticlesSection() {
  const [activeArticle, setActiveArticle] = useState<ArticleItem | null>(null);

  return (
    <section className="articles-section editorial-container" aria-label="Related Articles">
      <div className="articles-header">
        <div>
          <span className="hero-eyebrow">INSIGHTS &amp; GUIDES</span>
          <h2 className="articles-heading">Related Articles</h2>
        </div>
        <span className="hero-count">{ARTICLES.length} Articles</span>
      </div>

      <div className="articles-grid">
        {ARTICLES.map((article) => (
          <article key={article.id} className="article-card">
            <div className="article-card-top">
              <span className="article-category">{article.category}</span>
              <span className="article-meta">
                <Clock size={12} />
                <span>{article.readTime}</span>
              </span>
            </div>

            <h3 className="article-title">{article.title}</h3>
            <p className="article-excerpt">{article.excerpt}</p>

            <button
              type="button"
              onClick={() => setActiveArticle(article)}
              className="article-read-btn"
            >
              <BookOpen size={14} />
              <span>Read Article</span>
              <ArrowUpRight size={14} />
            </button>
          </article>
        ))}
      </div>

      {activeArticle && (
        <div
          className="article-modal-backdrop"
          onClick={() => setActiveArticle(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
        >
          <div
            className="article-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="article-modal-top">
              <span className="hero-eyebrow">{activeArticle.category}</span>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="admin-icon-btn"
                aria-label="Close article"
              >
                <X size={16} />
              </button>
            </div>

            <h2 id="article-modal-title" className="article-modal-title">
              {activeArticle.title}
            </h2>
            <p className="article-modal-meta">
              {activeArticle.date} · {activeArticle.readTime}
            </p>

            <div className="article-modal-body">
              {activeArticle.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
