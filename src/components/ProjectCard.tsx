import { useRef } from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import gsap from 'gsap';
import type { ProjectItem } from '../data/projects';

interface ProjectCardProps {
  project: ProjectItem;
  variant?: 'featured' | 'standard' | 'portrait';
  onCursorChange: (active: boolean) => void;
}

export function ProjectCard({
  project,
  variant = 'standard',
  onCursorChange,
}: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const visitRef = useRef<HTMLSpanElement>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);
  const formattedNumber = String(project.order).padStart(2, '0');

  const handleCardMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const card = cardRef.current;
    if (!card || window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(card, {
      rotateY: px * 9,
      rotateX: -py * 7,
      transformPerspective: 1000,
      duration: 0.4,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleCardMouseLeave = () => {
    onCursorChange(false);
    const card = cardRef.current;
    if (!card) return;
    gsap.to(card, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.6,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const ensureQuickTo = () => {
    const el = visitRef.current;
    if (!el || xToRef.current) return;
    xToRef.current = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    yToRef.current = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    const el = visitRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ensureQuickTo();
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.24;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.24;
    xToRef.current?.(x);
    yToRef.current?.(y);
  };

  const handleMouseLeave = () => {
    xToRef.current?.(0);
    yToRef.current?.(0);
  };

  const variantClass =
    variant === 'featured'
      ? 'is-featured'
      : variant === 'portrait'
        ? 'is-portrait'
        : '';

  const inquireUrl = `https://wa.me/919873721207?text=${encodeURIComponent(
    `Hi! I want to inquire about a website like "${project.name}" (${project.category}).`
  )}`;

  return (
    <article
      ref={cardRef}
      className={`project-card ${variantClass}`}
      onMouseEnter={() => onCursorChange(true)}
      onMouseMove={handleCardMouseMove}
      onMouseLeave={handleCardMouseLeave}
    >
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="project-media-mask"
        aria-label={`Visit ${project.name} website`}
      >
        <div className="project-media-inner">
          <img
            src={project.screenshot}
            alt={`${project.name} — ${project.category}`}
            className="project-image"
            width={1440}
            height={900}
            loading={project.order <= 2 ? 'eager' : 'lazy'}
            decoding="async"
          />
        </div>
      </a>

      <div className="project-meta">
        <div className="project-meta-left">
          <span className="project-number">{formattedNumber}</span>
          <div className="project-title-group">
            <h2 className="project-name">{project.name}</h2>
            <span className="project-category">{project.category}</span>
          </div>
        </div>

        <div className="project-meta-actions">
          <a
            href={inquireUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="project-inquire-btn"
            aria-label={`Inquire about ${project.name} on WhatsApp`}
          >
            <MessageCircle size={13} strokeWidth={1.75} />
            <span>Inquire</span>
          </a>

          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            ref={visitRef as unknown as React.RefObject<HTMLAnchorElement>}
            className="project-visit"
            onMouseMove={handleMouseMove as unknown as React.MouseEventHandler<HTMLAnchorElement>}
            onMouseLeave={handleMouseLeave}
          >
            <span>Visit Website</span>
            <span className="project-visit-arrow" aria-hidden="true">
              <ArrowUpRight size={14} strokeWidth={1.75} />
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}
