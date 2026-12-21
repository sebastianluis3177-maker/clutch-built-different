import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { money, type Product } from "@/lib/shop";
import type { SiteContent } from "@/lib/site-content";

const btn = "rounded-full bg-primary px-6 py-3 text-center font-narrow text-sm font-bold tracking-widest text-primary-foreground uppercase hover:opacity-90 disabled:opacity-50";

export function ProductCard({ p, c, preview, onOrdered }: { p: Product; c: SiteContent; preview?: boolean; onOrdered?: () => void }) {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const main = p.images[active] ?? p.images[0];
  const left = p.sizes.reduce((n, s) => n + Math.max(0, Number(s.stock) || 0), 0);
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div>
        {main ? <img src={main.url} alt={main.alt || p.name} width={1100} height={733} className="aspect-[3/2] w-full rounded-xl border border-border object-cover" />
          : <div className="flex aspect-[3/2] items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">No photo yet</div>}
        {p.images.length > 1 && (
          <div className="mt-3 grid grid-cols-4 gap-3">
            {p.images.map((img, i) => (
              <button key={i} onClick={() => setActive(i)} aria-label={img.alt || `Photo ${i + 1}`} className={`overflow-hidden rounded-lg border ${i === active ? "border-accent" : "border-border"}`}>
                <img src={img.url} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div>
        <h3 className="font-display text-4xl font-black tracking-tight">{p.name}</h3>
        <p className="mt-3 font-display text-3xl font-black">{money(p.price_cents)} {p.shipping_cents > 0 && <span className="text-base font-semibold text-muted-foreground">+ {money(p.shipping_cents)} shipping</span>}</p>
        <p className="mt-4 text-muted-foreground">{p.description}</p>
        {p.features.length > 0 && <ul className="mt-5 space-y-1.5 text-sm">{p.features.map((f, i) => <li key={i}>✦ {f}</li>)}</ul>}
        <div className="mt-6 grid grid-cols-4 gap-2">
          {p.sizes.map((s) => {
            const out = Number(s.stock) <= 0;
            return (
              <button key={s.size} disabled={out} onClick={() => setSize(s.size)}
                className={`rounded-lg border p-3 text-center transition disabled:opacity-40 ${size === s.size ? "border-accent bg-accent text-accent-foreground" : "border-border hover:border-foreground/50"}`}>
                <div className="font-display text-xl font-black">{s.size}</div>
                <div className="text-[11px]">{out ? "Sold out" : `${s.stock} left`}</div>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{left > 0 ? `${left} left in total.` : "Sold out."}</p>
        <button className={`${btn} mt-5 w-full py-4`} disabled={!size || left === 0} onClick={() => setOpen(true)}>
          {size ? `${c.product.buyLabel} — size ${size}` : "Pick a size"}
        </button>
        <p className="mt-3 text-xs text-muted-foreground">{c.product.finePrint}</p>
      </div>
      {size && <OrderDialog open={open} onOpenChange={setOpen} p={p} size={size} c={c} preview={preview} onOrdered={onOrdered} />}
    </div>
  );
}

function OrderDialog({ open, onOpenChange, p, size, c, preview, onOrdered }: { open: boolean; onOpenChange: (o: boolean) => void; p: Product; size: string; c: SiteContent; preview?: boolean; onOrdered?: () => void }) {
  const [f, setF] = useState({ name: "", instagram: "", email: "", phone: "", delivery: "ship", addressLine: "", unit: "", city: "", state: "", zip: "", pay: "Greenlight", note: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ number: number; total: number } | null>(null);
  const total = p.price_cents + (f.delivery === "ship" ? p.shipping_cents : 0);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (preview) { setErr("This is the editor preview — orders work on the real site."); return; }
    setBusy(true); setErr("");
    const address = [f.addressLine, f.unit, [f.city, f.state, f.zip].filter(Boolean).join(", ")].filter(Boolean).join(", ");
    const { data, error } = await supabase.rpc("place_order", {
      _product_id: p.id, _size: size, _name: f.name, _instagram: f.instagram, _email: f.email,
      _delivery: f.delivery, _address: f.delivery === "ship" ? address : "", _pay_method: f.pay, _note: `${f.phone ? `Phone: ${f.phone}. ` : ""}${f.note}`,
    });
    setBusy(false);
    if (error) { setErr(error.message); return; }
    const row = data?.[0];
    setDone({ number: row?.order_number ?? 0, total: row?.total_cents ?? total });
    onOrdered?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{done ? `Order #${done.number} placed` : c.checkout.title}</DialogTitle></DialogHeader>
        {done ? (
          <div className="space-y-4">
            <p className="text-muted-foreground">{c.checkout.thankYou}</p>
            <p className="text-2xl font-black">Total: {money(done.total)}</p>
            {f.pay === "Greenlight" && <a href={c.checkout.payLink} target="_blank" rel="noreferrer" className={`${btn} block`}>{c.checkout.payLabel} — {money(done.total)}</a>}
            {f.pay === "Cash App" && <a href={c.instagram} target="_blank" rel="noreferrer" className={`${btn} block`}>DM us for the Cash App</a>}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <p className="text-sm text-muted-foreground">{p.name} · size {size}</p>
            <Field id="o-name" label="Your name"><Input id="o-name" required maxLength={100} value={f.name} onChange={set("name")} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="o-ig" label="Instagram"><Input id="o-ig" placeholder="@you" value={f.instagram} onChange={set("instagram")} /></Field>
              <Field id="o-email" label="Email"><Input id="o-email" type="email" required value={f.email} onChange={set("email")} /></Field>
            </div>
            <Field id="o-phone" label="Phone"><Input id="o-phone" type="tel" required autoComplete="tel" value={f.phone} onChange={set("phone")} /></Field>
            <Field id="o-del" label="Delivery">
              <select id="o-del" value={f.delivery} onChange={set("delivery")} className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm">
                <option value="ship">Ship it ({money(p.shipping_cents)})</option><option value="pickup">Free pickup in NYC</option>
              </select>
            </Field>
            {f.delivery === "ship" && <>
              <Field id="o-address" label="Street address"><Input id="o-address" required autoComplete="street-address" maxLength={200} value={f.addressLine} onChange={set("addressLine")} /></Field>
              <Field id="o-unit" label="Apartment / unit (optional)"><Input id="o-unit" autoComplete="address-line2" maxLength={80} value={f.unit} onChange={set("unit")} /></Field>
              <div className="grid grid-cols-3 gap-3">
                <Field id="o-city" label="City"><Input id="o-city" required autoComplete="address-level2" value={f.city} onChange={set("city")} /></Field>
                <Field id="o-state" label="State"><Input id="o-state" required autoComplete="address-level1" value={f.state} onChange={set("state")} /></Field>
                <Field id="o-zip" label="ZIP code"><Input id="o-zip" required autoComplete="postal-code" inputMode="numeric" value={f.zip} onChange={set("zip")} /></Field>
              </div>
            </>}
            <Field id="o-pay" label="How you'll pay">
              <select id="o-pay" value={f.pay} onChange={set("pay")} className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm">
                <option>Greenlight</option><option>Cash App</option>{f.delivery === "pickup" && <option>Cash at pickup</option>}
              </select>
            </Field>
            <Field id="o-note" label="Note (optional)"><Textarea id="o-note" rows={2} maxLength={1000} value={f.note} onChange={set("note")} /></Field>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button type="submit" disabled={busy} className={`${btn} w-full`}>{busy ? "Placing…" : `Place order — ${money(total)}`}</button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div className="space-y-1"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

export function ContactForm({ c, preview }: { c: SiteContent; preview?: boolean }) {
  const [f, setF] = useState({ name: "", email: "", instagram: "", body: "" });
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (preview) { setErr("This is the editor preview."); return; }
    if (!f.email && !f.instagram) { setErr("Add your email or Instagram so we can reply."); return; }
    setState("busy"); setErr("");
    const { error } = await supabase.from("messages").insert({ name: f.name, email: f.email, instagram: f.instagram, body: f.body });
    if (error) { setErr("Couldn't send. Try again."); setState("idle"); return; }
    setState("done");
  };
  if (state === "done") return <p className="mt-6 text-accent">{c.contact.thankYou}</p>;
  return (
    <form onSubmit={submit} className="mt-6 space-y-3">
      <Input aria-label="Name" placeholder="Name" required maxLength={100} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input aria-label="Email" type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Input aria-label="Instagram" placeholder="@instagram" value={f.instagram} onChange={(e) => setF({ ...f, instagram: e.target.value })} />
      </div>
      <Textarea aria-label="Message" placeholder="Your message" required maxLength={2000} rows={4} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button type="submit" disabled={state === "busy"} className={btn}>{state === "busy" ? "Sending…" : "Send message"}</button>
    </form>
  );
}
