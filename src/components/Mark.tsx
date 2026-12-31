import { ARC, LOOP, toPath } from '../scene/strands';

const arc = toPath(ARC);
const loop = toPath(LOOP);

/** The cloud mark as flat SVG: used in the footer and wherever 3D is not available. */
export function Mark({ className, mono }: { className?: string; mono?: boolean }) {
  return (
    <svg className={className} viewBox="40 36 1062 684" fill="none" strokeWidth="78" aria-hidden="true">
      {!mono && (
        <defs>
          <linearGradient id="mark" x1="90" y1="500" x2="1000" y2="420" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0a3dff" />
            <stop offset="1" stopColor="#05c07a" />
          </linearGradient>
        </defs>
      )}
      <path d={arc} stroke={mono ? 'currentColor' : 'url(#mark)'} />
      <path d={loop} stroke={mono ? 'currentColor' : 'url(#mark)'} />
    </svg>
  );
}
