import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE } from '../data/content';
import { calm, fill } from '../lib/site';
import { Mock, type Change, type Kind } from './Mock';

type Line = { from: 'you' | 'us'; text: string; id: number };
const ORDER: Change[] = ['news', 'photo', 'hours', 'button'];

/** Send a sample WhatsApp message and the sample site changes: what "monthly updates" means, shown instead of told. */
export function ChangeDemo({ kind, name }: { kind: Kind; name: string }) {
  const info = SITE.samples[kind];
  const [done, setDone] = useState<ReadonlySet<Change>>(new Set());
  const [log, setLog] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);
  const count = useRef(0);

  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setDone(new Set()); setLog([]); setBusy(false);
  }, []);

  const send = useCallback((change: Change) => {
    const [ask, reply] = SITE.samples[kind].requests[change];
    setBusy(true);
    setLog((l) => [...l, { from: 'you', text: ask, id: count.current++ }]);
    timers.current.push(
      window.setTimeout(() => setDone((d) => new Set(d).add(change)), 1100),
      window.setTimeout(() => {
        setLog((l) => [...l, { from: 'us', text: reply, id: count.current++ }]);
        setBusy(false);
      }, 1500),
    );
  }, [kind]);

  useEffect(() => reset, [kind, reset]);

  // The first message sends itself once, so nobody has to guess what this does.
  useEffect(() => {
    if (calm()) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timers.current.push(window.setTimeout(() => { if (!touched.current) send('news'); }, 700));
    }, { threshold: 0.45 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, [send]);

  useEffect(() => { chat.current?.scrollTo({ top: chat.current.scrollHeight, behavior: 'smooth' }); }, [log, busy]);

  const left = ORDER.filter((c) => !done.has(c));
  return (
    <section className="change">
      <div className="wrap">
        <div className="change-head">
          <h2>{SITE.home.changeTitle}</h2>
          <p>{fill(SITE.home.changeText, name.trim() || 'the site')}</p>
        </div>
        <div ref={box} className="change-grid">
          <div className="change-site"><div className="frame-clip"><Mock kind={kind} name={name} on={done} /></div></div>
          <div className="talk">
            <div ref={chat} className="talk-log" role="log" aria-label="Sample chat">
              {log.length === 0 && <p className="talk-hint">Pick a message below.</p>}
              {log.map((l) => <p key={l.id} data-from={l.from}>{l.text}</p>)}
              {busy && <p data-from="us" className="talk-typing" aria-label="Typing"><i /><i /><i /></p>}
            </div>
            <div className="talk-ask">
              {left.map((c) => (
                <button key={c} type="button" disabled={busy} onClick={() => { touched.current = true; send(c); }}>{info.requests[c][0]}</button>
              ))}
              {left.length === 0 && <button type="button" disabled={busy} onClick={reset}>Start again</button>}
            </div>
          </div>
        </div>
        <p className="change-note">A sample chat. On your real site, our team makes the change after reading your message.</p>
      </div>
    </section>
  );
}
