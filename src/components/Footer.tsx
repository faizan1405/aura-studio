import { MessageCircle } from 'lucide-react';
import { SITE } from '../data/content';
import { mapLink, phone, waHello } from '../lib/site';
import { Mark } from './Mark';
import type { AppRoute } from './Navbar';

const LINKS: [AppRoute, string][] = [
  ['work', 'Work'], ['pricing', 'Pricing'], ['about', 'About'], ['blog', 'Blog'], ['faq', 'FAQ'], ['terms', 'Terms'],
];

export function Footer({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <footer className="foot">
      <div className="wrap foot-top">
        <h2>{SITE.home.footerTitle}</h2>
        <a className="btn btn-white btn-big" href={waHello()} target="_blank" rel="noopener noreferrer"><MessageCircle size={22} />Message {phone()}</a>
      </div>
      <Mark className="foot-mark" mono />
      <div className="wrap foot-base">
        <nav aria-label="Footer">
          {LINKS.map(([route, label]) => (
            <a key={route} href={`/${route}`} onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              onNavigate(route);
            }}>{label}</a>
          ))}
          <a href={SITE.contact.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
        </nav>
        <p><a href={mapLink()} target="_blank" rel="noopener noreferrer">{SITE.contact.shortAddress}</a></p>
        <p>© {new Date().getFullYear()} Global Cloudshift</p>
      </div>
    </footer>
  );
}
