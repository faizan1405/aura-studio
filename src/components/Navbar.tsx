import { useState, type MouseEvent } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { asset, waHello } from '../lib/site';

export type AppRoute = 'home' | 'work' | 'about' | 'pricing' | 'blog' | 'faq' | 'terms' | 'admin' | 'notfound';

const LINKS: [AppRoute, string][] = [['work', 'Work'], ['pricing', 'Pricing'], ['about', 'About'], ['blog', 'Blog'], ['faq', 'FAQ']];

export function Navbar({ currentRoute, onNavigate }: { currentRoute: AppRoute; onNavigate: (r: AppRoute) => void }) {
  const [open, setOpen] = useState(false);
  const go = (route: AppRoute) => (e: MouseEvent) => {
    // Let ctrl/cmd-click open a new tab like any normal link.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setOpen(false);
    onNavigate(route);
  };
  return (
    <header className="nav" data-open={open}>
      <a className="nav-logo" href="/" onClick={go('home')}><img src={asset('/logo.jpg')} alt="Global Cloudshift home" width={739} height={137} /></a>
      <nav aria-label="Main">
        {LINKS.map(([route, label]) => (
          <a key={route} href={`/${route}`} aria-current={currentRoute === route ? 'page' : undefined} onClick={go(route)}>{label}</a>
        ))}
      </nav>
      <a className="btn btn-green" href={waHello()} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />WhatsApp</a>
      <button type="button" className="nav-toggle" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </header>
  );
}
