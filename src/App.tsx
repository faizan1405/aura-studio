import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useReveal } from './lib/reveal';
import { PROJECTS, type ProjectItem } from './data/projects';
import { Hero } from './components/Hero';
import { ProjectCard } from './components/ProjectCard';
import { Footer } from './components/Footer';
import { Navbar, type AppRoute } from './components/Navbar';

const PricingPage = lazy(() =>
  import('./components/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const BlogPage = lazy(() =>
  import('./components/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const FaqPage = lazy(() =>
  import('./components/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const TermsPage = lazy(() =>
  import('./components/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const AdminPage = lazy(() =>
  import('./admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);

const ECOMMERCE_IDS = new Set([
  'gcs-ecommerce',
  'poedagar-horology',
  'terra-roast',
  'kalavruti-couture',
  'being-you-always',
  'scent-harbor',
  'mehek-fragrances',
  'noctra-sleep',
  'snaccident',
  'monoform',
  'umera-couture',
  'moms-jewellery',
  'deir-ayurveda',
  'velora',
  'ss-herbal',
  'porville',
  'velora-skin-beauty',
  'forme',
]);

const ARCHITECTURE_IDS = new Set([
  'gcs-business',
  'marble-foundation',
  'atelier-interior',
  'anj-designs',
  'studio-dyota',
  'a-and-i-realty',
  'studio-9-interior',
]);

const LIFESTYLE_IDS = new Set([
  'gcs-3d',
  'bmw-m4-showcase',
  'vandenberg-atelier',
  'silver-circle-travel',
  'ananta',
  'clickographers-wedding',
  'tripzip-holidays',
]);

type CategoryFilter = 'all' | 'ecommerce' | 'business' | 'architecture' | 'lifestyle';

function getProjectCategoryGroup({ id, category }: ProjectItem): Exclude<CategoryFilter, 'all'> {
  if (ECOMMERCE_IDS.has(id)) return 'ecommerce';
  if (ARCHITECTURE_IDS.has(id)) return 'architecture';
  if (LIFESTYLE_IDS.has(id)) return 'lifestyle';
  // Projects added from the admin panel have new ids, so fall back to the category text.
  if (/commerce|store|shop/i.test(category)) return 'ecommerce';
  if (/architect|interior/i.test(category)) return 'architecture';
  if (/luxury|lifestyle|travel|wedding|fashion|jewel/i.test(category)) return 'lifestyle';
  return 'business';
}

const SITE_URL = 'https://globalcloudshift.com';

const PAGE_META: Record<AppRoute, { title: string; description: string }> = {
  home: {
    title: 'Global Cloudshift — Curated Websites, E-commerce & Pricing',
    description: 'Global Cloudshift designs high-converting portfolio, business informative, and e-commerce websites starting at ₹1,500/month. Inquire directly on WhatsApp.',
  },
  about: {
    title: 'About Us — Global Cloudshift, Connaught Place, New Delhi',
    description: 'Meet Global Cloudshift, a website design and development studio in Connaught Place, New Delhi.',
  },
  pricing: {
    title: 'Website Pricing Plans from ₹1,500/month — Global Cloudshift',
    description: 'Monthly website plans for portfolio, business and e-commerce sites, with hosting and maintenance. Inquire on WhatsApp.',
  },
  blog: {
    title: 'Blog — Website, SEO & E-commerce Guides | Global Cloudshift',
    description: 'Practical guides on website speed, SEO, e-commerce and high-converting digital design.',
  },
  faq: {
    title: 'FAQ — Plans, Timelines & Support | Global Cloudshift',
    description: 'Answers about monthly website plans, timelines, custom domains and support.',
  },
  terms: {
    title: 'Terms & Conditions — Global Cloudshift',
    description: 'Terms governing Global Cloudshift website design, development, hosting and maintenance services.',
  },
  admin: { title: 'Admin — Global Cloudshift', description: 'Private admin console.' },
  notfound: { title: 'Page not found — Global Cloudshift', description: 'This page does not exist.' },
};

function getRouteFromPath(rawPath: string): AppRoute {
  const pathname = rawPath.replace(/\/+$/, '').toLowerCase();
  if (pathname === '/pricing') return 'pricing';
  if (pathname === '/about') return 'about';
  if (pathname === '/blog') return 'blog';
  if (pathname === '/faq') return 'faq';
  if (pathname === '/terms') return 'terms';
  if (pathname === '/admin') return 'admin';
  if (pathname.startsWith('/blog/')) return 'blog';
  if (pathname === '' || pathname === '/index.html') return 'home';
  return 'notfound';
}

function getSlugFromPath(pathname: string): string | null {
  return pathname.match(/^\/blog\/([^/]+)\/?$/)?.[1] ?? null;
}

export function App() {
  const mainRef = useRef<HTMLDivElement>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [route, setRoute] = useState<AppRoute>(() =>
    getRouteFromPath(window.location.pathname)
  );

  const [slug, setSlug] = useState(() => getSlugFromPath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromPath(window.location.pathname));
      setSlug(getSlugFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const goTo = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(getRouteFromPath(path));
    setSlug(getSlugFromPath(path));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const navigateTo = (target: AppRoute) => goTo(target === 'home' ? '/' : `/${target}`);

  useEffect(() => {
    const { title, description } = PAGE_META[route];
    const path = route === 'home' ? '/' : slug ? `/blog/${slug}` : `/${route}`;
    const url = `${SITE_URL}${path}`;
    if (!slug) document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute('content', route === 'admin' || route === 'notfound' ? 'noindex, nofollow' : 'index, follow');
  }, [route, slug]);

  const projects = PROJECTS;

  const filteredProjects = projects.filter((p) => {
    if (categoryFilter === 'all') return true;
    return getProjectCategoryGroup(p) === categoryFilter;
  });

  useReveal(mainRef, slug ? `${route}/${slug}` : route);

  const handleBackToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  if (route === 'pricing') {
    return (
      <div ref={mainRef}>
        <Navbar currentRoute={route} onNavigate={navigateTo} />
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <PricingPage onNavigateHome={() => navigateTo('home')} />
        </Suspense>
        <Footer onBackToTop={handleBackToTop} />
      </div>
    );
  }

  if (route === 'about') {
    return (
      <div ref={mainRef}>
        <Navbar currentRoute={route} onNavigate={navigateTo} />
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <AboutPage onNavigatePricing={() => navigateTo('pricing')} />
        </Suspense>
        <Footer onBackToTop={handleBackToTop} />
      </div>
    );
  }

  if (route === 'blog') {
    return (
      <div ref={mainRef}>
        <Navbar currentRoute={route} onNavigate={navigateTo} />
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <BlogPage slug={slug} onOpenPost={(id) => goTo(id ? `/blog/${id}` : '/blog')} />
        </Suspense>
        <Footer onBackToTop={handleBackToTop} />
      </div>
    );
  }

  if (route === 'faq') {
    return (
      <div ref={mainRef}>
        <Navbar currentRoute={route} onNavigate={navigateTo} />
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <FaqPage />
        </Suspense>
        <Footer onBackToTop={handleBackToTop} />
      </div>
    );
  }

  if (route === 'terms') {
    return (
      <div ref={mainRef}>
        <Navbar currentRoute={route} onNavigate={navigateTo} />
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <TermsPage />
        </Suspense>
        <Footer onBackToTop={handleBackToTop} />
      </div>
    );
  }

  if (route === 'admin') {
    return (
      <div ref={mainRef}>
        <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
          <AdminPage onNavigateHome={() => navigateTo('home')} />
        </Suspense>
      </div>
    );
  }

  if (route === 'notfound') {
    return (
      <div ref={mainRef}>
        <Navbar currentRoute={route} onNavigate={navigateTo} />
        <div className="info-page editorial-container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
          <h1 className="hero-title">Page not found</h1>
          <p className="info-text" style={{ marginBottom: '2rem' }}>This link may be old or mistyped.</p>
          <button type="button" className="category-pill is-active" onClick={() => navigateTo('home')}>
            Back to Home
          </button>
        </div>
        <Footer onBackToTop={handleBackToTop} />
      </div>
    );
  }

  const ecommerceCount = projects.filter((p) => getProjectCategoryGroup(p) === 'ecommerce').length;
  const businessCount = projects.filter((p) => getProjectCategoryGroup(p) === 'business').length;
  const architectureCount = projects.filter((p) => getProjectCategoryGroup(p) === 'architecture').length;
  const lifestyleCount = projects.filter((p) => getProjectCategoryGroup(p) === 'lifestyle').length;

  return (
    <div ref={mainRef}>
      <Navbar currentRoute={route} onNavigate={navigateTo} />
      <Hero
        totalProjects={projects.length}
        onNavigatePricing={() => navigateTo('pricing')}
      />

      <section className="category-bar-section editorial-container" aria-label="Website Categories">
        <div className="category-bar">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`category-pill${categoryFilter === 'all' ? ' is-active' : ''}`}
          >
            All ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('ecommerce')}
            className={`category-pill${categoryFilter === 'ecommerce' ? ' is-active' : ''}`}
          >
            E-commerce ({ecommerceCount})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('business')}
            className={`category-pill${categoryFilter === 'business' ? ' is-active' : ''}`}
          >
            Business &amp; Corporate ({businessCount})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('architecture')}
            className={`category-pill${categoryFilter === 'architecture' ? ' is-active' : ''}`}
          >
            Architecture &amp; Interiors ({architectureCount})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('lifestyle')}
            className={`category-pill${categoryFilter === 'lifestyle' ? ' is-active' : ''}`}
          >
            Luxury &amp; Lifestyle ({lifestyleCount})
          </button>
        </div>
      </section>

      <main className="showcase editorial-container">
        {filteredProjects.length === 0 && (
          <p className="info-text" style={{ textAlign: 'center', padding: '2rem 0' }}>
            No projects in this category yet. Message us on WhatsApp for relevant samples.
          </p>
        )}
        <div className="showcase-grid-2col">
          {[...filteredProjects]
            .sort((a, b) => a.order - b.order)
            .map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                variant={project.featured ? 'featured' : 'standard'}
              />
            ))}
        </div>
      </main>

      <Footer onBackToTop={handleBackToTop} />
    </div>
  );
}

export default App;
