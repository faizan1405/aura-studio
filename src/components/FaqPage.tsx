import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { FAQS } from '../data/faqs';

export function FaqPage() {
  const faqs = (() => {
    try {
      const saved = localStorage.getItem('gcs_faqs_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return FAQS;
  })();

  const [openIds, setOpenIds] = useState<Set<string>>(() =>
    new Set(faqs[0] ? [faqs[0].id] : [])
  );

  const toggleId = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setOpenIds(new Set(faqs.map((f: { id: string }) => f.id)));
  const collapseAll = () => setOpenIds(new Set());

  return (
    <div className="info-page">
      <header className="hero">
        <div className="editorial-container">
          <div className="hero-top-row">
            <span className="hero-eyebrow">FAQ</span>
            <span className="hero-count">{faqs.length} Questions</span>
          </div>
          <h1 className="hero-title" style={{ maxWidth: '18ch' }}>
            Frequently Asked <em>Questions</em>
          </h1>
          <p className="hero-subtitle">
            Everything you need to know about our monthly plans, timelines, custom domains, and support.
          </p>
        </div>
      </header>

      <section className="faq-section editorial-container" style={{ borderTop: 'none', paddingTop: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <span className="hero-count">Click any question to expand</span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" onClick={expandAll} className="category-pill">
              Expand All
            </button>
            <button type="button" onClick={collapseAll} className="category-pill">
              Collapse All
            </button>
          </div>
        </div>

        <div className="faq-list">
          {faqs.map((item: { id: string; question: string; answer: string }, idx: number) => {
            const isOpen = openIds.has(item.id);
            return (
              <div key={item.id} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => toggleId(item.id)}
                >
                  <span className="faq-q-left">
                    <span className="pricing-index">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="faq-question">{item.question}</span>
                  </span>
                  <ChevronDown size={18} className="faq-chevron" />
                </button>
                {isOpen && <p className="faq-answer">{item.answer}</p>}
              </div>
            );
          })}
        </div>

        <div className="pricing-custom-banner" style={{ marginTop: '3rem' }}>
          <div>
            <span className="hero-eyebrow">STILL HAVE QUESTIONS?</span>
            <h3 className="pricing-custom-title">Chat with us directly on WhatsApp.</h3>
            <p className="pricing-custom-desc">
              Message +91 98737 21207 and we will reply right away.
            </p>
          </div>
          <a
            href="https://wa.me/919873721207?text=Hi!%20I%20have%20a%20question%20about%20Global%20Cloudshift."
            target="_blank"
            rel="noopener noreferrer"
            className="pricing-cta pricing-cta-solid"
          >
            <MessageCircle size={16} />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </section>
    </div>
  );
}
