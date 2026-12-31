import { SITE } from '../data/content';
import { MapFrame } from './Skeleton';
import { mapEmbed, mapLink, PREVIEW } from '../lib/site';
import type { AppRoute } from './Navbar';

/** The second and third facts end with a link to the page that backs them up. */
const LINKS: ([AppRoute, string] | null)[] = [null, ['work', 'Open the demo sites'], ['pricing', 'See the plans']];

export function AboutPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <main>
      <header className="page-head"><div className="wrap">
        <h1>{SITE.pages.about.title}</h1>
        <p>{SITE.pages.about.intro}</p>
      </div></header>
      <section className="wrap page-body facts">
        {SITE.about.facts.map((f, i) => {
          const link = LINKS[i];
          return (
            <div key={i}>
              <h2>{f.title}</h2>
              <p>{f.body}</p>
              {link && <button type="button" className="btn btn-line" onClick={() => onNavigate(link[0])}>{link[1]}</button>}
            </div>
          );
        })}
      </section>
      <section className="office">
        <div className="wrap office-grid">
          <div>
            <h2>{SITE.about.officeTitle}</h2>
            <p>{SITE.contact.address}</p>
            <a className="btn btn-dark" href={mapLink()} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
          </div>
          {!PREVIEW && <MapFrame title={`Global Cloudshift office, ${SITE.contact.shortAddress}`} src={mapEmbed()} />}
        </div>
      </section>
    </main>
  );
}
