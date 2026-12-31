import { MapFrame } from './Skeleton';
import { MAP_LINK, PREVIEW } from '../lib/site';
import type { AppRoute } from './Navbar';

export function AboutPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <main>
      <header className="page-head"><div className="wrap">
        <h1>A web studio you pay monthly</h1>
        <p>Global Cloudshift designs, builds and looks after websites from Connaught Place, New Delhi.</p>
      </div></header>
      <section className="wrap page-body facts">
        <div><h2>Why monthly</h2><p>A large bill up front stops many small businesses from getting a proper site, and a site nobody maintains goes stale. A monthly plan spreads the cost and keeps someone responsible for it.</p></div>
        <div><h2>What we build</h2><p>Portfolios, business sites and online stores, including stores with payments, shipping and order tracking. The demo sites are live, so you can judge the work before you message.</p>
          <button type="button" className="btn btn-line" onClick={() => onNavigate('work')}>Open the demo sites</button></div>
        <div><h2>What stays yours</h2><p>Your name, logo, photos and text belong to you. You can move up a plan as you grow, or cancel before the next billing date.</p>
          <button type="button" className="btn btn-line" onClick={() => onNavigate('pricing')}>See the plans</button></div>
      </section>
      <section className="office">
        <div className="wrap office-grid">
          <div>
            <h2>Find us in Connaught Place</h2>
            <p>Innov8 Coworking Space, Regal Building, Connaught Circle, Hanuman Road Area, New Delhi</p>
            <a className="btn btn-dark" href={MAP_LINK} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
          </div>
          {!PREVIEW && <MapFrame title="Global Cloudshift office, Innov8 Coworking Space, Connaught Place, New Delhi"
            src="https://maps.google.com/maps?q=Innov8%20Coworking%20Space%20Regal%20Building%20Connaught%20Place%20New%20Delhi&t=&z=16&ie=UTF8&iwloc=&output=embed" />}
        </div>
      </section>
    </main>
  );
}
