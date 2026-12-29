import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { PROJECTS, type ProjectItem } from './data/projects';
import { Hero } from './components/Hero';
import { ProjectCard } from './components/ProjectCard';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/CustomCursor';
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
  import('./components/AdminPage').then((m) => ({ default: m.AdminPage }))
);

const STORAGE_KEY = 'aura_studio_projects_v1';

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

function getProjectCategoryGroup(id: string): Exclude<CategoryFilter, 'all'> {
  if (ECOMMERCE_IDS.has(id)) return 'ecommerce';
  if (ARCHITECTURE_IDS.has(id)) return 'architecture';
  if (LIFESTYLE_IDS.has(id)) return 'lifestyle';
  return 'business';
}

function getRouteFromPath(pathname: string): AppRoute {
  if (pathname === '/pricing') return 'pricing';
  if (pathname === '/about') return 'about';
  if (pathname === '/blog') return 'blog';
  if (pathname === '/faq') return 'faq';
  if (pathname === '/terms') return 'terms';
  if (pathname === '/admin') return 'admin';
  return 'home';
}

gsap.registerPlugin(ScrollTrigger);

type LayoutBlock =
  | { type: 'featured'; item: ProjectItem }
  | { type: 'pair'; items: [ProjectItem, ProjectItem]; reverse: boolean };

function buildEditorialLayout(projects: ProjectItem[]): LayoutBlock[] {
  const sorted = [...projects].sort((a, b) => a.order - b.order);
  const blocks: LayoutBlock[] = [];
  let i = 0;
  let pairIndex = 0;

  while (i < sorted.length) {
    const current = sorted[i];
    if (current.featured || i === sorted.length - 1) {
      blocks.push({ type: 'featured', item: current });
      i += 1;
    } else {
      const next = sorted[i + 1];
      if (next && !next.featured) {
        blocks.push({
          type: 'pair',
          items: [current, next],
          reverse: pairIndex % 2 === 1,
        });
        pairIndex += 1;
        i += 2;
      } else {
        blocks.push({ type: 'featured', item: current });
        i += 1;
      }
    }
  }
  return blocks;
}

export function App() {
  const mainRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [cursorActive, setCursorActive] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [route, setRoute] = useState<AppRoute>(() =>
    getRouteFromPath(window.location.pathname)
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (target: AppRoute) => {
    const path = target === 'home' ? '/' : `/${target}`;
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return PROJECTS;
  });

  const handleUpdateProjects = (next: ProjectItem[]) => {
    setProjects(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleResetProjects = () => {
    setProjects(PROJECTS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (categoryFilter === 'all') return true;
    return getProjectCategoryGroup(p.id) === categoryFilter;
  });

  const blocks = buildEditorialLayout(filteredProjects);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.3,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      const cards = gsap.utils.toArray<HTMLElement>('.project-card');

      gsap.from('.hero-title, .hero-subtitle, .category-bar', {
        y: 30,
        rotationX: 16,
        transformPerspective: 800,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.utils.toArray<HTMLElement>('.info-block, .terms-item').forEach((el, idx) => {
        gsap.from(el, {
          y: 36,
          rotationX: 12,
          scale: 0.96,
          transformPerspective: 900,
          opacity: 0,
          duration: 0.85,
          delay: (idx % 4) * 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

      cards.forEach((card, idx) => {
        const mask = card.querySelector<HTMLElement>('.project-media-mask');
        const inner = card.querySelector<HTMLElement>('.project-media-inner');
        const meta = card.querySelector<HTMLElement>('.project-meta');
        const staggerDelay = (idx % 2) * 0.08;

        gsap.from(card, {
          y: 42,
          rotationX: 10,
          scale: 0.96,
          transformPerspective: 1000,
          duration: 0.95,
          delay: staggerDelay,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            once: true,
          },
        });

        if (mask) {
          gsap.from(mask, {
            clipPath: 'inset(10% 0% 10% 0%)',
            opacity: 0.25,
            duration: 1.15,
            delay: staggerDelay,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          });
        }

        if (meta) {
          gsap.from(meta, {
            y: 20,
            rotationX: 12,
            transformPerspective: 700,
            opacity: 0,
            duration: 0.85,
            delay: staggerDelay + 0.1,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              once: true,
            },
          });
        }

        if (inner) {
          gsap.fromTo(
            inner,
            { yPercent: -2.5 },
            {
              yPercent: 2.5,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            }
          );
        }
      });
    },
    { scope: mainRef, dependencies: [route, categoryFilter], revertOnUpdate: true }
  );

  const handleBackToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (route === 'pricing') {
    return (
      <div ref={mainRef}>
        <CustomCursor active={cursorActive} />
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
        <CustomCursor active={cursorActive} />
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
        <CustomCursor active={cursorActive} />
        <Navbar currentRoute={route} onNavigate={navigateTo} />
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <BlogPage />
        </Suspense>
        <Footer onBackToTop={handleBackToTop} />
      </div>
    );
  }

  if (route === 'faq') {
    return (
      <div ref={mainRef}>
        <CustomCursor active={cursorActive} />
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
        <CustomCursor active={cursorActive} />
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
        <CustomCursor active={cursorActive} />
        <Navbar currentRoute={route} onNavigate={navigateTo} />
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <AdminPage
            projects={projects}
            onUpdateProjects={handleUpdateProjects}
            onResetProjects={handleResetProjects}
          />
        </Suspense>
        <Footer onBackToTop={handleBackToTop} />
      </div>
    );
  }

  const ecommerceCount = projects.filter((p) => getProjectCategoryGroup(p.id) === 'ecommerce').length;
  const businessCount = projects.filter((p) => getProjectCategoryGroup(p.id) === 'business').length;
  const architectureCount = projects.filter((p) => getProjectCategoryGroup(p.id) === 'architecture').length;
  const lifestyleCount = projects.filter((p) => getProjectCategoryGroup(p.id) === 'lifestyle').length;

  return (
    <div ref={mainRef}>
      <CustomCursor active={cursorActive} />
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
        {blocks.map((block) => {
          if (block.type === 'featured') {
            return (
              <div key={block.item.id} className="showcase-row-featured">
                <ProjectCard
                  project={block.item}
                  variant="featured"
                  onCursorChange={setCursorActive}
                />
              </div>
            );
          }

          const [first, second] = block.items;
          return (
            <div
              key={`${first.id}-${second.id}`}
              className={`showcase-row-pair ${block.reverse ? 'reverse' : ''}`}
            >
              <div className={block.reverse ? 'pair-offset' : ''}>
                <ProjectCard
                  project={first}
                  variant={block.reverse ? 'portrait' : 'standard'}
                  onCursorChange={setCursorActive}
                />
              </div>
              <div className={block.reverse ? '' : 'pair-offset'}>
                <ProjectCard
                  project={second}
                  variant={block.reverse ? 'standard' : 'portrait'}
                  onCursorChange={setCursorActive}
                />
              </div>
            </div>
          );
        })}
      </main>

      <Footer onBackToTop={handleBackToTop} />
    </div>
  );
}

export default App;
