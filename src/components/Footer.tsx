import { MessageCircle } from 'lucide-react';
import { INSTAGRAM, MAP_LINK, PHONE, WA_HELLO } from '../lib/site';
import { Mark } from './Mark';
import type { AppRoute } from './Navbar';

const LINKS: [AppRoute, string][] = [
  ['work', 'Work'], ['pricing', 'Pricing'], ['about', 'About'], ['blog', 'Blog'], ['faq', 'FAQ'], ['terms', 'Terms'],
];

export function Footer({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <footer className="foot">
      <div className="wrap foot-top">
        <h2>Tell us what you sell. We will show you the site.</h2>
        <a className="btn btn-white btn-big" href={WA_HELLO} target="_blank" rel="noopener noreferrer"><MessageCircle size={22} />Message {PHONE}</a>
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
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
        </nav>
        <p><a href={MAP_LINK} target="_blank" rel="noopener noreferrer">Innov8, Regal Building, Connaught Place, New Delhi</a></p>
        <p>© {new Date().getFullYear()} Global Cloudshift</p>
      </div>
    </footer>
  );
}
