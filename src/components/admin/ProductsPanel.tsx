import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { money, toProduct, type Product } from "@/lib/shop";
import { FieldEditor } from "./FieldEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export const teamProductsQuery = {
  queryKey: ["products", "team"],
  queryFn: async (): Promise<Product[]> => {
    const { data, error } = await supabase.from("products").select("*").order("sort");
    if (error) throw error;
    return (data ?? []).map((r) => toProduct(r as unknown as Record<string, unknown>));
  },
};

export function ProductsPanel() {
  const qc = useQueryClient();
  const { data: products = [] } = useQuery(teamProductsQuery);
  const [editing, setEditing] = useState<Product | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["products"] });

  const create = async () => {
    const { data, error } = await supabase.from("products").insert({ name: "New product", active: false, sort: products.length, sizes: [{ size: "S", stock: 0, note: "" }, { size: "M", stock: 0, note: "" }, { size: "L", stock: 0, note: "" }, { size: "XL", stock: 0, note: "" }] }).select("*").single();
    if (error) { toast.error("Couldn't add product."); return; }
    await refresh();
    setEditing(toProduct(data as unknown as Record<string, unknown>));
  };
  const save = async (p: Product) => {
    const { error } = await supabase.from("products").update({
      name: p.name, description: p.description, price_cents: p.price_cents, shipping_cents: p.shipping_cents,
      images: p.images as unknown as Json, sizes: p.sizes as unknown as Json, features: p.features as unknown as Json, active: p.active, sort: p.sort,
    }).eq("id", p.id);
    if (error) { toast.error("Couldn't save."); return; }
    toast.success("Product saved");
    await refresh();
  };
  const remove = async (p: Product) => {
    if (!confirm(`Delete ${p.name}? Past orders stay.`)) return;
    await supabase.from("products").delete().eq("id", p.id);
    setEditing(null);
    await refresh();
  };

  if (editing) {
    const p = editing;
    const set = (patch: Partial<Product>) => setEditing({ ...p, ...patch });
    return (
      <div className="max-w-2xl space-y-4">
        <button className="text-sm text-muted-foreground" onClick={() => setEditing(null)}>← All products</button>
        <label className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">Show on site<Switch checked={p.active} onCheckedChange={(v) => set({ active: v })} /></label>
        <div className="space-y-1"><label htmlFor="p-name" className="text-xs font-semibold text-muted-foreground">Name</label><Input id="p-name" value={p.name} onChange={(e) => set({ name: e.target.value })} /></div>
        <div className="space-y-1"><label htmlFor="p-desc" className="text-xs font-semibold text-muted-foreground">Description</label><Textarea id="p-desc" rows={3} value={p.description} onChange={(e) => set({ description: e.target.value })} /></div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1"><label htmlFor="p-price" className="text-xs font-semibold text-muted-foreground">Price ($)</label><Input id="p-price" type="number" step="0.01" value={p.price_cents / 100} onChange={(e) => set({ price_cents: Math.round(Number(e.target.value) * 100) })} /></div>
          <div className="space-y-1"><label htmlFor="p-ship" className="text-xs font-semibold text-muted-foreground">Shipping ($)</label><Input id="p-ship" type="number" step="0.01" value={p.shipping_cents / 100} onChange={(e) => set({ shipping_cents: Math.round(Number(e.target.value) * 100) })} /></div>
          <div className="space-y-1"><label htmlFor="p-sort" className="text-xs font-semibold text-muted-foreground">Position</label><Input id="p-sort" type="number" value={p.sort} onChange={(e) => set({ sort: Number(e.target.value) })} /></div>
        </div>
        <FieldEditor name="sizes & stock" value={p.sizes as unknown as never} template={{ size: "", stock: 0, note: "" }} onChange={(v) => set({ sizes: v as unknown as Product["sizes"] })} />
        <FieldEditor name="photos" value={p.images as unknown as never} template={{ url: "", alt: "" }} onChange={(v) => set({ images: v as unknown as Product["images"] })} />
        <FieldEditor name="features" value={p.features as unknown as never} template="" onChange={(v) => set({ features: v as unknown as string[] })} />
        <div className="flex gap-2">
          <Button onClick={() => save(p)}>Save product</Button>
          <Button variant="outline" onClick={() => remove(p)}><Trash2 className="h-4 w-4" /> Delete</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Button size="sm" onClick={create}><Plus className="h-4 w-4" /> Add product</Button>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((p) => {
          const stock = p.sizes.reduce((n, s) => n + (Number(s.stock) || 0), 0);
          return (
            <button key={p.id} onClick={() => setEditing(p)} className="overflow-hidden rounded-xl border border-border bg-card text-left hover:border-accent">
              {p.images[0] ? <img src={p.images[0].url} alt="" className="aspect-[3/2] w-full object-cover" /> : <div className="aspect-[3/2] bg-secondary" />}
              <div className="p-3">
                <p className="font-bold">{p.name} {!p.active && <span className="text-xs font-normal text-muted-foreground">(hidden)</span>}</p>
                <p className="text-sm text-muted-foreground">{money(p.price_cents)} · {stock} in stock · {p.sizes.map((s) => `${s.size} ${s.stock}`).join(" · ")}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
