import { ArrowUp, MessageCircle } from 'lucide-react';

interface FooterProps {
  onBackToTop: () => void;
}

export function Footer({ onBackToTop }: FooterProps) {
  return (
    <footer className="footer">
      <div className="editorial-container footer-inner">
        <div>
          <div className="site-brand" style={{ marginBottom: '0.5rem' }}>
            <img
              src="/logo.jpg"
              alt="Global Cloudshift"
              width={173}
              height={32}
              loading="lazy"
              className="site-logo-img"
            />
          </div>
          <p className="footer-end">
            Curated Websites, E-commerce &amp; Monthly Plans · © {new Date().getFullYear()}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <a
            href="https://wa.me/919873721207?text=Hi!%20I%20would%20like%20to%20inquire%20about%20a%20website."
            target="_blank"
            rel="noopener noreferrer"
            className="site-nav-wa"
          >
            <MessageCircle size={14} />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={onBackToTop}
            className="footer-back-top"
            aria-label="Back to top"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <span>Back to Top</span>
            <ArrowUp size={14} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </footer>
  );
}
