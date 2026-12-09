export function TermsPage() {
  return (
    <div className="info-page">
      <header className="hero">
        <div className="editorial-container">
          <div className="hero-top-row">
            <span className="hero-eyebrow">LEGAL &amp; POLICIES</span>
            <span className="hero-count">UPDATED 2026</span>
          </div>
          <h1 className="hero-title" style={{ maxWidth: '16ch' }}>
            Terms &amp;{' '}
            <em style={{ fontStyle: 'italic', fontWeight: 400 }}>
              Conditions
            </em>
          </h1>
          <p className="hero-subtitle">
            Clear, straightforward terms governing our website design,
            development, and monthly maintenance services.
          </p>
        </div>
      </header>

      <section className="info-section">
        <div className="editorial-container terms-list">
          <article className="terms-item">
            <span className="pricing-index">01</span>
            <div>
              <h2 className="info-heading">Service Scope &amp; Deliverables</h2>
              <p className="info-text">
                Each plan includes custom website setup, responsive design,
                deployment, and ongoing monthly maintenance as specified in the
                selected package (Portfolio, Business Informative, E-commerce
                Basic/Standard, or E-commerce Advanced).
              </p>
            </div>
          </article>

          <article className="terms-item">
            <span className="pricing-index">02</span>
            <div>
              <h2 className="info-heading">Monthly Billing &amp; Renewals</h2>
              <p className="info-text">
                Plans are billed monthly in INR. Continued hosting, updates, and
                support remain active while the monthly subscription is active.
                Custom domain registration fees, if applicable, are billed
                separately.
              </p>
            </div>
          </article>

          <article className="terms-item">
            <span className="pricing-index">03</span>
            <div>
              <h2 className="info-heading">Content &amp; Intellectual Property</h2>
              <p className="info-text">
                Clients retain full ownership of their brand assets, logos,
                product photography, and copy provided for the website.
              </p>
            </div>
          </article>

          <article className="terms-item">
            <span className="pricing-index">04</span>
            <div>
              <h2 className="info-heading">Revisions &amp; Support</h2>
              <p className="info-text">
                Reasonable content and layout updates are covered under your
                monthly plan. Major feature additions outside the selected plan
                scope are quoted separately via WhatsApp (+91 98737 21207).
              </p>
            </div>
          </article>

          <article className="terms-item">
            <span className="pricing-index">05</span>
            <div>
              <h2 className="info-heading">Privacy &amp; Inquiries</h2>
              <p className="info-text">
                Information shared during WhatsApp or project inquiries is used
                solely to prepare your website proposal and deliver services. We
                never sell or share client data with third parties.
              </p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
