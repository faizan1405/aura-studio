import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../data/faqs';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  return (
    <section className="faq-section editorial-container" aria-label="Frequently Asked Questions">
      <div className="articles-header">
        <div>
          <span className="hero-eyebrow">FAQ</span>
          <h2 className="articles-heading">Frequently Asked Questions</h2>
        </div>
        <span className="hero-count">{FAQS.length} Questions</span>
      </div>

      <div className="faq-list">
        {FAQS.map((item, idx) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className={`faq-item${isOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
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
    </section>
  );
}
