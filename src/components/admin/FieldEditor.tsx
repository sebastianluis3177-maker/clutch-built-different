import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { compressImage } from "@/lib/image";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

export function labelize(key: string) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()).replace(/\bUrl\b/, "Link");
}

function blank(v: Json): Json {
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)]));
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  return "";
}

export function FieldEditor({ name, value, onChange, template }: { name: string; value: Json; onChange: (v: Json) => void; template?: Json }) {
  const id = `f-${name}-${Math.random().toString(36).slice(2, 7)}`;
  if (typeof value === "boolean")
    return (
      <label className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2 text-sm">
        {labelize(name)}<Switch checked={value} onCheckedChange={onChange} />
      </label>
    );
  if (typeof value === "number")
    return (<div className="space-y-1"><label htmlFor={id} className="text-xs font-semibold text-muted-foreground">{labelize(name)}</label><Input id={id} type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} /></div>);
  if (typeof value === "string") {
    const isColor = /^#[0-9a-f]{6}$/i.test(value);
    const isImage = name === "url" && (value.startsWith("data:image") || /\.(png|jpe?g|webp|gif)/i.test(value) || value === "");
    const long = value.length > 70 || ["body", "a", "description", "note", "subtitle"].includes(name);
    return (
      <div className="space-y-1">
        <label htmlFor={id} className="text-xs font-semibold text-muted-foreground">{labelize(name)}</label>
        {isColor ? (
          <div className="flex gap-2"><input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 rounded border border-border bg-transparent" /><Input id={id} value={value} onChange={(e) => onChange(e.target.value)} /></div>
        ) : long ? (
          <Textarea id={id} value={value} rows={3} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <Input id={id} value={value.startsWith("data:") ? "(uploaded photo)" : value} readOnly={value.startsWith("data:")} onChange={(e) => onChange(e.target.value)} />
        )}
        {isImage && (
          <div className="flex items-center gap-2">
            {value && <img src={value} alt="" className="h-12 w-16 rounded object-cover" />}
            <input type="file" accept="image/*" className="text-xs" onChange={async (e) => { const f = e.target.files?.[0]; if (f) onChange(await compressImage(f)); }} />
          </div>
        )}
      </div>
    );
  }
  if (Array.isArray(value)) {
    const tmpl = value[0] ?? template ?? "";
    const move = (i: number, d: number) => { const a = [...value]; const [x] = a.splice(i, 1); if (x !== undefined) a.splice(i + d, 0, x); onChange(a); };
    return (
      <fieldset className="space-y-2 rounded-lg border border-border p-3">
        <legend className="px-1 text-xs font-bold tracking-widest text-accent uppercase">{labelize(name)}</legend>
        {value.map((item, i) => (
          <div key={i} className="flex gap-2">
            <div className="min-w-0 flex-1"><FieldEditor name={typeof item === "object" ? `${labelize(name)} ${i + 1}` : `${i + 1}`} value={item} onChange={(v) => { const a = [...value]; a[i] = v; onChange(a); }} /></div>
            <div className="flex shrink-0 flex-col gap-1 pt-5">
              <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="h-3 w-3" /></Button>
              <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Move down" disabled={i === value.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-3 w-3" /></Button>
              <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 className="h-3 w-3" /></Button>
            </div>
          </div>
        ))}
        <Button size="sm" variant="outline" onClick={() => onChange([...value, blank(tmpl)])}><Plus className="h-3 w-3" /> Add</Button>
      </fieldset>
    );
  }
  if (value && typeof value === "object")
    return (
      <fieldset className="space-y-3 rounded-lg border border-border p-3">
        <legend className="px-1 text-xs font-bold tracking-widest text-accent uppercase">{labelize(name)}</legend>
        {Object.entries(value).map(([k, v]) => (
          <FieldEditor key={k} name={k} value={v} onChange={(nv) => onChange({ ...value, [k]: nv })} />
        ))}
      </fieldset>
    );
  return null;
}
