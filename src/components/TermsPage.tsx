import { SITE, TERMS } from '../data/content';
import { fill } from '../lib/site';

export function TermsPage() {
  return (
    <main>
      <header className="page-head"><div className="wrap">
        <h1>{SITE.pages.terms.title}</h1>
        <p>{SITE.pages.terms.intro}</p>
      </div></header>
      <ol className="wrap page-body narrow terms">
        {TERMS.map((t) => (
          <li key={t.id}><h2>{t.title}</h2><p>{fill(t.body)}</p></li>
        ))}
      </ol>
    </main>
  );
}
