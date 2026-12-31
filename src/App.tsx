import { lazy, Suspense, useEffect, useState } from 'react';
import { PageSkeleton } from './components/Skeleton';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { Navbar, type AppRoute } from './components/Navbar';
import { PREVIEW } from './lib/site';

const WorkPage = lazy(() => import('./components/Work').then((m) => ({ default: m.WorkPage })));
const PricingPage = lazy(() => import('./components/Plans').then((m) => ({ default: m.PricingPage })));
const AboutPage = lazy(() => import('./components/AboutPage').then((m) => ({ default: m.AboutPage })));
const BlogPage = lazy(() => import('./components/BlogPage').then((m) => ({ default: m.BlogPage })));
const FaqPage = lazy(() => import('./components/FaqPage').then((m) => ({ default: m.FaqPage })));
const TermsPage = lazy(() => import('./components/TermsPage').then((m) => ({ default: m.TermsPage })));
const AdminPage = lazy(() => import('./admin/AdminPage').then((m) => ({ default: m.AdminPage })));

const SITE_URL = 'https://globalcloudshift.com';

const PAGE_META: Record<AppRoute, { title: string; description: string }> = {
  home: {
    title: 'Global Cloudshift: websites by the month, from ₹1,500',
    description: 'We design, host and look after portfolio, business and e-commerce websites on monthly plans from ₹1,500. Message us on WhatsApp to start.',
  },
  work: {
    title: 'Demo websites you can open | Global Cloudshift',
    description: 'Live demo websites for stores, businesses and portfolios. Open them and click around before you choose a plan.',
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
  if (pathname === '/work') return 'work';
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
  const [path, setPath] = useState(() => (PREVIEW ? '/' : window.location.pathname));
  const route = getRouteFromPath(path);
  const slug = getSlugFromPath(path);

  useEffect(() => {
    if (PREVIEW) return;
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const goTo = (next: string) => {
    if (!PREVIEW && window.location.pathname !== next) window.history.pushState({}, '', next);
    setPath(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };
  const navigateTo = (target: AppRoute) => goTo(target === 'home' ? '/' : `/${target}`);

  useEffect(() => {
    const { title, description } = PAGE_META[route];
    const url = `${SITE_URL}${route === 'home' ? '/' : slug ? `/blog/${slug}` : `/${route}`}`;
    if (!slug) document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute('content', route === 'admin' || route === 'notfound' ? 'noindex, nofollow' : 'index, follow');
  }, [route, slug]);

  if (route === 'admin') {
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
        <AdminPage onNavigateHome={() => navigateTo('home')} />
      </Suspense>
    );
  }

  return (
    <>
      <Navbar currentRoute={route} onNavigate={navigateTo} />
      <Suspense fallback={<PageSkeleton />}>
        {route === 'home' && <HomePage onNavigate={navigateTo} />}
        {route === 'work' && <WorkPage />}
        {route === 'pricing' && <PricingPage />}
        {route === 'about' && <AboutPage onNavigate={navigateTo} />}
        {route === 'blog' && <BlogPage slug={slug} onOpenPost={(id) => goTo(id ? `/blog/${id}` : '/blog')} />}
        {route === 'faq' && <FaqPage />}
        {route === 'terms' && <TermsPage />}
        {route === 'notfound' && (
          <main className="page-head"><div className="wrap">
            <h1>This page is not here</h1>
            <p>The link may be old or mistyped.</p>
            <button type="button" className="btn btn-dark" onClick={() => navigateTo('home')}>Go to the homepage</button>
          </div></main>
        )}
      </Suspense>
      <Footer onNavigate={navigateTo} />
    </>
  );
}
