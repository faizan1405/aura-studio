interface HeroProps {
  totalProjects: number;
  onNavigatePricing?: () => void;
}

export function Hero({ totalProjects, onNavigatePricing }: HeroProps) {
  const formattedCount = String(totalProjects).padStart(2, '0');

  return (
    <header className="hero editorial-container">
      <div className="hero-top-row">
        <span className="hero-eyebrow">Selected Projects</span>
        <div className="hero-top-actions">
          <span className="hero-count">{formattedCount} Curated Websites</span>
          {onNavigatePricing && (
            <button
              type="button"
              onClick={onNavigatePricing}
              className="hero-pricing-link"
            >
              Pricing
            </button>
          )}
        </div>
      </div>

      <h1 className="hero-title">
        <span className="line-wrap">
          <span className="line-inner">Selected <em>Work.</em></span>
        </span>
      </h1>

      <div className="hero-bottom-row">
        <p className="hero-subtitle">
          A collection of thoughtfully crafted digital experiences.
        </p>

        <div className="scroll-indicator" aria-hidden="true">
          <span>Scroll</span>
          <span className="scroll-line">
            <span className="scroll-line-dot" />
          </span>
        </div>
      </div>
    </header>
  );
}
