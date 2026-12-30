import { MessageCircle } from 'lucide-react';

export type AppRoute = 'home' | 'about' | 'pricing' | 'blog' | 'faq' | 'terms' | 'admin' | 'notfound';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const navItems: { route: AppRoute; label: string }[] = [
    { route: 'home', label: 'Home' },
    { route: 'about', label: 'About' },
    { route: 'pricing', label: 'Pricing' },
    { route: 'blog', label: 'Blog' },
    { route: 'faq', label: 'FAQ' },
    { route: 'terms', label: 'Terms' },
  ];

  return (
    <nav className="site-nav" aria-label="Primary Navigation">
      <div className="editorial-container site-nav-inner">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="site-brand"
          aria-label="Global Cloudshift Home"
        >
          <img
            src="/logo.jpg"
            alt="Global Cloudshift"
            width={173}
            height={32}
            className="site-logo-img"
          />
        </button>

        <div className="site-nav-links">
          {navItems.map((item) => (
            <a
              key={item.route}
              href={item.route === 'home' ? '/' : `/${item.route}`}
              aria-current={currentRoute === item.route ? 'page' : undefined}
              onClick={(e) => {
                // Let ctrl/cmd-click open a new tab like any normal link.
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                onNavigate(item.route);
              }}
              className={`site-nav-link${currentRoute === item.route ? ' is-active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </div>

        <a
          href="https://wa.me/919873721207?text=Hi!%20I%20would%20like%20to%20inquire%20about%20a%20website."
          target="_blank"
          rel="noopener noreferrer"
          className="site-nav-wa"
        >
          <MessageCircle size={14} />
          <span>WhatsApp</span>
        </a>
      </div>
    </nav>
  );
}
