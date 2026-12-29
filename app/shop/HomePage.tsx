"use client";
import Link from "next/link";
import { FABRICS, HOME_HERO, PRODUCTS, fromPrice, money } from "./catalog";
import { Photo, SiteFooter, SiteHeader, Swatch, s } from "./ui";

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

      <section id="collections" className={s.tiles}>
        {PRODUCTS.map((p) => (
          <Link key={p.slug} href={`/${p.slug}`} className={s.tile}>
            <Photo src={p.images.hero.src} alt={p.images.hero.alt} className={s.tileImg} />
            <div className={s.tileText}>
              <span className={s.tileName}>{p.name}</span>
              <span className={s.muted}>From {money(fromPrice(p))}</span>
            </div>
          </Link>
        ))}
      </section>

      <section className={s.fabrics}>
        <h3 className={s.sectionTitle}>Ten Sunbrella fabrics. Free shipping.</h3>
        <div className={s.fabricStrip}>
          {FABRICS.map((f) => <Swatch key={f.id} f={f} selected={false} onPick={() => {}} />)}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
