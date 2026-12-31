// The product catalog: every collection the site sells, its size options,
// prices (retail with free shipping), cushion counts and dimensions.
// Source: Frame_Database_v1.xlsx (Data and SKU Builder tabs), Dec 2026.
// Photos go in /public/<slug>/ with the names below; until a file exists the
// page shows a soft placeholder in its place.

export type Cushion = { part: string; count: number; dims: string };
export type ProductOption = {
  id: string;
  label: string;   // size picker label
  item: string;    // SKU without the 2-digit fabric code (frame + cushion type), per Frame_Database_v1.xlsx SKU Builder
  price: number;
  includes: { count: number; label: string }[];
  cushions: Cushion[];
  gallery?: { src: string; alt: string; drape?: Drape }[]; // photos for this size only; falls back to the collection gallery
};
// Fabric "drape": a shaded copy of the photo (cushions neutral gray) plus a cushion mask.
// The page tints the masked area with the selected fabric color.
export type Drape = { shade: string; mask: string; base: string }; // base: fabric id already in the photo
// All Athena photos were shot in Cast Ash (40428-0000).
const athenaDrape = (name: string, v = 1): Drape => ({ shade: `/athena/${name}-shade.jpg?v=${v}`, mask: `/athena/${name}-mask.png?v=${v}`, base: "40428-0000" });

// Athena photos used by the size galleries
const A_SECTIONAL = { src: "/athena/hero.jpg?v=7", alt: "Member's Mark Athena L-Sectional, front view", drape: athenaDrape("hero") };
const A_CLUB = [
  { src: "/athena/club-front.jpg?v=5", alt: "Member's Mark Athena club chair cushion set in Cast Ash, front", drape: athenaDrape("club-front", 5) },
  { src: "/athena/club-right.jpg?v=3", alt: "Member's Mark Athena club chair cushion set in Cast Ash, angle", drape: athenaDrape("club-right", 3) },
  { src: "/athena/club-left.jpg?v=4", alt: "Member's Mark Athena club chair cushion set in Cast Ash, seat detail", drape: athenaDrape("club-left", 4) },
];
const A_CORNER = { src: "/athena/corner-front.jpg?v=2", alt: "Member's Mark Athena corner cushion set in Cast Ash", drape: athenaDrape("corner-front", 2) };

export type Product = {
  slug: string;
  name: string;
  title: string;
  fits: string;
  options: ProductOption[];
  overall?: { label: string; value: string }[];
  images: {
    hero: { src: string; alt: string; position?: string; drape?: Drape }; // position: CSS object-position for the crop
    gallery: { src: string; alt: string; drape?: Drape }[];
    editorial: { src: string; alt: string }[];
  };
  comparison?: {
    checked: string;
    source: string;
    rows: { label: string; detail: string; price: string; ours: boolean }[];
  };
};

const imgs = (slug: string, name: string) => ({
  hero: { src: `/${slug}/hero.jpg`, alt: `${name} with Cushion Haus cushions` },
  gallery: [
    { src: `/${slug}/gallery-01.jpg`, alt: `${name}, front` },
    { src: `/${slug}/gallery-02.jpg`, alt: `${name}, angle` },
    { src: `/${slug}/gallery-03.jpg`, alt: `${name} seat cushion` },
    { src: `/${slug}/gallery-04.jpg`, alt: `${name} back cushion` },
    { src: `/${slug}/gallery-05.jpg`, alt: `${name} cushion detail` },
  ],
  editorial: [
    { src: `/${slug}/detail-01.jpg`, alt: "Fabric close-up" },
    { src: `/${slug}/detail-02.jpg`, alt: "Cushion seam detail" },
  ],
});

const LUNA_SEAT = "24.9″ W × 24.9″ D × 5.9″ T";
const LUNA_BACK = "24.9″ W × 26.9″ H × 6.8″ T";
const NICOLET_SEAT = "24.7″ W × 25″ D × 5.9″ T";
const NICOLET_BACK = "24.7″ W × 13.1″ H × 4″ T";

export const PRODUCTS: Product[] = [
  {
    slug: "athena",
    name: "Athena",
    title: "Member's Mark Athena L‑Sectional Replacement Cushion Set",
    fits: "Fits the Sam's Club Member's Mark Athena L‑Sectional",
    options: [
      {
        id: "set",
        label: "L-Sectional set",
        gallery: [A_SECTIONAL, ...A_CLUB, A_CORNER],
        item: "1029C32ATH38CCSET",
        price: 1200, // $950 for 5 club chair sets + $250 for the corner set
        includes: [
          { count: 5, label: "Club chair cushion sets" },
          { count: 1, label: "Corner cushion set" },
        ],
        cushions: [
          { part: "Seat", count: 6, dims: "25″ W × 25.5″ D × 6″ T" },
          { part: "Back", count: 5, dims: "25″ W × 19.5″ H × 5″ T" },
          { part: "Short corner back", count: 1, dims: "27″ top / 20″ bottom W × 19.5″ H × 5″ T" },
          { part: "Long corner back", count: 1, dims: "31″ top / 23.5″ bottom W × 19.5″ H × 5″ T" },
        ],
      },
      {
        // One club chair cushion set, for replacing part of the sectional.
        id: "single",
        label: "Single club chair set",
        gallery: [A_SECTIONAL, ...A_CLUB],
        item: "1029C32ATH38CC",
        price: 190, // Frame Database Data tab: $950 for 5 club chair sets
        includes: [
          { count: 1, label: "Seat cushion" },
          { count: 1, label: "Back cushion" },
        ],
        cushions: [
          { part: "Seat", count: 1, dims: "25″ W × 25.5″ D × 6″ T" },
          { part: "Back", count: 1, dims: "25″ W × 19.5″ H × 5″ T" },
        ],
      },
      {
        // The corner cushion set on its own. Price from the Frame Database Data tab.
        id: "corner",
        label: "Corner cushion set",
        gallery: [A_SECTIONAL, A_CORNER],
        item: "1029C32ATH38CO",
        price: 250,
        includes: [
          { count: 1, label: "Seat cushion" },
          { count: 2, label: "Corner back cushions" },
        ],
        cushions: [
          { part: "Seat", count: 1, dims: "25″ W × 25.5″ D × 6″ T" },
          { part: "Short corner back", count: 1, dims: "27″ top / 20″ bottom W × 19.5″ H × 5″ T" },
          { part: "Long corner back", count: 1, dims: "31″ top / 23.5″ bottom W × 19.5″ H × 5″ T" },
        ],
      },
    ],
    overall: [{ label: "Sectional", value: "118″ W × 92.75″ D × 33.5″ H" }],
    images: {
      hero: { src: "/athena/hero.jpg?v=7", alt: "Member's Mark Athena L-Sectional with light cushions on a patio", position: "center 88%", drape: athenaDrape("hero") },
      gallery: [
        { src: "/athena/hero.jpg?v=7", alt: "Member's Mark Athena L-Sectional, front view", drape: athenaDrape("hero") },
        { src: "/athena/gallery-02.jpg?v=7", alt: "Member's Mark Athena L-Sectional, wide view", drape: athenaDrape("gallery-02") },
        { src: "/athena/gallery-03.jpg?v=7", alt: "Member's Mark Athena L-Sectional, side view", drape: athenaDrape("gallery-03") },
        { src: "/athena/gallery-04.jpg?v=7", alt: "Member's Mark Athena L-Sectional with armless chair pulled out", drape: athenaDrape("gallery-04") },
        { src: "/athena/gallery-05.jpg?v=7", alt: "Member's Mark Athena woven frame, close-up" },
      ],
      editorial: [], // five location shots, all in the gallery
    },
    comparison: {
      checked: "Dec 2026",
      source: "https://www.samsclub.com/ip/17766713345",
      rows: [
        { label: "Cushion Haus cushion set", detail: "5 club chair sets + 1 corner set", price: "$1,200", ours: true },
        { label: "New Member's Mark Athena 7-piece set, Sam's Club", detail: "Frame, benches, fire pit and cushions", price: "$2,299", ours: false },
        { label: "Member's Mark Athena replacement cushions, Sam's Club", detail: "Not sold separately", price: "—", ours: false },
      ],
    },
  },
  {
    slug: "luna",
    name: "Luna",
    title: "Luna Replacement Cushion Sets",
    fits: "Fits the Costco Agio Luna collection",
    options: [
      {
        id: "chair",
        label: "Swivel club chair",
        item: "1001A01LUN59CC",
        price: 225,
        includes: [{ count: 1, label: "Seat cushion" }, { count: 1, label: "Back cushion" }],
        cushions: [
          { part: "Seat", count: 1, dims: LUNA_SEAT },
          { part: "Back", count: 1, dims: LUNA_BACK },
        ],
      },
      {
        id: "loveseat",
        label: "Loveseat",
        item: "1001A01LUN21CC",
        price: 450,
        includes: [{ count: 2, label: "Seat cushions" }, { count: 2, label: "Back cushions" }],
        cushions: [
          { part: "Seat", count: 2, dims: LUNA_SEAT },
          { part: "Back", count: 2, dims: LUNA_BACK },
        ],
      },
    ],
    images: imgs("luna", "Luna"),
  },
  {
    slug: "nicolet",
    name: "Nicolet",
    title: "Nicolet Replacement Cushion Sets",
    fits: "Fits the Costco Agio Nicolet collection",
    options: [
      {
        id: "chair",
        label: "Swivel club chair",
        item: "1001A01NIC61CC",
        price: 225,
        includes: [{ count: 1, label: "Seat cushion" }, { count: 1, label: "Back cushion" }],
        cushions: [
          { part: "Seat", count: 1, dims: NICOLET_SEAT },
          { part: "Back", count: 1, dims: NICOLET_BACK },
        ],
      },
      {
        id: "sofa",
        label: "Sofa",
        item: "1001A01NIC11CC",
        price: 675,
        includes: [{ count: 3, label: "Seat cushions" }, { count: 3, label: "Back cushions" }],
        cushions: [
          { part: "Seat", count: 3, dims: NICOLET_SEAT },
          { part: "Back", count: 3, dims: NICOLET_BACK },
        ],
      },
    ],
    images: imgs("nicolet", "Nicolet"),
  },
];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const fromPrice = (p: Product) => Math.min(...p.options.map((o) => o.price));
export const money = (n: number) => `$${n.toLocaleString("en-US")}`;

// The 10 Sunbrella fabrics offered (Cast and Spectrum, Sunbrella Upholstery).
// Swatches load from Sunbrella's own product images. `color` is the fabric's measured
// color and shows if a swatch image fails. `tint` is that color calibrated to the Athena
// photos (shot in Cast Ash), used to recolor the cushions in draped photos.
// Source: sunbrella.com product pages (checked Dec 2026).
export type Fabric = { id: string; code: string; family: string; name: string; item: string; color: string; tint: string; swatch: string };
// Our Fabric Code (SKU positions 13-14) and Color Family, from Cushion_Haus_Fabric_Catalog_Template.xlsx.
const FABRIC_META: Record<string, [code: string, family: string]> = {
  "48080-0000": ["48", "Blue"], "40433-0000": ["49", "Gray"], "40428-0000": ["50", "Beige"],
  "48031-0000": ["51", "Beige"], "48094-0000": ["52", "Blue"], "48092-0000": ["53", "Green"],
  "48114-0000": ["54", "Beige"], "40456-0000": ["55", "Blue"], "49018-0000": ["56", "Brown"],
  "49016-0000": ["57", "Green"],
};
const SB = "https://www.sunbrella.com/media/catalog/product/";
const SZ = "?optimize=medium&bg-color=255,255,255&fit=bounds&height=480&width=480&canvas=480:480";
export const FABRICS: Fabric[] = ([
  ["Cast Ash", "40428-0000", "#afa292", "#dfd7ca", "4/0/40428-0000_53579078_1200.jpg"],
  ["Cast Pumice", "48114-0000", "#ebe2d3", "#f4f2ee", "4/8/48114-0000_64137125_1200.jpg"],
  ["Cast Silver", "40433-0000", "#c4bbb2", "#e9e5e1", "4/0/40433-0000_53579085_1200.jpg"],
  ["Spectrum Mushroom", "48031-0000", "#a6987e", "#dacfb2", "4/8/48031-0000_53579470_1200.jpg"],
  ["Cast Sage", "48092-0000", "#75796b", "#a5ac95", "4/8/48092-0000_53579486_1200.jpg"],
  ["Cast Hedge", "49016-0000", "#585d39", "#7a814f", "C/a/Cast-Hedge_49016-0000.jpg"],
  ["Cast Breeze", "48094-0000", "#668780", "#8ebeb5", "4/8/48094-0000_53579492_1200.jpg"],
  ["Cast Lagoon", "40456-0000", "#546c70", "#75969d", "4/0/40456-0000_53579095_1200.jpg"],
  ["Spectrum Indigo", "48080-0000", "#354154", "#495b74", "4/8/48080-0000_53579473_1200.jpg"],
  ["Cast Desert", "49018-0000", "#684330", "#905d43", "C/a/Cast-Desert_49018-0000.jpg"],
] as const).map(([name, item, color, tint, file]) => ({
  id: item, code: FABRIC_META[item][0], family: FABRIC_META[item][1], name, item, color, tint, swatch: SB + file + SZ,
}));

export const HOME_HERO = { src: "/home/hero.jpg", alt: "Outdoor seating with Cushion Haus cushions" };
