import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

interface HeroProps {
  totalProjects: number;
  onNavigatePricing?: () => void;
}

export function Hero({ totalProjects, onNavigatePricing }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-eyebrow, .hero-count', {
        y: 16,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
      })
        .from(
          '.hero-title .line-inner',
          {
            yPercent: 105,
            duration: 1,
            stagger: 0.12,
            ease: 'power4.out',
          },
          '-=0.45'
        )
        .from(
          '.hero-subtitle, .scroll-indicator',
          {
            y: 18,
            opacity: 0,
            duration: 0.75,
            stagger: 0.1,
          },
          '-=0.55'
        );
    },
    { scope: heroRef }
  );

  const formattedCount = String(totalProjects).padStart(2, '0');

  return (
    <header ref={heroRef} className="hero editorial-container">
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
          <span className="line-inner">Selected Work.</span>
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
