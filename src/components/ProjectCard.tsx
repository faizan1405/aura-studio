import { SmartImage } from './Skeleton';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import type { ProjectItem } from '../data/projects';

interface ProjectCardProps {
  project: ProjectItem;
  variant?: 'featured' | 'standard' | 'portrait';
}

export function ProjectCard({
  project,
  variant = 'standard',
}: ProjectCardProps) {
  const formattedNumber = String(project.order).padStart(2, '0');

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
      className={`project-card ${variantClass}`}
    >
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="project-media-mask"
        aria-label={`Visit ${project.name} website`}
      >
        <div className="project-media-inner">
          <SmartImage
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
            className="project-visit"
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
