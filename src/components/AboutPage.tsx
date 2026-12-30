import { ArrowUpRight, MessageCircle } from 'lucide-react';

interface AboutPageProps {
  onNavigatePricing: () => void;
}

export function AboutPage({ onNavigatePricing }: AboutPageProps) {
  return (
    <div className="info-page">
      <header className="hero">
        <div className="editorial-container">
          <div className="hero-top-row">
            <span className="hero-eyebrow">ABOUT US</span>
            <span className="hero-count">CRAFT &amp; PRECISION</span>
          </div>
          <h1 className="hero-title" style={{ maxWidth: '16ch' }}>
            We design{' '}
            <em style={{ fontStyle: 'italic', fontWeight: 400 }}>
              high-converting
            </em>{' '}
            websites for ambitious brands.
          </h1>
          <p className="hero-subtitle">
            From bespoke portfolios and informative business sites to full-scale
            e-commerce storefronts, every project is built for speed, clarity,
            and measurable growth.
          </p>
        </div>
      </header>

      <section className="info-section">
        <div className="editorial-container info-grid">
          <div className="info-block">
            <span className="pricing-index">01</span>
            <h2 className="info-heading">Editorial Craftsmanship</h2>
            <p className="info-text">
              We avoid generic templates. Every layout is tailored to your
              industry—combining refined typography, purposeful motion, and
              clean responsive structure.
            </p>
          </div>

          <div className="info-block">
            <span className="pricing-index">02</span>
            <h2 className="info-heading">E-commerce &amp; Informative</h2>
            <p className="info-text">
              Whether you need a D2C storefront with cart and checkout or an
              authoritative business presence, our showcase features 4 live
              production websites across industries.
            </p>
          </div>

          <div className="info-block">
            <span className="pricing-index">03</span>
            <h2 className="info-heading">Managed Monthly Plans</h2>
            <p className="info-text">
              Transparent monthly pricing starting at ₹1,500/month with hosting,
              updates, and direct WhatsApp support included—so you can focus on
              your business.
            </p>
          </div>
        </div>

        <div className="editorial-container" style={{ marginTop: '3rem' }}>
          <div className="pricing-custom-banner" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div>
                <span className="hero-eyebrow">VISIT OUR OFFICE</span>
                <h3 className="pricing-custom-title">
                  Connaught Place, New Delhi
                </h3>
                <p className="pricing-custom-desc">
                  Innov8 Coworking Space, Regal Building, Connaught Circle, Hanuman Road Area, Connaught Place, New Delhi, Delhi · WhatsApp: +91 98737 21207
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Innov8+Coworking+Space+Regal+Building+Connaught+Place+New+Delhi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pricing-cta"
                  style={{ width: 'auto' }}
                >
                  <span>Open in Google Maps</span>
                  <ArrowUpRight size={15} />
                </a>
                <button
                  type="button"
                  onClick={onNavigatePricing}
                  className="pricing-cta"
                  style={{ width: 'auto' }}
                >
                  <span>View Pricing</span>
                  <ArrowUpRight size={15} />
                </button>
                <a
                  href="https://wa.me/919873721207?text=Hi!%20I%20would%20like%20to%20know%20more%20about%20your%20website%20services."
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

            <div className="office-map-wrap">
              <iframe
                title="Global Cloudshift Office — Innov8 Coworking Space, Connaught Place, New Delhi"
                src="https://maps.google.com/maps?q=Innov8%20Coworking%20Space%20Regal%20Building%20Connaught%20Place%20New%20Delhi&t=&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="320"
                style={{ border: 0, display: 'block', borderRadius: '12px' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
