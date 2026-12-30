"use client";
import { useEffect, useRef, useState } from "react";
import { FABRICS, getProduct, money } from "./catalog";
import { DrapedPhoto, Photo, SiteFooter, SiteHeader, Swatch, s, useBag } from "./ui";

export default function ProductPage({ slug }: { slug: string }) {
  const p = getProduct(slug)!;
  const { add } = useBag();
  const [optionId, setOptionId] = useState(p.options[0].id);
  const [qty, setQty] = useState(1);
  const [fabricId, setFabricId] = useState(p.images.hero.drape?.base ?? FABRICS[0].id); // start on the fabric in the photos
  const [view, setView] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [showBar, setShowBar] = useState(false);
  const buyRef = useRef<HTMLDivElement | null>(null);
  const productRef = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const swatchRow = useRef<HTMLDivElement | null>(null);

  const option = p.options.find((o) => o.id === optionId) ?? p.options[0];
  const fabric = FABRICS.find((f) => f.id === fabricId) ?? FABRICS[0];
  const gallery = option.gallery ?? p.images.gallery; // a size can have its own photos
  const n = gallery.length;

  // Mobile buy bar: shown once the main "Add to bag" button scrolls out of view.
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Fabric picked on the listing page arrives as ?fabric=<Sunbrella item>
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("fabric");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL is only readable after mount
    if (id && FABRICS.some((f) => f.id === id)) setFabricId(id);
  }, []);
  // Keep the selected swatch visible in the sideways-scrolling row (phones)
  useEffect(() => {
    const row = swatchRow.current, on = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && on && row.scrollWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [fabricId]);
  const pickFabric = (id: string) => {
    setFabricId(id);
    const u = new URL(window.location.href); u.searchParams.set("fabric", id);
    window.history.replaceState(null, "", u);
  };

  const addToBag = () => add({ slug: p.slug, optionId: option.id, fabricId, qty });
  const toProduct = () => productRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const accordions = [
    { id: "sizes", title: "Cushion sizes", rows: option.cushions.map((c) => [`${c.part} × ${c.count}`, c.dims]) },
    ...(p.overall ? [{ id: "overall", title: "Furniture size", rows: p.overall.map((d) => [d.label, d.value]) }] : []),
    { id: "details", title: "Details", rows: [["SKU", option.item + fabric.code], ["Fabric", `Sunbrella® ${fabric.name}`], ["Shipping", "Free"]] },
  ];

  return (
    <div className={s.page}>
      <SiteHeader active={p.slug} />

      {/* PRODUCT */}
      <section ref={productRef} className={`${s.product} ${p.comparison ? s.productHasCompare : ""}`}>
        <div className={s.gallery}>
          <div className={s.mainView}
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null;
              if (Math.abs(dx) > 40) setView((v) => (v + (dx < 0 ? 1 : -1) + n) % n);
            }}>
            <DrapedPhoto key={gallery[view].src} src={gallery[view].src} alt={gallery[view].alt} className={s.mainImg} drape={gallery[view].drape} fabric={fabric} />
            <div className={s.dots}>
              {gallery.map((g, i) => (
                <button key={g.src} type="button" aria-label={`Photo ${i + 1}`} onClick={() => setView(i)}
                  className={i === view ? s.dotOn : s.dot} />
              ))}
            </div>
          </div>
          <div className={s.thumbs}>
            {gallery.map((g, i) => (
              <button key={g.src} type="button" onClick={() => setView(i)} aria-label={g.alt}
                className={`${s.thumb} ${i === view ? s.thumbOn : ""}`}>
                <DrapedPhoto src={g.src} alt={g.alt} className={s.thumbImg} drape={g.drape} fabric={fabric} />
              </button>
            ))}
          </div>
        </div>

        <div className={s.details}>
          <p className={s.fits}>{p.fits}</p>
          <h1 className={s.name}>{p.title}</h1>
          <div className={s.priceRow}>
            <p className={s.price}>{money(option.price)}</p>
            <span className={s.shipBadge}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7zM6 18.5a1.5 1.5 0 1 0 0-.01M17 18.5a1.5 1.5 0 1 0 0-.01" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>
              Free shipping
            </span>
          </div>

          {/* FABRIC: boxed, right under the price so the photo and swatches share one screen */}
          <div className={s.fabricBox}>
            <div className={s.fieldHead}>
              <span>Fabric</span><span className={s.fabricName}>{fabric.name}</span>
            </div>
            <div ref={swatchRow} className={s.swatches}>
              {FABRICS.map((f) => <Swatch key={f.id} f={f} selected={f.id === fabricId} onPick={() => pickFabric(f.id)} />)}
            </div>
            <p className={s.brandNote}>Sunbrella® performance fabric</p>
          </div>

          {p.options.length > 1 && (
            <>
              <div className={s.fieldHead}><span>Size</span></div>
              <div className={s.options}>
                {p.options.map((o) => (
                  <button key={o.id} type="button" aria-pressed={o.id === optionId}
                    className={`${s.option} ${o.id === optionId ? s.optionOn : ""}`} onClick={() => { setOptionId(o.id); setView(0); }}>
                    <span>{o.label}</span><span className={s.optionPrice}>{money(o.price)}</span>
                  </button>
                ))}
              </div>
            </>
          )}


          <div ref={buyRef} className={s.buyRow}>
            <div className={s.qty} aria-label="Quantity">
              <button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
            </div>
            <button type="button" className={s.addBtn} onClick={addToBag}>
              Add to bag{qty > 1 ? ` · ${money(option.price * qty)}` : ""}
            </button>
          </div>
          <p className={s.shipLine}><strong>Free shipping</strong> to your door on every order.</p>

          <div className={s.fieldHead}><span>What&rsquo;s included</span></div>
          <div className={s.included}>
            {option.includes.map((it) => (
              <div key={it.label} className={s.includedItem}>
                <span className={s.includedCount}>{it.count}</span><span>{it.label}</span>
              </div>
            ))}
          </div>

          {accordions.map((acc) => (
            <div key={acc.id} className={s.acc}>
              <button type="button" className={s.accHead} aria-expanded={open === acc.id}
                onClick={() => setOpen(open === acc.id ? null : acc.id)}>
                <span>{acc.title}</span><span className={s.accSign}>{open === acc.id ? "−" : "+"}</span>
              </button>
              {open === acc.id && (
                <div className={s.accBody}>
                  {acc.rows.map(([k, v]) => <div key={k} className={s.accRow}><span>{k}</span><span>{v}</span></div>)}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* PRICE COMPARISON: third column on desktop / iPad landscape, under the photos on iPad portrait */}
        {p.comparison && (() => {
          const c = p.comparison;
          const num = (v: string) => Number(v.replace(/[^0-9.]/g, "")) || 0;
          const ours = c.rows.find((r) => r.ours);
          const newSet = c.rows.find((r) => !r.ours && num(r.price) > 0);
          const save = ours && newSet ? num(newSet.price) - num(ours.price) : 0;
          return (
            <aside className={s.compareSide}>
              <h3 className={s.compareTitle}>Keep your frame. Refresh the comfort.</h3>
              {save > 0 && <p className={s.compareSave}><span>{money(save)}</span> less than buying a new set</p>}
              <div className={s.compareRows}>
                {c.rows.map((r) => (
                  <div key={r.label} className={`${s.compareRow} ${r.ours ? s.compareOurs : ""}`}>
                    <div><div className={s.compareLabel}>{r.label}</div><div className={s.muted}>{r.detail}</div></div>
                    <div className={s.comparePrice}>{r.price}</div>
                  </div>
                ))}
              </div>
              <p className={s.compareNote}>
                Price checked {c.checked}. <a href={c.source} target="_blank" rel="noopener noreferrer">Source</a>
              </p>
            </aside>
          );
        })()}
      </section>


      {/* EDITORIAL (hidden when a collection has no editorial photos) */}
      {p.images.editorial.length > 0 && (
        <section className={s.editorial}>
          {p.images.editorial.map((im) => <Photo key={im.src} src={im.src} alt={im.alt} className={s.editImg} />)}
        </section>
      )}

      {/* THE FABRICS */}
      <section className={s.fabrics}>
        <h3 className={s.sectionTitle}>Ten Sunbrella fabrics</h3>
        <div className={s.fabricGrid}>
          {FABRICS.map((f) => (
            <div key={f.id} className={s.fabricTile}>
              <Swatch f={f} size="lg" selected={f.id === fabricId} onPick={() => { pickFabric(f.id); toProduct(); }} />
              <span className={s.fabricLabel}>{f.name}</span>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />

      {/* MOBILE BUY BAR */}
      <div className={`${s.buyBar} ${showBar ? s.buyBarOn : ""}`} aria-hidden={!showBar}>
        <span className={s.buyBarDot} style={{ background: fabric.color }} />
        <span className={s.buyBarPrice}>{money(option.price * qty)}<span className={s.buyBarShip}>Free shipping</span></span>
        <button type="button" className={s.buyBarBtn} onClick={addToBag} tabIndex={showBar ? 0 : -1}>Add to bag</button>
      </div>
    </div>
  );
}
