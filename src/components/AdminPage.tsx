import { useState } from 'react';
import { ArrowDown, ArrowUp, Lock, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { ProjectItem } from '../data/projects';

const ADMIN_PASS = 'Portfolio2026';
const AUTH_KEY = 'aura_admin_unlocked';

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

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [url, setUrl] = useState('');
  const [screenshot, setScreenshot] = useState('/screenshots/poedagar-horology.jpg');
  const [featured, setFeatured] = useState(false);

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
                This area is restricted. Enter the password to manage projects.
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

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim() || !url.trim()) return;

    const id = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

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

  const handleDelete = (id: string) => {
    const filtered = sorted
      .filter((p) => p.id !== id)
      .map((p, idx) => ({ ...p, order: idx + 1 }));
    onUpdateProjects(filtered);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;
    const copy = [...sorted];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    const reordered = copy.map((p, idx) => ({ ...p, order: idx + 1 }));
    onUpdateProjects(reordered);
  };

  return (
    <div className="info-page">
      <header className="hero">
        <div className="editorial-container">
          <div className="hero-top-row">
            <span className="hero-eyebrow">ADMIN PANEL</span>
            <button
              type="button"
              onClick={onResetProjects}
              className="pricing-back-link"
            >
              <RotateCcw size={14} />
              <span>Reset to Default</span>
            </button>
          </div>
          <h1 className="hero-title" style={{ maxWidth: '16ch' }}>
            Manage{' '}
            <em style={{ fontStyle: 'italic', fontWeight: 400 }}>
              Projects
            </em>
          </h1>
          <p className="hero-subtitle">
            Add new websites, remove existing ones, or reorder their position.
            Changes are saved automatically in your browser.
          </p>
        </div>
      </header>

      <section className="info-section">
        <div className="editorial-container admin-layout">
          <form onSubmit={handleAdd} className="admin-form">
            <h2 className="info-heading" style={{ marginTop: 0 }}>
              Add New Project
            </h2>
            <div className="admin-form-grid">
              <input
                type="text"
                placeholder="Website Name (e.g. Aura Luxury)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="admin-input"
              />
              <input
                type="text"
                placeholder="Category (e.g. E-commerce, Skincare)"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="admin-input"
              />
              <input
                type="text"
                placeholder="Live URL (e.g. https://example.vercel.app)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                className="admin-input"
              />
              <input
                type="text"
                placeholder="Screenshot URL or /screenshots/..."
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
            <h2 className="info-heading">
              All Projects ({sorted.length})
            </h2>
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
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    className="admin-icon-btn"
                    title="Move Up"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === sorted.length - 1}
                    className="admin-icon-btn"
                    title="Move Down"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project.id)}
                    className="admin-icon-btn is-danger"
                    title="Remove Project"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
