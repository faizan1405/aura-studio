import { useState } from 'react';
import { ArrowDown, ArrowUp, Lock, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import { ARTICLES, type ArticleItem } from '../data/articles';
import { FAQS, type FaqItem } from '../data/faqs';

const ADMIN_PASS = 'Portfolio2026';
const AUTH_KEY = 'aura_admin_unlocked';
export const BLOG_STORAGE_KEY = 'gcs_blog_posts_v1';
export const FAQ_STORAGE_KEY = 'gcs_faqs_v1';

type AdminTab = 'projects' | 'blog' | 'faqs';

interface AdminPageProps {
  projects: ProjectItem[];
  onUpdateProjects: (next: ProjectItem[]) => void;
  onResetProjects: () => void;
}

export function AdminPage({
  projects,
  onUpdateProjects,
  onResetProjects,
}: AdminPageProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');

  // Projects state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [url, setUrl] = useState('');
  const [screenshot, setScreenshot] = useState('/screenshots/poedagar-horology.jpg');
  const [featured, setFeatured] = useState(false);

  // Blog state
  const [blogs, setBlogs] = useState<ArticleItem[]>(() => {
    try {
      const saved = localStorage.getItem(BLOG_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return ARTICLES;
  });
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCat, setBlogCat] = useState('Strategy');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogBody, setBlogBody] = useState('');

  // FAQ state
  const [faqs, setFaqs] = useState<FaqItem[]>(() => {
    try {
      const saved = localStorage.getItem(FAQ_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return FAQS;
  });
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASS) {
      setUnlocked(true);
      setAuthError('');
      try {
        sessionStorage.setItem(AUTH_KEY, 'true');
      } catch {
        // ignore
      }
    } else {
      setAuthError('Incorrect password.');
    }
  };

  if (!unlocked) {
    return (
      <div className="info-page">
        <section className="info-section" style={{ paddingTop: '5rem', paddingBottom: '6rem' }}>
          <div className="editorial-container" style={{ maxWidth: '460px' }}>
            <form onSubmit={handleUnlock} className="admin-form">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <Lock size={18} />
                <span className="hero-eyebrow">PRIVATE ADMIN</span>
              </div>
              <h1 className="info-heading" style={{ marginTop: 0 }}>
                Enter Admin Password
              </h1>
              <p className="info-text" style={{ marginBottom: '1.25rem' }}>
                This area is restricted. Enter the password to manage projects, blog posts, and FAQs.
              </p>
              <input
                type="password"
                placeholder="Password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
                className="admin-input"
              />
              {authError && (
                <p style={{ color: '#e11d48', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  {authError}
                </p>
              )}
              <button
                type="submit"
                className="pricing-cta pricing-cta-solid"
                style={{ width: '100%', marginTop: '1rem' }}
              >
                <Lock size={15} />
                <span>Unlock Admin Panel</span>
              </button>
            </form>
          </div>
        </section>
      </div>
    );
  }

  const sorted = [...projects].sort((a, b) => a.order - b.order);

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim() || !url.trim()) return;
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const nextProject: ProjectItem = {
      id: `${id}-${Date.now()}`,
      order: sorted.length + 1,
      name: name.trim(),
      category: category.trim(),
      url: url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`,
      screenshot: screenshot.trim() || '/screenshots/poedagar-horology.jpg',
      featured,
    };
    onUpdateProjects([...sorted, nextProject]);
    setName('');
    setCategory('');
    setUrl('');
    setFeatured(false);
  };

  const handleDeleteProject = (id: string) => {
    onUpdateProjects(
      sorted.filter((p) => p.id !== id).map((p, idx) => ({ ...p, order: idx + 1 }))
    );
  };

  const handleMoveProject = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;
    const copy = [...sorted];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    onUpdateProjects(copy.map((p, idx) => ({ ...p, order: idx + 1 })));
  };

  const saveBlogs = (next: ArticleItem[]) => {
    setBlogs(next);
    try {
      localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogTitle.trim() || !blogExcerpt.trim()) return;
    const nextBlog: ArticleItem = {
      id: `blog-${Date.now()}`,
      order: blogs.length + 1,
      title: blogTitle.trim(),
      category: blogCat.trim() || 'Strategy',
      readTime: '4 min read',
      date: 'Dec 2026',
      excerpt: blogExcerpt.trim(),
      content: blogBody.trim()
        ? blogBody.split('\n').filter(Boolean)
        : [blogExcerpt.trim()],
    };
    saveBlogs([...blogs, nextBlog]);
    setBlogTitle('');
    setBlogExcerpt('');
    setBlogBody('');
  };

  const saveFaqs = (next: FaqItem[]) => {
    setFaqs(next);
    try {
      localStorage.setItem(FAQ_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQ.trim() || !faqA.trim()) return;
    saveFaqs([
      ...faqs,
      { id: `faq-${Date.now()}`, question: faqQ.trim(), answer: faqA.trim() },
    ]);
    setFaqQ('');
    setFaqA('');
  };

  return (
    <div className="admin-shell editorial-container">
      <aside className="admin-sidebar" aria-label="Admin Navigation">
        <div className="admin-sidebar-brand">
          <span className="hero-eyebrow">ADMIN PANEL</span>
          <h1 className="admin-sidebar-title">Global Cloudshift</h1>
        </div>

        <nav className="admin-sidebar-nav">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`admin-side-btn${activeTab === 'projects' ? ' is-active' : ''}`}
          >
            <span>Projects</span>
            <span className="admin-side-count">{sorted.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blog')}
            className={`admin-side-btn${activeTab === 'blog' ? ' is-active' : ''}`}
          >
            <span>Blog Posts</span>
            <span className="admin-side-count">{blogs.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('faqs')}
            className={`admin-side-btn${activeTab === 'faqs' ? ' is-active' : ''}`}
          >
            <span>FAQs</span>
            <span className="admin-side-count">{faqs.length}</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            onClick={() => {
              onResetProjects();
              saveBlogs(ARTICLES);
              saveFaqs(FAQS);
            }}
            className="admin-side-btn"
          >
            <RotateCcw size={14} />
            <span>Reset All</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setUnlocked(false);
              try {
                sessionStorage.removeItem(AUTH_KEY);
              } catch {
                // ignore
              }
            }}
            className="admin-side-btn"
          >
            <Lock size={14} />
            <span>Lock Admin</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-layout">
          {activeTab === 'projects' && (
            <>
              <form onSubmit={handleAddProject} className="admin-form">
                <h2 className="info-heading" style={{ marginTop: 0 }}>
                  Add New Project
                </h2>
                <div className="admin-form-grid">
                  <input
                    type="text"
                    placeholder="Website Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="admin-input"
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                    className="admin-input"
                  />
                  <input
                    type="text"
                    placeholder="Live URL (https://...)"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                    className="admin-input"
                  />
                  <input
                    type="text"
                    placeholder="Screenshot URL"
                    value={screenshot}
                    onChange={(e) => setScreenshot(e.target.value)}
                    className="admin-input"
                  />
                </div>
                <div className="admin-form-footer">
                  <label className="admin-checkbox">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                    />
                    <span>Featured (Full-width card)</span>
                  </label>
                  <button type="submit" className="pricing-cta pricing-cta-solid">
                    <Plus size={16} />
                    <span>Add Project</span>
                  </button>
                </div>
              </form>

              <div className="admin-list">
                {sorted.map((project, index) => (
                  <div key={project.id} className="admin-row">
                    <div className="admin-row-info">
                      <span className="project-number">
                        {String(project.order).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="admin-row-name">{project.name}</div>
                        <div className="admin-row-meta">
                          {project.category} · {project.url}
                        </div>
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        onClick={() => handleMoveProject(index, -1)}
                        disabled={index === 0}
                        className="admin-icon-btn"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveProject(index, 1)}
                        disabled={index === sorted.length - 1}
                        className="admin-icon-btn"
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project.id)}
                        className="admin-icon-btn is-danger"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'blog' && (
            <>
              <form onSubmit={handleAddBlog} className="admin-form">
                <h2 className="info-heading" style={{ marginTop: 0 }}>
                  Add New Blog Post
                </h2>
                <div className="admin-form-grid">
                  <input
                    type="text"
                    placeholder="Blog Title"
                    value={blogTitle}
                    onChange={(e) => setBlogTitle(e.target.value)}
                    required
                    className="admin-input"
                  />
                  <input
                    type="text"
                    placeholder="Category (e.g. SEO, E-commerce)"
                    value={blogCat}
                    onChange={(e) => setBlogCat(e.target.value)}
                    className="admin-input"
                  />
                  <input
                    type="text"
                    placeholder="Short Excerpt"
                    value={blogExcerpt}
                    onChange={(e) => setBlogExcerpt(e.target.value)}
                    required
                    className="admin-input"
                  />
                  <input
                    type="text"
                    placeholder="Full Content (paragraphs)"
                    value={blogBody}
                    onChange={(e) => setBlogBody(e.target.value)}
                    className="admin-input"
                  />
                </div>
                <div className="admin-form-footer">
                  <span />
                  <button type="submit" className="pricing-cta pricing-cta-solid">
                    <Plus size={16} />
                    <span>Add Blog Post</span>
                  </button>
                </div>
              </form>

              <div className="admin-list">
                {blogs.map((b, idx) => (
                  <div key={b.id} className="admin-row">
                    <div className="admin-row-info">
                      <span className="project-number">{String(idx + 1).padStart(2, '0')}</span>
                      <div>
                        <div className="admin-row-name">{b.title}</div>
                        <div className="admin-row-meta">{b.category} · {b.readTime}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => saveBlogs(blogs.filter((item) => item.id !== b.id))}
                      className="admin-icon-btn is-danger"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'faqs' && (
            <>
              <form onSubmit={handleAddFaq} className="admin-form">
                <h2 className="info-heading" style={{ marginTop: 0 }}>
                  Add New FAQ
                </h2>
                <div className="admin-form-grid">
                  <input
                    type="text"
                    placeholder="Question"
                    value={faqQ}
                    onChange={(e) => setFaqQ(e.target.value)}
                    required
                    className="admin-input"
                  />
                  <input
                    type="text"
                    placeholder="Answer"
                    value={faqA}
                    onChange={(e) => setFaqA(e.target.value)}
                    required
                    className="admin-input"
                  />
                </div>
                <div className="admin-form-footer">
                  <span />
                  <button type="submit" className="pricing-cta pricing-cta-solid">
                    <Plus size={16} />
                    <span>Add FAQ</span>
                  </button>
                </div>
              </form>

              <div className="admin-list">
                {faqs.map((f, idx) => (
                  <div key={f.id} className="admin-row">
                    <div className="admin-row-info">
                      <span className="project-number">{String(idx + 1).padStart(2, '0')}</span>
                      <div>
                        <div className="admin-row-name">{f.question}</div>
                        <div className="admin-row-meta">{f.answer}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => saveFaqs(faqs.filter((item) => item.id !== f.id))}
                      className="admin-icon-btn is-danger"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
