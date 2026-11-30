import { Fragment, type CSSProperties, type ReactNode } from "react";
import logo from "@/assets/logo.png";
import type { SiteContent } from "@/lib/site-content";
import { money, type Product } from "@/lib/shop";
import { ContactForm, ProductCard } from "./Shop";
import { Countdown } from "./Countdown";
import { SiteHeader } from "./SiteHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";



export function SitePage({ c, products, preview, onOrdered }: { c: SiteContent; products: Product[]; preview?: boolean; onOrdered?: () => void }) {

  const vars = {
    "--background": c.colors.background,
    "--foreground": c.colors.text,
    "--card-foreground": c.colors.text,
    "--accent": c.colors.accent,
    "--ring": c.colors.accent,
    "--primary": c.colors.button,
    "--primary-foreground": c.colors.background,
  } as CSSProperties;

  return (
    <div style={vars} className="min-h-screen bg-background font-sans text-foreground">
      {c.announcement && (
        <div className="bg-accent px-4 py-2 text-center text-sm font-semibold text-accent-foreground">{c.announcement}</div>
      )}
      <SiteHeader brand={c.brand} />
      {c.order.map((key) => {
    switch (key) {
      case "hero": return <Fragment key={key}><section className="relative overflow-hidden">
        <div className="map-grid absolute inset-0 opacity-60" aria-hidden />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 pt-16 pb-20 text-center">
          <img src={logo} alt={`${c.brand} logo`} width={120} height={112} className="h-24 w-auto sm:h-28" fetchPriority="high" />
          <p className="mt-8 font-narrow text-xs font-bold tracking-[0.3em] text-accent uppercase">{c.hero.eyebrow}</p>
          <h1 className="mt-3 font-display text-7xl leading-none font-black tracking-tight sm:text-[9rem]">{c.hero.title}</h1>
          <p className="mt-2 font-display text-2xl font-extrabold tracking-[0.35em] text-accent uppercase sm:text-4xl">{c.hero.tagline}</p>
          <p className="mt-6 max-w-md text-muted-foreground">{c.hero.subtitle}</p>
          <div className="mt-8"><Countdown to={c.hero.countdownTo} /></div>
          <p className="mt-4 text-sm font-semibold tracking-wide">{c.hero.countdownLabel}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {c.hero.buttons.map((b, i) => (
              <a key={i} href={b.url} target="_blank" rel="noreferrer"
                className={i === 0
                  ? "rounded-full bg-primary px-6 py-3 font-narrow text-sm font-bold tracking-widest text-primary-foreground uppercase transition hover:opacity-90"
                  : "rounded-full border border-foreground/40 px-6 py-3 font-narrow text-sm font-bold tracking-widest uppercase transition hover:bg-foreground/10"}>
                {b.label}
              </a>
            ))}
          </div>
          {c.hero.note && <p className="mt-6 max-w-xl text-xs text-muted-foreground">{c.hero.note}</p>}
        </div>
      </section></Fragment>;
      case "marquee": return c.sections.marquee === false ? null : <Fragment key={key}><div className="overflow-hidden border-y border-border bg-accent py-3 text-accent-foreground">
          <div className="animate-marquee flex w-max font-narrow text-sm font-bold tracking-[0.2em] whitespace-nowrap">
            {Array.from({ length: 8 }).map((_, i) => <span key={i} className="px-4">{c.marquee}</span>)}
          </div>
        </div></Fragment>;
      case "howToBuy": return c.sections.howToBuy === false ? null : <Fragment key={key}><section className="mx-auto max-w-6xl px-5 py-20">
          <Kicker>How to buy</Kicker>
          <H2>{c.howToBuy.title}</H2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {c.howToBuy.steps.map((s, i) => (
              <div key={i} className="rounded-xl border border-border bg-card/50 p-6">
                <div className="font-display text-5xl font-black text-accent">{i + 1}</div>
                <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </section></Fragment>;
      case "product": return c.sections.product === false ? null : (
        <section key={key} id="shop" className="mx-auto max-w-6xl space-y-20 px-5 py-20">
          <div><Kicker>{c.product.kicker}</Kicker><H2>{c.product.title}</H2></div>
          {products.length === 0 ? <p className="text-muted-foreground">Nothing in the shop right now.</p>
            : products.map((p) => <ProductCard key={p.id} p={p} c={c} preview={preview} onOrdered={onOrdered} />)}
        </section>
      );
      case "contact": return c.sections.contact === false ? null : (
        <section key={key} id="contact" className="mx-auto max-w-2xl px-5 py-20">
          <Kicker>{c.contact.kicker}</Kicker><H2>{c.contact.title}</H2>
          <p className="mt-3 text-muted-foreground">{c.contact.body}</p>
          <ContactForm c={c} preview={preview} />
        </section>
      );
      case "story": return c.sections.story === false ? null : <Fragment key={key}><section className="border-y border-border bg-card/40">
          <div className="mx-auto max-w-3xl px-5 py-20">
            <Kicker>The story</Kicker>
            <H2>{c.story.title}</H2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
              {c.story.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
        </section></Fragment>;
      case "sizeChart": return c.sections.sizeChart === false ? null : <Fragment key={key}><section className="mx-auto max-w-4xl px-5 py-20">
          <Kicker>Fit</Kicker>
          <H2>{c.sizeChart.title}</H2>
          <p className="mt-3 text-muted-foreground">{c.sizeChart.note}</p>
          <div className="mt-6 overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-card"><tr>{["Size", "Waist", "Outseam", "Inseam", "Leg opening"].map((h) => <th key={h} className="px-4 py-3 font-narrow tracking-widest uppercase">{h}</th>)}</tr></thead>
              <tbody>
                {c.sizeChart.rows.map((r, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="px-4 py-3 font-bold">{r.size}</td><td className="px-4 py-3">{r.waist}</td><td className="px-4 py-3">{r.outseam}</td><td className="px-4 py-3">{r.inseam}</td><td className="px-4 py-3">{r.leg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section></Fragment>;
      case "drop002": return c.sections.drop002 === false ? null : <Fragment key={key}><section id="drop002" className="relative overflow-hidden border-y border-border">
          <div className="pointer-events-none absolute -top-10 -right-10 font-display text-[20rem] leading-none font-black text-accent/10" aria-hidden>6</div>
          <div className="relative mx-auto max-w-6xl px-5 py-20">
            <Kicker>{c.drop002.kicker}</Kicker>
            <H2>{c.drop002.title}</H2>
            <p className="mt-4 max-w-2xl text-muted-foreground">{c.drop002.body}</p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {c.drop002.items.map((it, i) => (
                <div key={i} className="rounded-xl border border-border bg-card/50 p-6">
                  <h3 className="font-bold">{it.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{it.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted-foreground">{c.drop002.footer} <a href={c.instagram} target="_blank" rel="noreferrer" className="text-accent underline">Follow on Instagram</a></p>
          </div>
        </section></Fragment>;
      case "faq": return c.sections.faq === false ? null : <Fragment key={key}><section id="faq" className="mx-auto max-w-3xl px-5 py-20">
          <Kicker>FAQ</Kicker>
          <H2>{c.faq.title}</H2>
          <Accordion type="single" collapsible className="mt-6">
            {c.faq.items.map((f, i) => (
              <AccordionItem key={i} value={`q${i}`}>
                <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section></Fragment>;
      default: {
        const b = c.customBlocks.find((x) => x.id === key);
        return b && b.visible ? <CustomBlock key={key} b={b} /> : null;
      }
    }
  })}
      <footer className={`border-t border-border px-5 py-10 text-center text-sm text-muted-foreground ${c.sections.stickyBar ? "pb-28" : ""}`}>
        <img src={logo} alt="" width={40} height={37} loading="lazy" className="mx-auto mb-3 h-9 w-auto opacity-80" />
        <p>{c.footer}</p>
        <a href={c.instagram} target="_blank" rel="noreferrer" className="mt-2 inline-block text-accent">@clutchny1 on Instagram</a>
      </footer>

      {c.sections.stickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-4xl items-center justify-center gap-4 px-4 py-3 text-sm">
            <span className="hidden sm:inline">{products[0] && <><b>{money(products[0].price_cents)}</b> · </>}{c.hero.countdownLabel}</span>
            <a href="#shop" className="rounded-full bg-primary px-5 py-2 font-narrow text-xs font-bold tracking-widest text-primary-foreground uppercase">{c.product.buyLabel}</a>
          </div>
        </div>
      )}
    </div>
  );
}

function Kicker({ children }: { children: ReactNode }) {
  return <p className="font-narrow text-xs font-bold tracking-[0.3em] text-accent uppercase">{children}</p>;
}
function H2({ children }: { children: ReactNode }) {
  return <h2 className="mt-2 font-display text-4xl font-black tracking-tight sm:text-5xl">{children}</h2>;
}

function CustomBlock({ b }: { b: SiteContent["customBlocks"][number] }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2">
      <div className={b.image ? "" : "md:col-span-2 mx-auto max-w-3xl text-center"}>
        {b.kicker && <Kicker>{b.kicker}</Kicker>}
        {b.title && <H2>{b.title}</H2>}
        {b.body && <p className="mt-4 whitespace-pre-line text-muted-foreground">{b.body}</p>}
        {b.buttonLabel && b.buttonUrl && (
          <a href={b.buttonUrl} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 font-narrow text-sm font-bold tracking-widest text-primary-foreground uppercase hover:opacity-90">{b.buttonLabel}</a>
        )}
      </div>
      {b.image && <img src={b.image} alt={b.title} loading="lazy" className="w-full rounded-xl border border-border object-cover" />}
    </section>
  );
}
