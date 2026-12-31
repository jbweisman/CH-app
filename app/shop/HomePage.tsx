"use client";
import Link from "next/link";
import { useState } from "react";
import { FABRICS, HOME_HERO, PRODUCTS, money, type Product } from "./catalog";
import { DrapedPhoto, Photo, SiteFooter, SiteHeader, s } from "./ui";

const SHOWN = 6; // swatches shown on a card before "+N"

function priceRange(p: Product) {
  const prices = p.options.map((o) => o.price);
  const lo = Math.min(...prices), hi = Math.max(...prices);
  return lo === hi ? money(lo) : `${money(lo)} – ${money(hi)}`;
}

// A collection card: pick a fabric on the card, and the product page opens with it selected.
function ProductCard({ p }: { p: Product }) {
  const [fabricId, setFabricId] = useState(p.images.hero.drape?.base ?? FABRICS[0].id);
  const fabric = FABRICS.find((f) => f.id === fabricId) ?? FABRICS[0];
  const href = `/${p.slug}?fabric=${fabric.id}`;
  const img = p.images.hero;
  return (
    <div className={s.card}>
      <Link href={href} className={s.cardImgWrap} aria-label={`${p.title} in ${fabric.name}`}>
        <DrapedPhoto src={img.src} alt={img.alt} className={s.cardImg} position={img.position} drape={img.drape} fabric={fabric} />
      </Link>
      <div className={s.cardSwatches}>
        {FABRICS.slice(0, SHOWN).map((f) => (
          <button key={f.id} type="button" aria-label={f.name} aria-pressed={f.id === fabricId} title={f.name}
            className={`${s.cardSwatch} ${f.id === fabricId ? s.cardSwatchOn : ""}`} style={{ background: f.color }}
            onClick={() => setFabricId(f.id)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.swatch} alt="" />
          </button>
        ))}
        {FABRICS.length > SHOWN && (
          <Link href={href} className={s.cardMore} aria-label="See all fabrics">+{FABRICS.length - SHOWN}</Link>
        )}
      </div>
      <Link href={href} className={s.cardText}>
        <span className={s.cardName}>{p.title}</span>
        <span className={s.cardFits}>{p.fits}</span>
        <span className={s.cardPrice}>{priceRange(p)}</span>
        <span className={s.cardShip}>Free shipping</span>
      </Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className={s.page}>
      <SiteHeader />

      <section className={s.hero}>
        <Photo src={HOME_HERO.src} alt={HOME_HERO.alt} className={s.heroImg} />
        <div className={s.heroText}>
          <p className={s.eyebrow}>Sunbrella replacement cushions</p>
          <h1 className={s.heroTitle}>Made for the furniture you own.</h1>
          <a href="#collections" className={s.heroCta}>Shop collections</a>
        </div>
      </section>

      <section id="collections" className={s.plp}>
        <div className={s.plpHead}>
          <h2 className={s.plpTitle}>Outdoor Replacement Cushions</h2>
          <span className={s.muted}>{PRODUCTS.length} collections · {FABRICS.length} Sunbrella fabrics</span>
        </div>
        <div className={s.cards}>
          {PRODUCTS.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
