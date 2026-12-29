const TERMS_SECTIONS = [
  {
    num: '01',
    title: 'Acceptance of Terms & Service Scope',
    body: 'By engaging Global Cloudshift (globalcloudshift.com) for website design, development, hosting, or monthly maintenance services, you agree to these Terms and Conditions. Each monthly plan covers custom website setup, responsive mobile-first design, SSL/CDN deployment, and ongoing maintenance according to the selected tier (Portfolio, Business Informative, E-commerce Basic/Standard, or E-commerce Advanced).',
  },
  {
    num: '02',
    title: 'Monthly Subscription, Billing & Renewals',
    body: 'All standard website plans are billed monthly in Indian Rupees (INR) in advance. Hosting, SSL certificates, CDN delivery, and routine maintenance remain active for the duration of an active paid subscription. Late or failed renewals may result in temporary suspension of hosted services after a 7-day grace period.',
  },
  {
    num: '03',
    title: 'Custom Domains & Third-Party Fees',
    body: 'Custom domain registration (.com, .in, etc.), domain renewals, paid third-party plugins, SMS/email APIs, and payment gateway transaction fees are billed separately at actual registrar or provider rates. Global Cloudshift assists with complete DNS, nameserver, and SSL configuration at no extra setup cost.',
  },
  {
    num: '04',
    title: 'Project Turnaround & Delivery Timelines',
    body: 'Typical turnaround is 3–5 business days for Portfolio and Business Informative websites, and 5–10 business days for E-commerce storefronts, beginning once all required brand assets (logo, text, product details, and images) are received from the client.',
  },
  {
    num: '05',
    title: 'Revisions, Content Updates & Maintenance',
    body: 'Reasonable monthly text updates, image swaps, pricing adjustments, and minor layout refinements are included in your active plan. Major structural redesigns, custom backend integrations, or new feature modules outside your selected tier are quoted transparently before work begins.',
  },
  {
    num: '06',
    title: 'Client Content & Intellectual Property',
    body: 'Clients retain 100% ownership of their trademarks, brand logos, product photography, written copy, and customer data. The client warrants that all materials supplied to Global Cloudshift do not infringe any third-party copyrights or intellectual property rights.',
  },
  {
    num: '07',
    title: 'E-commerce, Payments & Order Fulfillment',
    body: 'For E-commerce websites, Global Cloudshift provides the storefront interface, cart/WhatsApp inquiry flow, and payment gateway integration where applicable. The client is solely responsible for product accuracy, pricing, GST/tax compliance, shipping, returns, and customer fulfillment.',
  },
  {
    num: '08',
    title: 'Performance, SEO & Third-Party Services',
    body: 'Global Cloudshift implements technical SEO best practices (semantic HTML, meta tags, canonical URLs, sitemaps, Open Graph previews, and Core Web Vitals optimization). Because search engine rankings depend on external algorithms and competition, specific ranking positions cannot be guaranteed.',
  },
  {
    num: '09',
    title: 'Cancellation & Refund Policy',
    body: 'Clients may cancel their monthly subscription at any time prior to the next billing date by messaging us on WhatsApp (+91 98737 21207). Active services continue through the end of the current paid billing cycle. Fees already paid for completed setup or active monthly cycles are non-refundable.',
  },
  {
    num: '10',
    title: 'Acceptable Use & Prohibited Content',
    body: 'Websites hosted or managed by Global Cloudshift must comply with applicable Indian and international laws. We reserve the right to refuse or suspend services for websites involving illegal products, fraud, malware, phishing, hate speech, or copyright infringement.',
  },
  {
    num: '11',
    title: 'Privacy, Confidentiality & Data Protection',
    body: 'Information shared via WhatsApp, email, or project onboarding is kept strictly confidential and used solely to deliver and support your website. We never sell, rent, or disclose client information to unauthorized third parties.',
  },
  {
    num: '12',
    title: 'Limitation of Liability & Contact',
    body: 'Global Cloudshift strives for maximum uptime and reliability via cloud CDN infrastructure, but shall not be liable for indirect, incidental, or consequential damages arising from third-party outages, registrar issues, or force majeure events. For any questions regarding these terms, contact us on WhatsApp at +91 98737 21207 or visit globalcloudshift.com.',
  },
];

export function TermsPage() {
  return (
    <div className="info-page">
      <header className="hero">
        <div className="editorial-container">
          <div className="hero-top-row">
            <span className="hero-eyebrow">LEGAL &amp; POLICIES</span>
            <span className="hero-count">12 CLAUSES · UPDATED 2026</span>
          </div>
          <h1 className="hero-title" style={{ maxWidth: '16ch' }}>
            Terms &amp; <em>Conditions</em>
          </h1>
          <p className="hero-subtitle">
            Comprehensive, transparent terms governing Global Cloudshift website
            design, e-commerce development, hosting, and monthly maintenance
            services.
          </p>
        </div>
      </header>

      <section className="info-section">
        <div className="editorial-container terms-list">
          {TERMS_SECTIONS.map((sec) => (
            <article key={sec.num} className="terms-item">
              <span className="pricing-index">{sec.num}</span>
              <div>
                <h2 className="info-heading">{sec.title}</h2>
                <p className="info-text">{sec.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
