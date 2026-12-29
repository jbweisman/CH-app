"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { FABRICS, PRODUCTS, getProduct, money, type Drape, type Fabric } from "./catalog";
import "./shop.css";

// Class names live in shop.css with a "ch-" prefix: s.hero -> "ch-hero".
export const s = new Proxy({} as Record<string, string>, { get: (_t, k) => `ch-${String(k)}` });

/* ── Bag (kept across pages, and in this browser between visits) ── */
export type BagLine = { slug: string; optionId: string; fabricId: string; qty: number };
type Bag = { lines: BagLine[]; add: (l: BagLine) => void; remove: (i: number) => void; open: boolean; setOpen: (o: boolean) => void };
const BagCtx = createContext<Bag | null>(null);
const KEY = "cushionhaus.bag.v1";

export function BagProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([]);
  const [open, setOpen] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
      // Restoring a saved bag after hydration is the intended use of an effect here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(saved)) setLines(saved.filter((l) => getProduct(l?.slug)));
    } catch { /* storage unavailable: start empty */ }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }, [lines]);
  const add = (l: BagLine) => {
    setLines((b) => {
      const i = b.findIndex((x) => x.slug === l.slug && x.optionId === l.optionId && x.fabricId === l.fabricId);
      if (i < 0) return [...b, l];
      const next = [...b]; next[i] = { ...next[i], qty: next[i].qty + l.qty }; return next;
    });
    setOpen(true);
  };
  const remove = (i: number) => setLines((b) => b.filter((_, j) => j !== i));
  return (
    <BagCtx.Provider value={{ lines, add, remove, open, setOpen }}>
      {children}
      <BagDrawer />
    </BagCtx.Provider>
  );
}
// Outside the provider (e.g. when Next.js renders a page on its own to check
// it), fall back to an empty bag that does nothing rather than failing.
const NO_BAG: Bag = { lines: [], add: () => {}, remove: () => {}, open: false, setOpen: () => {} };
export const useBag = () => useContext(BagCtx) ?? NO_BAG;

function BagDrawer() {
  const { lines, remove, open, setOpen } = useBag();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, setOpen]);
  if (!open) return null;
  const rows = lines.map((l) => {
    const p = getProduct(l.slug)!;
    const o = p.options.find((x) => x.id === l.optionId) ?? p.options[0];
    const f = FABRICS.find((x) => x.id === l.fabricId) ?? FABRICS[0];
    return { l, p, o, f };
  });
  const total = rows.reduce((t, r) => t + r.o.price * r.l.qty, 0);
  return (
    <div className={s.scrim} onClick={() => setOpen(false)}>
      <aside className={s.bag} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Your bag">
        <div className={s.bagHead}>
          <span className={s.bagTitle}>Your bag</span>
          <button type="button" className={s.close} onClick={() => setOpen(false)} aria-label="Close">×</button>
        </div>
        {rows.length === 0 ? <p className={s.empty}>Your bag is empty.</p> : (
          <>
            {rows.map(({ l, p, o, f }, i) => (
              <div key={`${l.slug}-${l.optionId}-${l.fabricId}`} className={s.line}>
                <span className={s.lineSwatch} style={{ background: f.color }} />
                <div className={s.lineText}>
                  <div>{p.name} {o.label}</div>
                  <div className={s.muted}>{f.name}{l.qty > 1 ? ` · Qty ${l.qty}` : ""}</div>
                </div>
                <div className={s.linePrice}>{money(o.price * l.qty)}</div>
                <button type="button" className={s.remove} aria-label="Remove" onClick={() => remove(i)}>×</button>
              </div>
            ))}
            <div className={s.total}><span>Total</span><span>{money(total)}</span></div>
            <div className={s.shipNote}>Free shipping</div>
            <button type="button" className={s.addBtn} disabled>Checkout</button>
            <p className={s.soon}>Checkout opens soon.</p>
          </>
        )}
      </aside>
    </div>
  );
}

/* ── Header with collection links ── */
export function SiteHeader({ active }: { active?: string }) {
  const { lines, setOpen } = useBag();
  const count = lines.reduce((t, l) => t + l.qty, 0);
  return (
    <>
      <div className={s.topBar} />
      <header className={s.header}>
        <Link href="/" className={s.wordmark}>Cushion Haus</Link>
        <button type="button" className={s.bagBtn} onClick={() => setOpen(true)} aria-label={`Bag, ${count} items`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          {count > 0 && <span className={s.bagCount}>{count}</span>}
        </button>
      </header>
      <nav className={s.nav} aria-label="Collections">
        {PRODUCTS.map((p) => (
          <Link key={p.slug} href={`/${p.slug}`} className={`${s.navLink} ${active === p.slug ? s.navOn : ""}`}>{p.name}</Link>
        ))}
      </nav>
    </>
  );
}

export function SiteFooter() {
  return <footer className={s.footer}><div className={s.wordmarkSm}>Cushion Haus</div></footer>;
}

/* ── A photo that shows a quiet placeholder until its file exists ── */
export function Photo({ src, alt, className, position }: { src: string; alt: string; className?: string; position?: string }) {
  const ref = useRef<HTMLImageElement | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  useEffect(() => {
    const im = ref.current; // an image can fail before React is listening
    if (im && im.complete && im.naturalWidth === 0) setFailedSrc(src);
  }, [src]);
  if (failedSrc === src) {
    return <div className={`${s.placeholder} ${className ?? ""}`} role="img" aria-label={alt}><span>{alt}</span></div>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={alt} className={className} style={position ? { objectPosition: position } : undefined} onError={() => setFailedSrc(src)} />;
}

export function Swatch({ f, selected, onPick, size = "sm" }: { f: Fabric; selected: boolean; onPick: () => void; size?: "sm" | "lg" }) {
  const ref = useRef<HTMLImageElement | null>(null);
  const [noImg, setNoImg] = useState(false);
  useEffect(() => {
    const im = ref.current; // the swatch file can fail before React is listening
    if (im && im.complete && im.naturalWidth === 0) setNoImg(true);
  }, []);
  return (
    <button type="button" onClick={onPick} aria-label={f.name} aria-pressed={selected}
      className={`${size === "lg" ? s.swatchLg : s.swatch} ${selected ? s.swatchOn : ""}`}
      style={{ background: f.color }}>
      {!noImg && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} src={f.swatch} alt="" onError={() => setNoImg(true)} />
      )}
    </button>
  );
}

// A photo whose cushions take on the selected fabric (see Drape in catalog.ts).
// The photo's own fabric shows the untouched original.
export function DrapedPhoto({ src, alt, className, position, drape, fabric }: { src: string; alt: string; className?: string; position?: string; drape?: Drape; fabric: Fabric }) {
  if (!drape) return <Photo src={src} alt={alt} className={className} position={position} />;
  const pos = position ?? "center";
  const mask = `url(${drape.mask})`;
  const original = fabric.id === drape.base;
  return (
    <div className={s.drape}>
      <Photo src={src} alt={alt} className={className} position={position} />
      <div aria-hidden className={s.drapeLayer} style={{ opacity: original ? 0 : 1 }}>
        <Photo src={drape.shade} alt="" className={className} position={position} />
        <div className={s.drapeTint}
          style={{ backgroundColor: fabric.tint, maskImage: mask, WebkitMaskImage: mask, maskPosition: pos, WebkitMaskPosition: pos }} />
      </div>
    </div>
  );
}
