import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Circle, Heart, Image as ImageIcon, Minus, Square, Star, Trash2, Type, Copy, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { AdminGate, type TeamRole } from "@/components/admin/AdminGate";
import { AdminNav } from "@/components/admin/AdminNav";
import { GarmentCanvas } from "@/components/admin/GarmentCanvas";
import { fonts, garments, newDesign, presets, type Design, type Element, type Garment } from "@/lib/garments";
import { compressImage } from "@/lib/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Design studio — CLUTCH" },
      { name: "description", content: "Design custom CLUTCH shorts, shirts, hoodies and zip-ups." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Design studio — CLUTCH" },
      { property: "og:description", content: "Design custom CLUTCH shorts, shirts, hoodies and zip-ups." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AdminGate>{(_s, role) => <Studio role={role} />}</AdminGate>,
});

const designsQuery = {
  queryKey: ["designs"],
  queryFn: async () => {
    const { data, error } = await supabase.from("designs").select("id,name,garment,data,updated_at").order("updated_at", { ascending: false });
    if (error) throw error;
    return data;
  },
};

const uid = () => Math.random().toString(36).slice(2, 9);

function Studio({ role }: { role: TeamRole }) {
  const qc = useQueryClient();
  const { data: saved = [] } = useQuery(designsQuery);
  const [design, setDesign] = useState<Design>(newDesign("shorts"));
  const [name, setName] = useState("Untitled design");
  const [designId, setDesignId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const sel = design.elements.find((e) => e.id === selected);
  const set = (p: Partial<Design>) => setDesign((d) => ({ ...d, ...p }));
  const add = (el: Omit<Element, "id" | "x" | "y" | "rotate"> & Partial<Element>) => {
    const id = uid();
    setDesign((d) => ({ ...d, elements: [...d.elements, { x: 200, y: 200, rotate: 0, ...el, id } as Element] }));
    setSelected(id);
  };
  const patch = (p: Partial<Element>) => setDesign((d) => ({ ...d, elements: d.elements.map((e) => (e.id === selected ? ({ ...e, ...p } as Element) : e)) }));

  const save = async () => {
    const row = { name, garment: design.garment, data: design as unknown as Json, updated_at: new Date().toISOString() };
    const res = designId
      ? await supabase.from("designs").update(row).eq("id", designId).select("id").single()
      : await supabase.from("designs").insert(row).select("id").single();
    if (res.error) { toast.error("Couldn't save the design."); return; }
    setDesignId(res.data.id);
    await qc.invalidateQueries({ queryKey: ["designs"] });
    toast.success("Design saved");
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this design?")) return;
    await supabase.from("designs").delete().eq("id", id);
    if (id === designId) setDesignId(null);
    await qc.invalidateQueries({ queryKey: ["designs"] });
  };
  const exportPng = async () => {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll("rect[stroke-dasharray]").forEach((n) => n.remove());
    for (const img of Array.from(clone.querySelectorAll("image"))) {
      const href = img.getAttribute("href") ?? "";
      if (!href.startsWith("data:")) {
        const blob = await (await fetch(href)).blob();
        img.setAttribute("href", await new Promise<string>((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result)); fr.readAsDataURL(blob); }));
      }
    }
    clone.setAttribute("width", "1200"); clone.setAttribute("height", "1320");
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 1200; c.height = 1320;
      c.getContext("2d")?.drawImage(img, 0, 0);
      const a = document.createElement("a"); a.download = `${name || "design"}.png`; a.href = c.toDataURL("image/png"); a.click();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <AdminNav role={role} />
        <div className="flex items-center gap-2">
          <Input aria-label="Design name" value={name} onChange={(e) => setName(e.target.value)} className="h-9 w-48" />
          <Button size="sm" variant="outline" onClick={() => { setDesign(newDesign(design.garment)); setDesignId(null); setName("Untitled design"); }}>New</Button>
          <Button size="sm" variant="outline" onClick={exportPng}><Download className="h-4 w-4" /> PNG</Button>
          <Button size="sm" onClick={save}>Save design</Button>
        </div>
      </header>

      <div className="grid flex-1 lg:grid-cols-[260px_1fr_280px]">
        <aside className="space-y-6 overflow-y-auto border-r border-border p-4">
          <Group title="Garment">
            <div className="grid grid-cols-2 gap-2">
              {garments.map((g) => (
                <button key={g.id} onClick={() => set({ garment: g.id as Garment })} className={`rounded-lg border p-2 text-xs font-semibold ${design.garment === g.id ? "border-accent bg-secondary" : "border-border"}`}>
                  <svg viewBox="0 0 400 440" className="mx-auto mb-1 h-12"><path d={g.body} fill="currentColor" opacity=".7" /></svg>{g.name}
                </button>
              ))}
            </div>
          </Group>
          <Group title="Presets">
            <div className="grid grid-cols-2 gap-2">
              {presets.map((p) => (
                <button key={p.name} onClick={() => set({ base: p.base, trim: p.trim, pattern: p.pattern, patternColor: p.patternColor })} className="flex items-center gap-2 rounded-lg border border-border p-2 text-xs">
                  <span className="h-5 w-5 rounded-full border border-border" style={{ background: `linear-gradient(135deg, ${p.base} 50%, ${p.trim} 50%)` }} />{p.name}
                </button>
              ))}
            </div>
          </Group>
          <Group title="Colors">
            <ColorRow label="Main" value={design.base} onChange={(base) => set({ base })} />
            <ColorRow label="Trim" value={design.trim} onChange={(trim) => set({ trim })} />
            <ColorRow label="Pattern" value={design.patternColor} onChange={(patternColor) => set({ patternColor })} />
          </Group>
          <Group title="Pattern">
            <div className="flex flex-wrap gap-1.5">
              {(["none", "map", "stripes", "checker", "dots"] as const).map((p) => (
                <button key={p} onClick={() => set({ pattern: p })} className={`rounded-md border px-2.5 py-1 text-xs capitalize ${design.pattern === p ? "border-accent bg-secondary" : "border-border"}`}>{p}</button>
              ))}
            </div>
          </Group>
        </aside>

        <main className="flex flex-col items-center gap-4 p-6">
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => add({ kind: "text", text: "CLUTCH", size: 40, color: "#111111", font: "Archivo" })}><Type className="h-4 w-4" /> Text</Button>
            <Button size="sm" variant="secondary" onClick={() => add({ kind: "logo", size: 80 })}>Logo</Button>
            <Button size="sm" variant="secondary" onClick={() => add({ kind: "shape", shape: "circle", size: 60, color: "#c8ae86" })}><Circle className="h-4 w-4" /></Button>
            <Button size="sm" variant="secondary" onClick={() => add({ kind: "shape", shape: "square", size: 60, color: "#c8ae86" })}><Square className="h-4 w-4" /></Button>
            <Button size="sm" variant="secondary" onClick={() => add({ kind: "shape", shape: "star", size: 60, color: "#c8ae86" })}><Star className="h-4 w-4" /></Button>
            <Button size="sm" variant="secondary" onClick={() => add({ kind: "shape", shape: "heart", size: 60, color: "#c8ae86" })}><Heart className="h-4 w-4" /></Button>
            <Button size="sm" variant="secondary" onClick={() => add({ kind: "shape", shape: "stripe", size: 60, color: "#1b1b1b" })}><Minus className="h-4 w-4" /> Stripe</Button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-secondary px-3 text-sm font-medium">
              <ImageIcon className="h-4 w-4" /> Image
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) add({ kind: "image", src: await compressImage(f, 800), size: 120 }); e.target.value = ""; }} />
            </label>
          </div>
          <div className="aspect-[400/440] w-full max-w-xl rounded-2xl border border-border bg-card/40 p-4">
            <GarmentCanvas ref={svgRef} design={design} selected={selected} onSelect={setSelected}
              onMove={(id, x, y) => setDesign((d) => ({ ...d, elements: d.elements.map((e) => (e.id === id ? { ...e, x, y } : e)) }))} />
          </div>
          <p className="text-xs text-muted-foreground">Drag elements to move them. Click one to edit it.</p>
        </main>

        <aside className="space-y-6 overflow-y-auto border-l border-border p-4">
          <Group title="Selected element">
            {!sel ? <p className="text-sm text-muted-foreground">Nothing selected.</p> : (
              <div className="space-y-3">
                {sel.kind === "text" && (
                  <>
                    <Input aria-label="Text" value={sel.text} onChange={(e) => patch({ text: e.target.value })} />
                    <select aria-label="Font" value={sel.font} onChange={(e) => patch({ font: e.target.value })} className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm">
                      {fonts.map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </>
                )}
                {(sel.kind === "text" || sel.kind === "shape") && <ColorRow label="Color" value={sel.color} onChange={(color) => patch({ color })} />}
                <SliderRow label="Size" min={10} max={300} value={sel.size} onChange={(size) => patch({ size })} />
                <SliderRow label="Rotate" min={-180} max={180} value={sel.rotate} onChange={(rotate) => patch({ rotate })} />
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => add({ ...sel, x: sel.x + 15, y: sel.y + 15 })}><Copy className="h-4 w-4" /> Duplicate</Button>
                  <Button size="sm" variant="outline" onClick={() => { setDesign((d) => ({ ...d, elements: d.elements.filter((e) => e.id !== sel.id) })); setSelected(null); }}><Trash2 className="h-4 w-4" /> Delete</Button>
                </div>
              </div>
            )}
          </Group>
          <Group title="Saved designs">
            {saved.length === 0 ? <p className="text-sm text-muted-foreground">No saved designs yet.</p> : (
              <ul className="space-y-1">
                {saved.map((s) => (
                  <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md border border-border px-2 py-1.5">
                    <button className="min-w-0 truncate text-left text-sm" onClick={() => { setDesign({ ...newDesign(s.garment as Garment), ...(s.data as unknown as Design) }); setName(s.name); setDesignId(s.id); setSelected(null); }}>
                      {s.name} <span className="text-xs text-muted-foreground">· {garments.find((g) => g.id === s.garment)?.name}</span>
                    </button>
                    <button aria-label={`Delete ${s.name}`} onClick={() => remove(s.id)} className="shrink-0 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </Group>
        </aside>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h3 className="mb-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">{title}</h3>{children}</section>;
}
function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="mb-2 flex items-center justify-between gap-2 text-sm">{label}
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-12 rounded border border-border bg-transparent" />
    </label>
  );
}
function SliderRow({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1.5"><div className="flex justify-between text-xs"><span>{label}</span><span>{value}</span></div>
      <Slider min={min} max={max} value={[value]} onValueChange={(v) => onChange(v[0] ?? value)} /></div>
  );
}
