import { Plus } from 'lucide-react';
import { FAQS, type FaqItem } from '../data/faqs';

export function Faqs({ items }: { items: FaqItem[] }) {
  return (
    <div className="faqs">
      {items.map((f) => (
        <details key={f.id}>
          <summary>{f.question}<Plus size={22} aria-hidden="true" /></summary>
          <p>{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqPage() {
  return (
    <main>
      <header className="page-head"><div className="wrap">
        <h1>Questions people ask us</h1>
        <p>Plans, timelines, domains and support.</p>
      </div></header>
      <div className="wrap page-body narrow"><Faqs items={FAQS} /></div>
    </main>
  );
}
