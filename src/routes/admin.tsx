import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Json as DbJson } from "@/integrations/supabase/types";
import { builtInSections, defaultContent, siteContentQuery, type BuiltInSection, type SiteContent } from "@/lib/site-content";
import { SitePage } from "@/components/site/SitePage";
import { productsQuery } from "@/lib/shop";
import { Switch } from "@/components/ui/switch";
import { Eye, EyeOff, GripVertical, Monitor, Plus, Smartphone, Trash2 } from "lucide-react";
import { AdminGate, type TeamRole } from "@/components/admin/AdminGate";
import { AdminNav } from "@/components/admin/AdminNav";
import { FieldEditor, labelize } from "@/components/admin/FieldEditor";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — CLUTCH" },
      { name: "description", content: "Owner admin for the CLUTCH website." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin — CLUTCH" },
      { property: "og:description", content: "Owner admin for the CLUTCH website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return <AdminGate>{(_s, role) => <Editor role={role} />}</AdminGate>;
}

const sectionNames: Record<string, string> = {
  hero: "Top of page", marquee: "Scrolling banner", howToBuy: "How to buy", product: "Shop", contact: "Contact form",
  story: "Story", sizeChart: "Size chart", drop002: "Drop 002", faq: "FAQ",
};
const themeKeys = ["brand", "announcement", "colors", "checkout", "instagram", "footer"] as const;
type Sel = { kind: "theme"; key: (typeof themeKeys)[number] } | { kind: "section"; key: string };

function Editor({ role }: { role: TeamRole }) {
  const qc = useQueryClient();
  const { data } = useQuery(siteContentQuery);
  const { data: products = [] } = useQuery(productsQuery);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [sel, setSel] = useState<Sel>({ kind: "section", key: "hero" });
  const [saving, setSaving] = useState(false);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => { if (data && !draft) setDraft(data); }, [data, draft]);
  if (!draft) return <div className="p-10 text-muted-foreground">Loading…</div>;

  const dirty = JSON.stringify(draft) !== JSON.stringify(data);
  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from("site_content").upsert({ id: "main", data: draft as unknown as DbJson, updated_at: new Date().toISOString() });
    setSaving(false);
    if (error) { toast.error("Couldn't save. Try again."); return; }
    await qc.invalidateQueries({ queryKey: siteContentQuery.queryKey });
    toast.success("Published — it's live on the site.");
  };

  const isBuiltIn = (k: string): k is BuiltInSection => (builtInSections as readonly string[]).includes(k);
  const nameOf = (k: string) => sectionNames[k] ?? (draft.customBlocks.find((b) => b.id === k)?.title || "Custom section");
  const visible = (k: string) => isBuiltIn(k) ? (k === "hero" || draft.sections[k as keyof SiteContent["sections"]] !== false) : !!draft.customBlocks.find((b) => b.id === k)?.visible;
  const toggle = (k: string) => {
    if (k === "hero") return;
    if (isBuiltIn(k)) setDraft({ ...draft, sections: { ...draft.sections, [k]: !visible(k) } });
    else setDraft({ ...draft, customBlocks: draft.customBlocks.map((b) => (b.id === k ? { ...b, visible: !b.visible } : b)) });
  };
  const dropOn = (target: string) => {
    if (!dragKey || dragKey === target) return;
    const order = draft.order.filter((k) => k !== dragKey);
    order.splice(order.indexOf(target), 0, dragKey);
    setDraft({ ...draft, order });
  };
  const addSection = () => {
    const id = `custom-${Math.random().toString(36).slice(2, 8)}`;
    setDraft({ ...draft, order: [...draft.order, id], customBlocks: [...draft.customBlocks, { id, visible: true, kicker: "New", title: "New section", body: "Write something here.", image: "", buttonLabel: "", buttonUrl: "" }] });
    setSel({ kind: "section", key: id });
  };
  const deleteCustom = (id: string) => {
    setDraft({ ...draft, order: draft.order.filter((k) => k !== id), customBlocks: draft.customBlocks.filter((b) => b.id !== id) });
    setSel({ kind: "section", key: "hero" });
  };

  const custom = sel.kind === "section" && !isBuiltIn(sel.key) ? draft.customBlocks.find((b) => b.id === sel.key) : undefined;

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <AdminNav role={role} />
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => { if (confirm("Reset everything to the original site?")) setDraft(defaultContent); }}>Reset all</Button>
          <Button variant="outline" size="sm" disabled={!dirty} onClick={() => data && setDraft(data)}>Discard</Button>
          <Button size="sm" disabled={!dirty || saving} onClick={save}>{saving ? "Publishing…" : dirty ? "Publish" : "Published"}</Button>
          <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()}>Sign out</Button>
        </div>
      </header>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[240px_360px_1fr]">
        <aside className="overflow-y-auto border-r border-border p-3">
          <p className="px-2 pb-1 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Sections · drag to reorder</p>
          <ul className="space-y-1">
            {draft.order.map((k) => (
              <li key={k} draggable onDragStart={() => setDragKey(k)} onDragEnd={() => setDragKey(null)}
                onDragOver={(e) => { e.preventDefault(); dropOn(k); }}
                className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 rounded-md border px-1.5 py-1 text-sm ${sel.key === k ? "border-accent bg-secondary" : "border-transparent hover:bg-secondary/60"} ${dragKey === k ? "opacity-50" : ""}`}>
                <GripVertical className="h-4 w-4 cursor-grab text-muted-foreground" />
                <button className={`truncate text-left ${visible(k) ? "" : "text-muted-foreground line-through"}`} onClick={() => setSel({ kind: "section", key: k })}>{nameOf(k)}</button>
                <button aria-label={visible(k) ? `Hide ${nameOf(k)}` : `Show ${nameOf(k)}`} disabled={k === "hero"} onClick={() => toggle(k)} className="text-muted-foreground disabled:opacity-20">
                  {visible(k) ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" className="mt-2 w-full" onClick={addSection}><Plus className="h-4 w-4" /> Add section</Button>
          <label className="mt-2 flex items-center justify-between rounded-md px-2 py-1.5 text-sm">Sticky buy bar<Switch checked={draft.sections.stickyBar} onCheckedChange={(v) => setDraft({ ...draft, sections: { ...draft.sections, stickyBar: v } })} /></label>
          <p className="mt-4 px-2 pb-1 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Theme settings</p>
          {themeKeys.map((k) => (
            <button key={k} onClick={() => setSel({ kind: "theme", key: k })} className={`block w-full rounded-md px-2 py-1.5 text-left text-sm ${sel.key === k ? "bg-secondary font-semibold" : "hover:bg-secondary/60"}`}>{labelize(k)}</button>
          ))}
        </aside>
        <main className="space-y-3 overflow-y-auto p-4">
          <h2 className="text-xl font-black">{sel.kind === "theme" ? labelize(sel.key) : nameOf(sel.key)}</h2>
          {sel.kind === "theme" ? (
            <FieldEditor name={sel.key} value={draft[sel.key] as never} onChange={(v) => setDraft({ ...draft, [sel.key]: v } as SiteContent)} />
          ) : isBuiltIn(sel.key) ? (
            <FieldEditor name={sel.key} value={draft[sel.key] as never} onChange={(v) => setDraft({ ...draft, [sel.key]: v } as SiteContent)} />
          ) : custom ? (
            <>
              <FieldEditor name="section" value={{ kicker: custom.kicker, title: custom.title, body: custom.body, url: custom.image, buttonLabel: custom.buttonLabel, buttonLink: custom.buttonUrl }}
                onChange={(v) => {
                  const o = v as Record<string, string>;
                  setDraft({ ...draft, customBlocks: draft.customBlocks.map((b) => b.id === custom.id ? { ...b, kicker: o["kicker"] ?? "", title: o["title"] ?? "", body: o["body"] ?? "", image: o["url"] ?? "", buttonLabel: o["buttonLabel"] ?? "", buttonUrl: o["buttonLink"] ?? "" } : b) });
                }} />
              <p className="text-xs text-muted-foreground">"Link" is the section's photo — upload one or paste an image link.</p>
              <Button variant="outline" size="sm" onClick={() => deleteCustom(custom.id)}><Trash2 className="h-4 w-4" /> Delete section</Button>
            </>
          ) : null}
          {sel.key === "product" && <p className="text-xs text-muted-foreground">Products, prices, photos and stock are managed in Dashboard → Products.</p>}
        </main>
        <section className="hidden min-h-0 flex-col border-l border-border bg-secondary/40 p-3 lg:flex">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>Live preview — changes show as you type. Hit Publish to go live.</span>
            <div className="flex gap-1">
              <Button size="icon" variant={mobile ? "ghost" : "secondary"} className="h-7 w-7" aria-label="Desktop preview" onClick={() => setMobile(false)}><Monitor className="h-4 w-4" /></Button>
              <Button size="icon" variant={mobile ? "secondary" : "ghost"} className="h-7 w-7" aria-label="Phone preview" onClick={() => setMobile(true)}><Smartphone className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className={`mx-auto min-h-0 w-full flex-1 overflow-y-auto rounded-lg border border-border ${mobile ? "max-w-[390px]" : ""}`} style={{ transform: "translateZ(0)" }}>
            <SitePage c={draft} products={products} preview />
          </div>
        </section>
      </div>
    </div>
  );
}
