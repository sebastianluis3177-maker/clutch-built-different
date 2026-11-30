import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type CustomBlock = {
  id: string;
  visible: boolean;
  kicker: string;
  title: string;
  body: string;
  image: string;
  buttonLabel: string;
  buttonUrl: string;
};

export const builtInSections = ["hero", "marquee", "howToBuy", "product", "story", "sizeChart", "drop002", "faq", "contact"] as const;
export type BuiltInSection = (typeof builtInSections)[number];

export type SiteContent = {
  order: string[];
  customBlocks: CustomBlock[];
  brand: string;
  announcement: string;
  colors: { background: string; text: string; accent: string; button: string };
  sections: {
    howToBuy: boolean;
    marquee: boolean;
    product: boolean;
    story: boolean;
    sizeChart: boolean;
    drop002: boolean;
    faq: boolean;
    contact: boolean;
    stickyBar: boolean;
  };
  hero: {
    eyebrow: string;
    title: string;
    tagline: string;
    subtitle: string;
    countdownTo: string;
    countdownLabel: string;
    buttons: { label: string; url: string }[];
    note: string;
  };
  howToBuy: { title: string; steps: { title: string; body: string }[] };
  marquee: string;
  product: { kicker: string; title: string; buyLabel: string; finePrint: string };
  checkout: { title: string; payLink: string; payLabel: string; thankYou: string };
  contact: { kicker: string; title: string; body: string; thankYou: string };
  story: { title: string; paragraphs: string[] };
  sizeChart: {
    title: string;
    note: string;
    rows: { size: string; waist: string; outseam: string; inseam: string; leg: string }[];
  };
  drop002: {
    kicker: string;
    title: string;
    body: string;
    items: { title: string; body: string }[];
    footer: string;
  };
  faq: { title: string; items: { q: string; a: string }[] };
  instagram: string;
  footer: string;
};

export const defaultContent: SiteContent = {
  order: [...builtInSections],
  customBlocks: [],
  brand: "CLUTCH",
  announcement: "",
  colors: { background: "#0b0b0a", text: "#f3ead8", accent: "#c8ae86", button: "#f3ead8" },
  sections: {
    howToBuy: true,
    marquee: true,
    product: true,
    story: true,
    sizeChart: true,
    drop002: true,
    faq: true,
    contact: true,
    stickyBar: true,
  },
  hero: {
    eyebrow: "Preorders · Live now",
    title: "CLUTCH",
    tagline: "Built Different",
    subtitle: "The UES, mapped across a pair of mesh basketball shorts. 30 pieces. One run. No restocks.",
    countdownTo: "2026-11-27T18:00:00-05:00",
    countdownLabel: "Fri, Nov 27, 2026 · 6:00 PM ET",
    buttons: [
      { label: "Preorder — DM @clutchny1", url: "https://www.instagram.com/clutchny1/" },
      { label: "Pay $35 via Greenlight", url: "https://gl.me/u/qqMvQlZ6mTpb" },
    ],
    note: "$25 + shipping ($35 total) · Pay via Greenlight — or Cash App in the DM. Pick your size first, then DM @clutchny1 — first paid, first served.",
  },
  howToBuy: {
    title: "3 steps. That's it.",
    steps: [
      { title: "Pick your size", body: "S 29″, M 31″, L 33″, XL 35″. Waist runs small — between sizes, go up." },
      { title: "DM @clutchny1", body: "DM your size on Instagram. We'll confirm if it's still there." },
      { title: "Pay $35 via Greenlight", body: "$25 a pair plus shipping — $35 total. Or Cash App in the DM. Local pickup in NYC works too. No holds without payment. All sales final." },
    ],
  },
  marquee: "30 PIECES ✦ $25 + SHIPPING ✦ NO RESTOCKS ✦ ALL SALES FINAL ✦",
  product: { kicker: "Drop 01 — The Shop", title: "Shop the drop", buyLabel: "Order now", finePrint: "All sales final. No restocks." },
  checkout: {
    title: "Place your order",
    payLink: "https://gl.me/u/qqMvQlZ6mTpb",
    payLabel: "Pay via Greenlight",
    thankYou: "You're in! Pay the total below to lock it in — first paid, first served. We'll DM you to confirm.",
  },
  contact: { kicker: "Questions?", title: "Hit us up", body: "Send a message and we'll get back to you.", thankYou: "Got it — we'll get back to you soon." },

  story: {
    title: "Built Different isn't a slogan.",
    paragraphs: [
      "I'm Sebastian. 7th grade, Upper East Side. I grew up on these blocks — the 6 train, the corner store, the courts after school. One day I wanted shorts that actually looked like where I'm from, so I mapped the whole neighborhood and put it on mesh.",
      "Making them was the hard part. The first print came back with the map stretched out of shape. So the file got rebuilt from scratch — clean lines, straight grid, logo exactly where it belongs — until the print finally sat right.",
      "Then the easy way to sell them fell apart. No normal checkout. Most people would've quit there. I rebuilt the whole drop around DMs and Greenlight instead. 30 pairs. One run. No restocks.",
      "That's why the script on the inside of the pocket says \"clutch built different (on the inside).\" The outside is the map. The inside is everything it took to get here.",
    ],
  },
  sizeChart: {
    title: "Size chart",
    note: "Waist runs small. If you're between sizes, size up. Elastic waistband stretches about 12″ past the relaxed size.",
    rows: [
      { size: "S", waist: "29″", outseam: "16″", inseam: "5.5″", leg: "25″" },
      { size: "M", waist: "31″", outseam: "17″", inseam: "5.5″", leg: "26″" },
      { size: "L", waist: "33″", outseam: "18″", inseam: "5.5″", leg: "27″" },
      { size: "XL", waist: "35″", outseam: "19″", inseam: "5.5″", leg: "28″" },
    ],
  },
  drop002: {
    kicker: "Drop 002 · Form 001 · Coming soon",
    title: "Next stop: Drop 002",
    body: "Drop 01 was the map. Drop 002 is the ride that runs under it — the 6 train, Lexington Ave local, and everything that makes New York New York.",
    items: [
      { title: "The train", body: "The 6 — Lexington Ave local. Green and cream, like the real 6 train logo." },
      { title: "The cup", body: "The blue-and-white Anthora coffee cup. “We are happy to serve you.”" },
      { title: "The locals", body: "The subway itself — and yeah, a rat. It wouldn't be the 6 without one." },
    ],
    footer: "No date, no price, no full design until it's ready. First look drops on IG.",
  },
  faq: {
    title: "Before you ask",
    items: [
      { q: "How do I buy a pair?", a: "Pick your size, DM @clutchny1, then pay $35 total via Greenlight. First paid, first served." },
      { q: "How much?", a: "$25 a pair, plus shipping ($35 total). Free local pickup in NYC." },
      { q: "How many are there?", a: "30 total: 10 Small, 10 Medium, 5 Large, 5 XL. When a size is gone, it's gone." },
      { q: "What if I send the wrong amount?", a: "Send the exact total. If you send the wrong amount your shorts won't ship — pay the rest or get a refund. DM @clutchny1 either way." },
      { q: "Will there be a restock?", a: "No. Drop 01 is never re-run." },
      { q: "Can I return or exchange?", a: "All sales are final. Check the size chart before you buy." },
    ],
  },
  instagram: "https://www.instagram.com/clutchny1/",
  footer: "CLUTCH — Built Different. Upper East Side, NYC.",
};

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Fill any missing fields in saved content with defaults, so new settings always appear. */
export function mergeContent<T>(base: T, saved: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(saved) ? saved : base) as T;
  if (isObj(base)) {
    const out: Record<string, unknown> = { ...base };
    if (isObj(saved)) {
      for (const k of Object.keys(base)) out[k] = mergeContent(base[k], saved[k]);
    }
    return out as T;
  }
  return (saved === undefined || saved === null || typeof saved !== typeof base ? base : saved) as T;
}

/** Merge saved content over defaults and make sure every built-in section appears in the order list. */
export function normalizeContent(saved: unknown): SiteContent {
  const c = mergeContent(defaultContent, saved);
  const missing = builtInSections.filter((k) => !c.order.includes(k));
  return missing.length ? { ...c, order: [...c.order, ...missing] } : c;
}

export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: async (): Promise<SiteContent> => {
    const { data } = await supabase.from("site_content").select("data").eq("id", "main").maybeSingle();
    return normalizeContent(data?.data);
  },
});
