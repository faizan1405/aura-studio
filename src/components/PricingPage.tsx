import { ArrowLeft, ArrowUpRight, Check, MessageCircle } from 'lucide-react';
import { loadPricingPlans } from '../data/pricing';

const WHATSAPP_NUMBER = '919873721207';

function getWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

interface PricingPageProps {
  onNavigateHome: () => void;
}

export function PricingPage({ onNavigateHome }: PricingPageProps) {
  const plans = loadPricingPlans();

  return (
    <div className="pricing-page">
      <header className="hero">
        <div className="editorial-container">
          <div className="hero-top-row">
            <button
              type="button"
              onClick={onNavigateHome}
              className="pricing-back-link"
            >
              <ArrowLeft size={14} />
              <span>Back to Work</span>
            </button>
            <span className="hero-eyebrow">PRICING &amp; PLANS</span>
          </div>

          <h1 className="hero-title" style={{ maxWidth: '16ch' }}>
            Transparent plans for <em>modern web</em> experiences.
          </h1>
          <p className="hero-subtitle">
            Every website is crafted with editorial precision, fast performance,
            and ongoing monthly support. Select a plan below to inquire
            directly on WhatsApp.
          </p>
        </div>
      </header>

      <section className="pricing-section">
        <div className="editorial-container">
          <div className="pricing-grid">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className={`pricing-card${plan.featured ? ' is-featured' : ''}`}
              >
                <div className="pricing-card-top">
                  <div className="pricing-card-header">
                    <span className="pricing-index">{plan.index}</span>
                    {plan.featured && (
                      <span className="pricing-badge">POPULAR</span>
                    )}
                  </div>
                  <h2 className="pricing-name">{plan.name}</h2>
                  <p className="pricing-subtitle">{plan.subtitle}</p>
                </div>

                <div className="pricing-price-block">
                  <span className="pricing-amount">{plan.price}</span>
                  <span className="pricing-period">/ {plan.period}</span>
                </div>

                <ul className="pricing-features">
                  {plan.features.map((feature) => (
                    <li key={feature} className="pricing-feature-item">
                      <Check size={14} className="pricing-check" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={getWhatsAppUrl(
                    plan.whatsappText ||
                      `Hi! I am interested in the ${plan.name} plan (${plan.price}/${plan.period}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pricing-cta"
                >
                  <MessageCircle size={16} />
                  <span>Inquire on WhatsApp</span>
                  <ArrowUpRight size={15} className="pricing-cta-arrow" />
                </a>
              </article>
            ))}
          </div>

          <div className="pricing-custom-banner">
            <div>
              <span className="hero-eyebrow">CUSTOM REQUIREMENTS</span>
              <h3 className="pricing-custom-title">
                Need something tailored to your business?
              </h3>
              <p className="pricing-custom-desc">
                Message us directly on WhatsApp (+91 98737 21207) and we will
                put together a custom quote.
              </p>
            </div>
            <a
              href={getWhatsAppUrl(
                'Hi! I have a custom website requirement and would like to discuss pricing.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="pricing-cta pricing-cta-solid"
            >
              <MessageCircle size={16} />
              <span>Chat on WhatsApp</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
