import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CreditCard,
  Download,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Pencil,
  Plus,
  Save,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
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

type AdminTab = 'overview' | 'projects' | 'pricing' | 'blog' | 'faqs' | 'backup';

interface AdminPageProps {
  projects: ProjectItem[];
  onUpdateProjects: (next: ProjectItem[]) => boolean;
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
  const [searchQuery, setSearchQuery] = useState('');

  // Projects CRUD state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [url, setUrl] = useState('');
  const [screenshotData, setScreenshotData] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [featured, setFeatured] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pricing CRUD state
  const [plans, setPlans] = useState<PricingPlan[]>(() => loadPricingPlans());

  // Blog CRUD state
  const [blogs, setBlogs] = useState<ArticleItem[]>(() => {
    try {
      const saved = localStorage.getItem(BLOG_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return ARTICLES;
  });
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCat, setBlogCat] = useState('Strategy');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogBody, setBlogBody] = useState('');

  // FAQ CRUD state
  const [faqs, setFaqs] = useState<FaqItem[]>(() => {
    try {
      const saved = localStorage.getItem(FAQ_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return FAQS;
  });
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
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
  const q = searchQuery.trim().toLowerCase();

  // --- PROJECT CRUD ---
  const resetProjectForm = () => {
    setEditingProjectId(null);
    setName('');
    setCategory('');
    setUrl('');
    setScreenshotData('');
    setScreenshotName('');
    setFeatured(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    const dataUrl = await compressImageToDataUrl(file);
    setScreenshotData(dataUrl);
  };

  const handleSubmitProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim() || !url.trim()) return;
    const formattedUrl = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;

    if (editingProjectId) {
      const updated = sorted.map((p) =>
        p.id === editingProjectId
          ? {
              ...p,
              name: name.trim(),
              category: category.trim(),
              url: formattedUrl,
              screenshot: screenshotData || p.screenshot,
              featured,
            }
          : p
      );
      const saved = onUpdateProjects(updated);
      resetProjectForm();
      showToast(saved ? 'Project updated!' : 'Storage full: change will be lost on refresh.');
      return;
    }

    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const nextProject: ProjectItem = {
      id: `${id}-${Date.now()}`,
      order: sorted.length + 1,
      name: name.trim(),
      category: category.trim(),
      url: formattedUrl,
      screenshot: screenshotData || '/og-image.jpg',
      featured,
    };
    const saved = onUpdateProjects([...sorted, nextProject]);
    resetProjectForm();
    showToast(saved ? 'Project added!' : 'Storage full: project will be lost on refresh.');
  };

  const startEditProject = (p: ProjectItem) => {
    setEditingProjectId(p.id);
    setName(p.name);
    setCategory(p.category);
    setUrl(p.url);
    setScreenshotData(p.screenshot);
    setScreenshotName('Current screenshot (upload to replace)');
    setFeatured(p.featured);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = (id: string) => {
    onUpdateProjects(
      sorted.filter((p) => p.id !== id).map((p, idx) => ({ ...p, order: idx + 1 }))
    );
    if (editingProjectId === id) resetProjectForm();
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

  // --- PRICING CRUD ---
  const savePlansToStorage = (next: PricingPlan[], msg: string) => {
    setPlans(next);
    try {
      localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(next));
      showToast(msg);
    } catch {
      showToast('Could not save pricing plans.');
    }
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

  const handleAddPlan = () => {
    const nextIdx = String(plans.length + 1).padStart(2, '0');
    const newPlan: PricingPlan = {
      id: `plan-${Date.now()}`,
      index: nextIdx,
      name: 'New Custom Plan',
      subtitle: 'Tailored solution for growing teams',
      price: '₹3,000',
      period: 'per month',
      featured: false,
      features: ['Custom responsive design', 'SEO & fast hosting', 'WhatsApp support'],
      whatsappText: 'Hi! I am interested in the New Custom Plan (₹3,000/month).',
    };
    savePlansToStorage([...plans, newPlan], 'New pricing plan added!');
  };

  const handleDeletePlan = (id: string) => {
    const next = plans
      .filter((p) => p.id !== id)
      .map((p, i) => ({ ...p, index: String(i + 1).padStart(2, '0') }));
    savePlansToStorage(next, 'Pricing plan deleted');
  };

  // --- BLOG CRUD ---
  const saveBlogs = (next: ArticleItem[]) => {
    setBlogs(next);
    try {
      localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const resetBlogForm = () => {
    setEditingBlogId(null);
    setBlogTitle('');
    setBlogCat('Strategy');
    setBlogExcerpt('');
    setBlogBody('');
  };

  const handleSubmitBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogTitle.trim() || !blogExcerpt.trim()) return;
    const paragraphs = blogBody.trim()
      ? blogBody.split('\n').map((l) => l.trim()).filter(Boolean)
      : [blogExcerpt.trim()];

    if (editingBlogId) {
      saveBlogs(
        blogs.map((b) =>
          b.id === editingBlogId
            ? {
                ...b,
                title: blogTitle.trim(),
                category: blogCat.trim() || 'Strategy',
                excerpt: blogExcerpt.trim(),
                content: paragraphs,
              }
            : b
        )
      );
      resetBlogForm();
      showToast('Blog post updated!');
      return;
    }

    const nextBlog: ArticleItem = {
      id: `blog-${Date.now()}`,
      order: blogs.length + 1,
      title: blogTitle.trim(),
      category: blogCat.trim() || 'Strategy',
      readTime: '4 min read',
      date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      excerpt: blogExcerpt.trim(),
      content: paragraphs,
    };
    saveBlogs([...blogs, nextBlog]);
    resetBlogForm();
    showToast('Blog post published!');
  };

  const startEditBlog = (b: ArticleItem) => {
    setEditingBlogId(b.id);
    setBlogTitle(b.title);
    setBlogCat(b.category);
    setBlogExcerpt(b.excerpt);
    setBlogBody(b.content.join('\n\n'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- FAQ CRUD ---
  const saveFaqs = (next: FaqItem[]) => {
    setFaqs(next);
    try {
      localStorage.setItem(FAQ_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const resetFaqForm = () => {
    setEditingFaqId(null);
    setFaqQ('');
    setFaqA('');
  };

  const handleSubmitFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQ.trim() || !faqA.trim()) return;

    if (editingFaqId) {
      saveFaqs(
        faqs.map((f) =>
          f.id === editingFaqId
            ? { ...f, question: faqQ.trim(), answer: faqA.trim() }
            : f
        )
      );
      resetFaqForm();
      showToast('FAQ updated!');
      return;
    }

    saveFaqs([
      ...faqs,
      { id: `faq-${Date.now()}`, question: faqQ.trim(), answer: faqA.trim() },
    ]);
    resetFaqForm();
    showToast('FAQ added!');
  };

  const startEditFaq = (f: FaqItem) => {
    setEditingFaqId(f.id);
    setFaqQ(f.question);
    setFaqA(f.answer);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- BACKUP EXPORT / IMPORT ---
  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      projects: sorted,
      plans,
      blogs,
      faqs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = 'globalcloudshift-backup.json';
    a.click();
    URL.revokeObjectURL(dlUrl);
    showToast('Backup JSON downloaded!');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (Array.isArray(data.projects)) onUpdateProjects(data.projects);
        if (Array.isArray(data.plans)) savePlansToStorage(data.plans, 'Backup imported!');
        if (Array.isArray(data.blogs)) saveBlogs(data.blogs);
        if (Array.isArray(data.faqs)) saveFaqs(data.faqs);
        showToast('Full backup restored!');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const filteredProjects = q
    ? sorted.filter(
        (p) =>
          p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      )
    : sorted;

  const filteredBlogs = q
    ? blogs.filter(
        (b) =>
          b.title.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
      )
    : blogs;

  const filteredFaqs = q
    ? faqs.filter(
        (f) =>
          f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
      )
    : faqs;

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
            onClick={() => { setActiveTab('overview'); setSearchQuery(''); }}
            className={`gcs-nav-item${activeTab === 'overview' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><LayoutDashboard size={16} /> Overview</span>
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('projects'); setSearchQuery(''); }}
            className={`gcs-nav-item${activeTab === 'projects' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><FolderKanban size={16} /> Projects</span>
            <span className="gcs-nav-pill">{sorted.length}</span>
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('pricing'); setSearchQuery(''); }}
            className={`gcs-nav-item${activeTab === 'pricing' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><CreditCard size={16} /> Pricing Plans</span>
            <span className="gcs-nav-pill">{plans.length}</span>
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('blog'); setSearchQuery(''); }}
            className={`gcs-nav-item${activeTab === 'blog' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><BookOpen size={16} /> Blog Posts</span>
            <span className="gcs-nav-pill">{blogs.length}</span>
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('faqs'); setSearchQuery(''); }}
            className={`gcs-nav-item${activeTab === 'faqs' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><HelpCircle size={16} /> FAQs</span>
            <span className="gcs-nav-pill">{faqs.length}</span>
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('backup'); setSearchQuery(''); }}
            className={`gcs-nav-item${activeTab === 'backup' ? ' is-active' : ''}`}
          >
            <span className="gcs-nav-left"><Settings size={16} /> Backup &amp; Data</span>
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
            <p className="gcs-page-sub">
              Full CRUD control over your Projects, Pricing Plans, Blog Posts, and FAQs.
            </p>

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
            <p className="gcs-page-sub">Create, edit, upload screenshots, reorder, or delete projects.</p>

            <form onSubmit={handleSubmitProject} className="admin-form">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="info-heading" style={{ marginTop: 0 }}>
                  {editingProjectId ? 'Edit Project' : 'Add New Project'}
                </h2>
                {editingProjectId && (
                  <button type="button" onClick={resetProjectForm} className="admin-icon-btn" title="Cancel Edit">
                    <X size={15} />
                  </button>
                )}
              </div>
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
                  <span>Featured card</span>
                </label>
                <button type="submit" className="pricing-cta pricing-cta-solid">
                  {editingProjectId ? <Save size={15} /> : <Plus size={16} />}
                  <span>{editingProjectId ? 'Update Project' : 'Add Project'}</span>
                </button>
              </div>
            </form>

            <div className="gcs-search-bar">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search projects by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="admin-list">
              {filteredProjects.map((project, index) => (
                <div key={project.id} className="admin-row">
                  <div className="admin-row-info">
                    <img src={project.screenshot} alt={project.name} className="gcs-upload-thumb" />
                    <div>
                      <div className="admin-row-name">{project.name}</div>
                      <div className="admin-row-meta">{project.category} · {project.url}</div>
                    </div>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => startEditProject(project)} className="admin-icon-btn" title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button type="button" onClick={() => handleMoveProject(index, -1)} disabled={Boolean(q) || index === 0} className="admin-icon-btn" title="Move Up">
                      <ArrowUp size={15} />
                    </button>
                    <button type="button" onClick={() => handleMoveProject(index, 1)} disabled={Boolean(q) || index === filteredProjects.length - 1} className="admin-icon-btn" title="Move Down">
                      <ArrowDown size={15} />
                    </button>
                    <button type="button" onClick={() => handleDeleteProject(project.id)} className="admin-icon-btn is-danger" title="Delete">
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
                <p className="gcs-page-sub" style={{ marginBottom: 0 }}>Create, edit, or delete monthly pricing tiers.</p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="button" onClick={handleAddPlan} className="pricing-cta" style={{ width: 'auto' }}>
                  <Plus size={15} />
                  <span>Add New Plan</span>
                </button>
                <button
                  type="button"
                  onClick={() => savePlansToStorage(plans, 'Pricing plans saved!')}
                  className="pricing-cta pricing-cta-solid"
                >
                  <Save size={15} />
                  <span>Save All Changes</span>
                </button>
              </div>
            </div>

            <div className="admin-list">
              {plans.map((plan, idx) => (
                <div key={plan.id} className="admin-form">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span className="pricing-index">PLAN {plan.index}</span>
                    <button
                      type="button"
                      onClick={() => handleDeletePlan(plan.id)}
                      className="admin-icon-btn is-danger"
                      title="Delete Plan"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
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
            <p className="gcs-page-sub">Create, edit, search, or delete blog articles.</p>

            <form onSubmit={handleSubmitBlog} className="admin-form">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="info-heading" style={{ marginTop: 0 }}>
                  {editingBlogId ? 'Edit Blog Post' : 'Add New Blog Post'}
                </h2>
                {editingBlogId && (
                  <button type="button" onClick={resetBlogForm} className="admin-icon-btn" title="Cancel Edit">
                    <X size={15} />
                  </button>
                )}
              </div>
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
                  {editingBlogId ? <Save size={15} /> : <Plus size={16} />}
                  <span>{editingBlogId ? 'Update Blog Post' : 'Publish Blog Post'}</span>
                </button>
              </div>
            </form>

            <div className="gcs-search-bar">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search blog posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="admin-list">
              {filteredBlogs.map((b, idx) => (
                <div key={b.id} className="admin-row">
                  <div className="admin-row-info">
                    <span className="project-number">{String(idx + 1).padStart(2, '0')}</span>
                    <div>
                      <div className="admin-row-name">{b.title}</div>
                      <div className="admin-row-meta">{b.category} · {b.readTime}</div>
                    </div>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => startEditBlog(b)} className="admin-icon-btn" title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        saveBlogs(blogs.filter((item) => item.id !== b.id));
                        if (editingBlogId === b.id) resetBlogForm();
                        showToast('Blog post deleted');
                      }}
                      className="admin-icon-btn is-danger"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'faqs' && (
          <div className="gcs-admin-section">
            <h1 className="gcs-page-title">FAQs</h1>
            <p className="gcs-page-sub">Create, edit, search, or delete FAQs shown on /faq.</p>

            <form onSubmit={handleSubmitFaq} className="admin-form">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="info-heading" style={{ marginTop: 0 }}>
                  {editingFaqId ? 'Edit FAQ' : 'Add New FAQ'}
                </h2>
                {editingFaqId && (
                  <button type="button" onClick={resetFaqForm} className="admin-icon-btn" title="Cancel Edit">
                    <X size={15} />
                  </button>
                )}
              </div>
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
                  {editingFaqId ? <Save size={15} /> : <Plus size={16} />}
                  <span>{editingFaqId ? 'Update FAQ' : 'Add FAQ'}</span>
                </button>
              </div>
            </form>

            <div className="gcs-search-bar">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search FAQs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="admin-list">
              {filteredFaqs.map((f, idx) => (
                <div key={f.id} className="admin-row">
                  <div className="admin-row-info">
                    <span className="project-number">{String(idx + 1).padStart(2, '0')}</span>
                    <div>
                      <div className="admin-row-name">{f.question}</div>
                      <div className="admin-row-meta">{f.answer}</div>
                    </div>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => startEditFaq(f)} className="admin-icon-btn" title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        saveFaqs(faqs.filter((item) => item.id !== f.id));
                        if (editingFaqId === f.id) resetFaqForm();
                        showToast('FAQ deleted');
                      }}
                      className="admin-icon-btn is-danger"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'backup' && (
          <div className="gcs-admin-section">
            <h1 className="gcs-page-title">Backup &amp; Data Transfer</h1>
            <p className="gcs-page-sub">
              Export all your Projects, Pricing Plans, Blog Posts, and FAQs as a JSON file, or restore a backup.
            </p>

            <div className="admin-form" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" onClick={handleExportBackup} className="pricing-cta pricing-cta-solid">
                <Download size={15} />
                <span>Export Backup JSON</span>
              </button>

              <label className="gcs-upload-btn" style={{ flex: 'none' }}>
                <Upload size={15} />
                <span>Import Backup JSON</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportBackup}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
