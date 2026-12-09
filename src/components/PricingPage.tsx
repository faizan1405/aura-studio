import { ArrowLeft, ArrowUpRight, Check, MessageCircle } from 'lucide-react';

interface PricingPlan {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  price: string;
  period: string;
  featured?: boolean;
  features: string[];
  whatsappText: string;
}

const WHATSAPP_NUMBER = '919873721207';

const PLANS: PricingPlan[] = [
  {
    id: 'portfolio',
    index: '01',
    name: 'Portfolio Website',
    subtitle: 'Personal brand, creators & studios',
    price: '₹1,500',
    period: 'per month',
    features: [
      'Custom editorial layout & typography',
      'Project showcase & case study sections',
      'Mobile-responsive & fast loading',
      'WhatsApp & contact integration',
    ],
    whatsappText:
      'Hi! I am interested in the Portfolio Website plan (₹1,500/month). Please share more details.',
  },
  {
    id: 'business-informative',
    index: '02',
    name: 'Business Informative Website',
    subtitle: 'Companies, agencies & local businesses',
    price: '₹2,000',
    period: 'per month',
    features: [
      'Multi-section business & service pages',
      'Lead capture & WhatsApp inquiry flow',
      'SEO-ready structure & fast hosting',
      'Monthly updates & maintenance',
    ],
    whatsappText:
      'Hi! I am interested in the Business Informative Website plan (₹2,000/month). Please share more details.',
  },
  {
    id: 'ecommerce-basic',
    index: '03',
    name: 'E-commerce Basic / Standard',
    subtitle: 'Growing online stores & D2C brands',
    price: '₹2,500',
    period: 'per month',
    featured: true,
    features: [
      'Product catalog & category filtering',
      'Cart, checkout & WhatsApp order flow',
      'Mobile-first storefront design',
      'Inventory & basic store management',
    ],
    whatsappText:
      'Hi! I am interested in the E-commerce Basic / Standard Website plan (₹2,500/month). Please share more details.',
  },
  {
    id: 'ecommerce-advanced',
    index: '04',
    name: 'E-commerce Advanced Website',
    subtitle: 'High-volume brands & custom commerce',
    price: '₹4,500',
    period: 'per month',
    features: [
      'Full custom storefront & animations',
      'Payment gateway, shipping & order tracking',
      'Advanced filtering, search & analytics',
      'Priority support & ongoing optimization',
    ],
    whatsappText:
      'Hi! I am interested in the E-commerce Advanced Website plan (₹4,500/month). Please share more details.',
  },
];

function getWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

interface PricingPageProps {
  onNavigateHome: () => void;
}

export function PricingPage({ onNavigateHome }: PricingPageProps) {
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
            Transparent plans for{' '}
            <em style={{ fontStyle: 'italic', fontWeight: 400 }}>
              modern web
            </em>{' '}
            experiences.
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
            {PLANS.map((plan) => (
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
                  href={getWhatsAppUrl(plan.whatsappText)}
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
