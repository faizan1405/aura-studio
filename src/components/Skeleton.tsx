import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { MapPin } from 'lucide-react';

/** Image that shimmers until it has loaded. The parent box must define the size. */
export function SmartImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  const [done, setDone] = useState<string>();
  const loaded = done === props.src;
  return (
    <>
      {!loaded && <span className="sk sk-fill" aria-hidden="true" />}
      <img
        {...props}
        // A cached image can finish before React attaches onLoad.
        ref={(img) => {
          if (img?.complete && !loaded) setDone(props.src);
        }}
        data-loaded={loaded}
        onLoad={() => setDone(props.src)}
        onError={() => setDone(props.src)}
      />
    </>
  );
}

export function MapFrame({ title, src }: { title: string; src: string }) {
  const [loaded, setLoaded] = useState(false);

  // Never leave the placeholder up forever if the frame does not report back.
  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), 12000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="office-map-wrap map-frame">
      {!loaded && (
        <div className="map-skeleton sk" role="status">
          <span className="map-skeleton-pin">
            <MapPin size={22} />
          </span>
          <span>Loading map…</span>
        </div>
      )}
      <iframe
        title={title}
        src={src}
        width="100%"
        height="320"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        data-loaded={loaded}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}

/** Shown while a page's code is downloading. */
export function PageSkeleton() {
  return (
    <div className="editorial-container sk-page" role="status" aria-label="Loading page">
      <span className="sk sk-line" style={{ width: '9rem' }} />
      <span className="sk sk-title" />
      <span className="sk sk-line" style={{ width: 'min(32rem, 90%)' }} />
      <div className="sk-grid">
        <span className="sk sk-card" />
        <span className="sk sk-card" />
        <span className="sk sk-card" />
      </div>
    </div>
  );
}
