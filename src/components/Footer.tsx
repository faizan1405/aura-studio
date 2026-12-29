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
          <p className="footer-end" style={{ marginTop: '0.35rem', opacity: 0.9, maxWidth: '60ch' }}>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Innov8+Coworking+Space+Regal+Building+Connaught+Place+New+Delhi"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
            >
              Office: Innov8 Coworking Space, Regal Building, Connaught Circle, Hanuman Road Area, Connaught Place, New Delhi, Delhi (View on Google Maps)
            </a>
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <a
            href="https://www.instagram.com/globalcloudshift?cnvx=MXMwNm5mejB3NXZudg%3D%3D&utm_source=qr"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-back-top"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <span>Instagram</span>
          </a>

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
