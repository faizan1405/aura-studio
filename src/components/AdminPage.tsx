import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CreditCard,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import { ARTICLES, type ArticleItem } from '../data/articles';
import { FAQS, type FaqItem } from '../data/faqs';
import {
  loadPricingPlans,
  PRICING_STORAGE_KEY,
  type PricingPlan,
} from '../data/pricing';

const ADMIN_PASS = 'Portfolio2026';
const AUTH_KEY = 'aura_admin_unlocked';
export const BLOG_STORAGE_KEY = 'gcs_blog_posts_v1';
export const FAQ_STORAGE_KEY = 'gcs_faqs_v1';

type AdminTab = 'overview' | 'projects' | 'pricing' | 'blog' | 'faqs';

interface AdminPageProps {
  projects: ProjectItem[];
  onUpdateProjects: (next: ProjectItem[]) => void;
  onNavigateHome: () => void;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const maxW = 960;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminPage({
  projects,
  onUpdateProjects,
  onNavigateHome,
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
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState('');

  // Projects state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [url, setUrl] = useState('');
  const [screenshotData, setScreenshotData] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [featured, setFeatured] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pricing state
  const [plans, setPlans] = useState<PricingPlan[]>(() => loadPricingPlans());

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

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2500);
  };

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
      <div className="admin-login-screen">
        <form onSubmit={handleUnlock} className="admin-login-card">
          <img src="/logo.jpg" alt="Global Cloudshift" className="site-logo-img" style={{ marginBottom: '1.25rem' }} />
          <span className="hero-eyebrow">ADMIN CONSOLE</span>
          <h1 className="admin-login-title">Sign in to Admin</h1>
          <p className="info-text" style={{ marginBottom: '1.25rem' }}>
            Enter your administrator password to manage Global Cloudshift.
          </p>
          <input
            type="password"
            placeholder="Enter password"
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
            <span>Unlock Dashboard</span>
          </button>
        </form>
      </div>
    );
  }

  const sorted = [...projects].sort((a, b) => a.order - b.order);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    const dataUrl = await compressImageToDataUrl(file);
    setScreenshotData(dataUrl);
  };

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
      screenshot: screenshotData || '/og-image.jpg',
      featured,
    };
    onUpdateProjects([...sorted, nextProject]);
    setName('');
    setCategory('');
    setUrl('');
    setScreenshotData('');
    setScreenshotName('');
    setFeatured(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    showToast('Project added!');
  };

  const handleDeleteProject = (id: string) => {
    onUpdateProjects(
      sorted.filter((p) => p.id !== id).map((p, idx) => ({ ...p, order: idx + 1 }))
    );
    showToast('Project removed');
  };

  const handleMoveProject = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;
    const copy = [...sorted];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    onUpdateProjects(copy.map((p, idx) => ({ ...p, order: idx + 1 })));
  };

  const handlePlanChange = (
    idx: number,
    field: keyof PricingPlan,
    value: string | boolean | string[]
  ) => {
    setPlans((prev) =>
      prev.map((plan, i) => (i === idx ? { ...plan, [field]: value } : plan))
    );
  };

  const handleSavePlans = () => {
    try {
      localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(plans));
      showToast('Pricing plans saved!');
    } catch {
      showToast('Could not save pricing plans.');
    }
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
    showToast('Blog post published!');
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
    showToast('FAQ added!');
  };

  return (
    <div className="gcs-admin-app">
      <aside className="gcs-admin-sidebar" aria-label="Admin Navigation">
        <div className="gcs-admin-brand">
          <span className="gcs-admin-badge">GCS ADMIN</span>
          <div className="gcs-admin-brand-name">Global Cloudshift</div>
        </div>

        <nav className="gcs-admin-nav">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`gcs-nav-item${activeTab === 'overview' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><LayoutDashboard size={16} /> Overview</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`gcs-nav-item${activeTab === 'projects' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><FolderKanban size={16} /> Projects</span>
            <span className="gcs-nav-pill">{sorted.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pricing')}
            className={`gcs-nav-item${activeTab === 'pricing' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><CreditCard size={16} /> Pricing Plans</span>
            <span className="gcs-nav-pill">{plans.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blog')}
            className={`gcs-nav-item${activeTab === 'blog' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><BookOpen size={16} /> Blog Posts</span>
            <span className="gcs-nav-pill">{blogs.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('faqs')}
            className={`gcs-nav-item${activeTab === 'faqs' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><HelpCircle size={16} /> FAQs</span>
            <span className="gcs-nav-pill">{faqs.length}</span>
          </button>
        </nav>

        <div className="gcs-admin-sidebar-bottom">
          <button type="button" onClick={onNavigateHome} className="gcs-nav-item">
            <span className="gcs-nav-left"><ExternalLink size={15} /> View Website</span>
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
            className="gcs-nav-item"
          >
            <span className="gcs-nav-left"><Lock size={15} /> Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="gcs-admin-workspace">
        {toast && <div className="gcs-admin-toast">{toast}</div>}

        {activeTab === 'overview' && (
          <div className="gcs-admin-section">
            <h1 className="gcs-page-title">Dashboard Overview</h1>
            <p className="gcs-page-sub">Manage your websites, pricing plans, blog posts, and FAQs from one place.</p>

            <div className="gcs-stats-grid">
              <button type="button" onClick={() => setActiveTab('projects')} className="gcs-stat-card">
                <span className="gcs-stat-label">Projects</span>
                <span className="gcs-stat-value">{sorted.length}</span>
              </button>
              <button type="button" onClick={() => setActiveTab('pricing')} className="gcs-stat-card">
                <span className="gcs-stat-label">Pricing Plans</span>
                <span className="gcs-stat-value">{plans.length}</span>
              </button>
              <button type="button" onClick={() => setActiveTab('blog')} className="gcs-stat-card">
                <span className="gcs-stat-label">Blog Posts</span>
                <span className="gcs-stat-value">{blogs.length}</span>
              </button>
              <button type="button" onClick={() => setActiveTab('faqs')} className="gcs-stat-card">
                <span className="gcs-stat-label">FAQs</span>
                <span className="gcs-stat-value">{faqs.length}</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="gcs-admin-section">
            <h1 className="gcs-page-title">Manage Projects</h1>
            <p className="gcs-page-sub">Upload a screenshot from your device, add live links, and reorder projects.</p>

            <form onSubmit={handleAddProject} className="admin-form">
              <h2 className="info-heading" style={{ marginTop: 0 }}>Add New Project</h2>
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
                  placeholder="Category (e.g. E-commerce, Business)"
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
                <div className="gcs-upload-box">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    id="project-screenshot-upload"
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="project-screenshot-upload" className="gcs-upload-btn">
                    <Upload size={15} />
                    <span>{screenshotName || 'Upload Screenshot'}</span>
                  </label>
                  {screenshotData && (
                    <img src={screenshotData} alt="Preview" className="gcs-upload-thumb" />
                  )}
                </div>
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

            <div className="admin-list" style={{ marginTop: '1.5rem' }}>
              {sorted.length === 0 && (
                <p className="info-text">No projects added yet. Use the form above to add one.</p>
              )}
              {sorted.map((project, index) => (
                <div key={project.id} className="admin-row">
                  <div className="admin-row-info">
                    <span className="project-number">{String(project.order).padStart(2, '0')}</span>
                    <div>
                      <div className="admin-row-name">{project.name}</div>
                      <div className="admin-row-meta">{project.category} · {project.url}</div>
                    </div>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => handleMoveProject(index, -1)} disabled={index === 0} className="admin-icon-btn">
                      <ArrowUp size={15} />
                    </button>
                    <button type="button" onClick={() => handleMoveProject(index, 1)} disabled={index === sorted.length - 1} className="admin-icon-btn">
                      <ArrowDown size={15} />
                    </button>
                    <button type="button" onClick={() => handleDeleteProject(project.id)} className="admin-icon-btn is-danger">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="gcs-admin-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h1 className="gcs-page-title" style={{ marginBottom: '0.25rem' }}>Pricing Plans</h1>
                <p className="gcs-page-sub" style={{ marginBottom: 0 }}>Edit plan names, monthly prices, and features.</p>
              </div>
              <button type="button" onClick={handleSavePlans} className="pricing-cta pricing-cta-solid">
                <Save size={15} />
                <span>Save All Pricing Changes</span>
              </button>
            </div>

            <div className="admin-list">
              {plans.map((plan, idx) => (
                <div key={plan.id} className="admin-form">
                  <div className="admin-form-grid" style={{ marginTop: 0 }}>
                    <input
                      type="text"
                      value={plan.name}
                      onChange={(e) => handlePlanChange(idx, 'name', e.target.value)}
                      placeholder="Plan Name"
                      className="admin-input"
                    />
                    <input
                      type="text"
                      value={plan.price}
                      onChange={(e) => handlePlanChange(idx, 'price', e.target.value)}
                      placeholder="Price (e.g. ₹1,500)"
                      className="admin-input"
                    />
                    <input
                      type="text"
                      value={plan.subtitle}
                      onChange={(e) => handlePlanChange(idx, 'subtitle', e.target.value)}
                      placeholder="Subtitle"
                      className="admin-input"
                    />
                    <input
                      type="text"
                      value={plan.period}
                      onChange={(e) => handlePlanChange(idx, 'period', e.target.value)}
                      placeholder="Period (e.g. per month)"
                      className="admin-input"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={plan.features.join('\n')}
                    onChange={(e) =>
                      handlePlanChange(
                        idx,
                        'features',
                        e.target.value.split('\n').filter(Boolean)
                      )
                    }
                    placeholder="Features (one per line)"
                    className="admin-input"
                    style={{ marginTop: '0.85rem', resize: 'vertical' }}
                  />
                  <label className="admin-checkbox" style={{ marginTop: '0.75rem' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(plan.featured)}
                      onChange={(e) => handlePlanChange(idx, 'featured', e.target.checked)}
                    />
                    <span>Highlight as Popular Plan</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'blog' && (
          <div className="gcs-admin-section">
            <h1 className="gcs-page-title">Blog Posts</h1>
            <p className="gcs-page-sub">Publish new articles or remove existing posts.</p>

            <form onSubmit={handleAddBlog} className="admin-form">
              <h2 className="info-heading" style={{ marginTop: 0 }}>Add New Blog Post</h2>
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
              </div>
              <input
                type="text"
                placeholder="Short Excerpt"
                value={blogExcerpt}
                onChange={(e) => setBlogExcerpt(e.target.value)}
                required
                className="admin-input"
                style={{ marginTop: '0.85rem' }}
              />
              <textarea
                rows={4}
                placeholder="Full Blog Content (separate paragraphs with new lines)"
                value={blogBody}
                onChange={(e) => setBlogBody(e.target.value)}
                className="admin-input"
                style={{ marginTop: '0.85rem', resize: 'vertical' }}
              />
              <div className="admin-form-footer">
                <span />
                <button type="submit" className="pricing-cta pricing-cta-solid">
                  <Plus size={16} />
                  <span>Publish Blog Post</span>
                </button>
              </div>
            </form>

            <div className="admin-list" style={{ marginTop: '1.5rem' }}>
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
                    onClick={() => {
                      saveBlogs(blogs.filter((item) => item.id !== b.id));
                      showToast('Blog post deleted');
                    }}
                    className="admin-icon-btn is-danger"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'faqs' && (
          <div className="gcs-admin-section">
            <h1 className="gcs-page-title">FAQs</h1>
            <p className="gcs-page-sub">Manage Frequently Asked Questions shown on /faq.</p>

            <form onSubmit={handleAddFaq} className="admin-form">
              <h2 className="info-heading" style={{ marginTop: 0 }}>Add New FAQ</h2>
              <input
                type="text"
                placeholder="Question"
                value={faqQ}
                onChange={(e) => setFaqQ(e.target.value)}
                required
                className="admin-input"
              />
              <textarea
                rows={3}
                placeholder="Answer"
                value={faqA}
                onChange={(e) => setFaqA(e.target.value)}
                required
                className="admin-input"
                style={{ marginTop: '0.85rem', resize: 'vertical' }}
              />
              <div className="admin-form-footer">
                <span />
                <button type="submit" className="pricing-cta pricing-cta-solid">
                  <Plus size={16} />
                  <span>Add FAQ</span>
                </button>
              </div>
            </form>

            <div className="admin-list" style={{ marginTop: '1.5rem' }}>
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
                    onClick={() => {
                      saveFaqs(faqs.filter((item) => item.id !== f.id));
                      showToast('FAQ deleted');
                    }}
                    className="admin-icon-btn is-danger"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
