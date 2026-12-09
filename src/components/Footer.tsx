import { ArrowUp } from 'lucide-react';

interface FooterProps {
  onBackToTop: () => void;
}

export function Footer({ onBackToTop }: FooterProps) {
  return (
    <footer className="footer editorial-container">
      <span className="footer-end">End of Collection</span>
      <button
        type="button"
        onClick={onBackToTop}
        className="back-to-top"
        aria-label="Back to top"
      >
        <span>Back to Top</span>
        <span className="back-to-top-arrow" aria-hidden="true">
          <ArrowUp size={14} strokeWidth={1.75} />
        </span>
      </button>
    </footer>
  );
}
