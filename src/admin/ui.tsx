import { createContext, useContext, useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, GripVertical, ImageUp, Plus, Trash2 } from 'lucide-react';
import { getAt, type Content, type Path } from './store';

export interface Admin {
  data: Content;
  set: (path: Path, value: unknown) => void;
  /** Moves the preview to the place being edited. */
  look: (page: string, part?: string) => void;
  say: (text: string, bad?: boolean) => void;
}
export const AdminContext = createContext<Admin>(null!);
export const useAdmin = () => useContext(AdminContext);

export function Group({ title, note, part, page = '/', children }: { title: string; note?: string; part?: string; page?: string; children: ReactNode }) {
  const { look } = useAdmin();
  return (
    <section className="gcp-group" onFocusCapture={() => look(page, part)}>
      <h2>{title}</h2>
      {note && <p className="gcp-note">{note}</p>}
      {children}
    </section>
  );
}

interface TextProps { path: Path; label: string; hint?: string; rows?: number; mode?: 'url' | 'numeric' | 'text'; clean?: (v: string) => string; placeholder?: string }

export function Text({ path, label, hint, rows, mode, clean, placeholder }: TextProps) {
  const { data, set } = useAdmin();
  const id = useId();
  const props = {
    id, placeholder, value: (getAt(data, path) ?? '') as string, 'aria-describedby': hint ? `${id}-h` : undefined,
    onChange: (e: { target: { value: string } }) => set(path, clean ? clean(e.target.value) : e.target.value),
  };
  return (
    <div className="gcp-field">
      <label htmlFor={id}>{label}</label>
      {rows ? <textarea rows={rows} {...props} /> : <input inputMode={mode} {...props} />}
      {hint && <small id={`${id}-h`}>{hint}</small>}
    </div>
  );
}

/** One line of the box is one item of the list. */
export function Lines({ path, label, hint, rows = 5, gap = '\n' }: { path: Path; label: string; hint?: string; rows?: number; gap?: string }) {
  const { data, set } = useAdmin();
  const id = useId();
  const list = getAt(data, path) as string[];
  const [text, setText] = useState(() => list.join(gap));
  const read = (v: string) => v.split('\n').map((l) => l.trim()).filter(Boolean);
  // Follow undo and restores, but never fight the person who is typing.
  const shown = JSON.stringify(read(text)) === JSON.stringify(list) ? text : list.join(gap);
  return (
    <div className="gcp-field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={rows} value={shown} onChange={(e) => { setText(e.target.value); set(path, read(e.target.value)); }} />
      {hint && <small>{hint}</small>}
    </div>
  );
}

function shrink(file: File, width: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This file is not a picture we can read. Use JPG, PNG or WebP.')); };
    img.onload = () => {
      const scale = Math.min(1, width / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const webp = canvas.toDataURL('image/webp', 0.82);
      resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82));
    };
    img.src = url;
  });
}

export function Picture({ path, label, hint, width, tall }: { path: Path; label: string; hint?: string; width: number; tall?: boolean }) {
  const { data, set, say } = useAdmin();
  const [over, setOver] = useState(false);
  const src = getAt(data, path) as string | undefined;
  const take = (file?: File) => { if (file) shrink(file, width).then((v) => set(path, v), (e: Error) => say(e.message, true)); };
  return (
    <div className="gcp-field">
      <span className="gcp-label">{label}</span>
      <label className={`gcp-pic${tall ? ' is-tall' : ''}${over ? ' is-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}>
        {src && <img src={src} alt="" />}
        <span><ImageUp size={18} aria-hidden="true" />{src ? 'Replace' : 'Choose a picture'}</span>
        <input type="file" accept="image/*" aria-label={label} onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      {hint && <small>{hint}</small>}
    </div>
  );
}

interface CollectionProps<T extends { id: string }> {
  name: 'projects' | 'plans' | 'posts' | 'faqs' | 'terms';
  noun: string;
  add: string;
  make: (id: string) => T;
  title: (item: T) => string;
  sub?: (item: T, index: number) => string;
  thumb?: (item: T) => string | undefined;
  /** Drawn after this many rows, for example to show where the homepage stops. */
  cut?: { after: number; text: string };
  extra?: (item: T) => ReactNode;
  look: (item: T | null) => [string, string?];
  children: (path: Path, item: T) => ReactNode;
}

export function Collection<T extends { id: string }>({ name, noun, add, make, title, sub, thumb, cut, extra, look: where, children }: CollectionProps<T>) {
  const { data, set, look, say } = useAdmin();
  const list = data[name] as unknown as T[];
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [over, setOver] = useState<number | null>(null);
  const from = useRef<number | null>(null);
  const index = list.findIndex((i) => i.id === openId);
  const open = list[index];

  const move = (a: number, b: number) => {
    if (a === b || b < 0 || b >= list.length) return;
    const next = [...list];
    next.splice(b, 0, ...next.splice(a, 1));
    set([name], next);
  };

  if (open) {
    return (
      <div className="gcp-detail" onFocusCapture={() => look(...where(open))}>
        <div className="gcp-detail-top">
          <button type="button" className="gcp-btn is-quiet" onClick={() => { setOpenId(null); look(...where(null)); }}><ArrowLeft size={18} />All {noun}s</button>
          <button type="button" className="gcp-btn is-quiet is-red" onClick={() => {
            set([name], list.filter((i) => i.id !== open.id));
            setOpenId(null);
            say(`Deleted "${title(open) || noun}". Press Undo to bring it back.`);
          }}><Trash2 size={17} />Delete</button>
        </div>
        <h2>{title(open) || `New ${noun}`}</h2>
        {children([name, index], open)}
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const drop = (e: DragEvent, i: number) => { e.preventDefault(); if (from.current !== null) move(from.current, i); from.current = null; setOver(null); };
  return (
    <>
      <div className="gcp-tools">
        {list.length > 7 && <input type="search" placeholder={`Find a ${noun}`} aria-label={`Find a ${noun}`} value={query} onChange={(e) => setQuery(e.target.value)} />}
        <button type="button" className="gcp-btn is-main" onClick={() => {
          const item = make(`new-${Date.now().toString(36)}`);
          set([name], [...list, item]);
          setQuery('');
          setOpenId(item.id);
          look(...where(item));
        }}><Plus size={18} />{add}</button>
      </div>
      <ul className="gcp-rows">
        {list.map((item, i) => {
          if (q && !title(item).toLowerCase().includes(q)) return null;
          const label = title(item) || `New ${noun}`;
          return (
            <li key={item.id} className={over === i ? 'is-over' : ''} draggable={!q}
              onDragStart={() => { from.current = i; }} onDragEnd={() => { from.current = null; setOver(null); }}
              onDragOver={(e) => { if (from.current !== null) { e.preventDefault(); setOver(i); } }} onDrop={(e) => drop(e, i)}>
              {cut && cut.after === i && !q && <p className="gcp-cut">{cut.text}</p>}
              <div className="gcp-row">
                <GripVertical className="gcp-grip" size={18} aria-hidden="true" />
                <button type="button" className="gcp-open" onClick={() => { setOpenId(item.id); look(...where(item)); }}>
                  {thumb && (thumb(item) ? <img src={thumb(item)} alt="" loading="lazy" /> : <i />)}
                  <span><b>{label}</b>{sub && <small>{sub(item, i)}</small>}</span>
                </button>
                {extra?.(item)}
                {!q && <>
                  <button type="button" className="gcp-icon" disabled={i === 0} aria-label={`Move ${label} up`} onClick={() => move(i, i - 1)}><ArrowUp size={17} /></button>
                  <button type="button" className="gcp-icon" disabled={i === list.length - 1} aria-label={`Move ${label} down`} onClick={() => move(i, i + 1)}><ArrowDown size={17} /></button>
                </>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
