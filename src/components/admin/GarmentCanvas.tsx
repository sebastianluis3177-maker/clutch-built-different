import { useRef, forwardRef, type PointerEvent } from "react";
import { garments, type Design, type Element } from "@/lib/garments";
import logo from "@/assets/logo.png";

const shapePath: Record<string, string> = {
  star: "M0 -50 L14 -15 L48 -15 L20 6 L30 40 L0 20 L-30 40 L-20 6 L-48 -15 L-14 -15 Z",
  heart: "M0 40 C-60 0 -40 -50 0 -20 C40 -50 60 0 0 40 Z",
};

type Props = { design: Design; selected: string | null; onSelect: (id: string | null) => void; onMove: (id: string, x: number, y: number) => void };

export const GarmentCanvas = forwardRef<SVGSVGElement, Props>(function GarmentCanvas({ design, selected, onSelect, onMove }, ref) {
  const g = garments.find((x) => x.id === design.garment) ?? garments[0]!;
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const local = useRef<SVGSVGElement | null>(null);

  const pt = (e: PointerEvent) => {
    const svg = local.current;
    if (!svg) return { x: 0, y: 0 };
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 400, y: ((e.clientY - r.top) / r.height) * 440 };
  };
  const down = (e: PointerEvent, el: Element) => {
    e.stopPropagation();
    onSelect(el.id);
    const p = pt(e);
    drag.current = { id: el.id, dx: p.x - el.x, dy: p.y - el.y };
    (e.target as Element & globalThis.Element).setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!drag.current) return;
    const p = pt(e);
    onMove(drag.current.id, Math.round(p.x - drag.current.dx), Math.round(p.y - drag.current.dy));
  };

  return (
    <svg
      ref={(n) => { local.current = n; if (typeof ref === "function") ref(n); else if (ref) ref.current = n; }}
      viewBox="0 0 400 440" className="h-full w-full touch-none select-none"
      onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerDown={() => onSelect(null)}
    >
      <defs>
        <clipPath id="body"><path d={g.body} /></clipPath>
        <pattern id="p-map" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(29)">
          <path d="M0 0 H60 M0 22 H60 M0 41 H60 M0 0 V60 M33 0 V60" stroke={design.patternColor} strokeWidth="1.6" fill="none" />
        </pattern>
        <pattern id="p-stripes" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="10" height="24" fill={design.patternColor} /></pattern>
        <pattern id="p-checker" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill={design.patternColor} /><rect x="20" y="20" width="20" height="20" fill={design.patternColor} /></pattern>
        <pattern id="p-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="4" fill={design.patternColor} /></pattern>
      </defs>
      <path d={g.body} fill={design.base} stroke="#00000055" strokeWidth="2" />
      <g clipPath="url(#body)">
        {design.pattern !== "none" && <rect width="400" height="440" fill={`url(#p-${design.pattern})`} />}
        {g.trims.map((t, i) => <path key={i} d={t} fill={design.trim} />)}
        {design.elements.map((el) => {
          const sel = el.id === selected;
          const common = { onPointerDown: (e: PointerEvent) => down(e, el), style: { cursor: "move" } };
          const tf = `translate(${el.x} ${el.y}) rotate(${el.rotate})`;
          let node;
          if (el.kind === "text")
            node = <text textAnchor="middle" dominantBaseline="middle" fontSize={el.size} fontFamily={el.font} fontWeight={900} fill={el.color}>{el.text}</text>;
          else if (el.kind === "shape")
            node = el.shape === "circle" ? <circle r={el.size / 2} fill={el.color} />
              : el.shape === "square" ? <rect x={-el.size / 2} y={-el.size / 2} width={el.size} height={el.size} fill={el.color} />
              : el.shape === "stripe" ? <rect x={-200} y={-el.size / 8} width={400} height={el.size / 4} fill={el.color} />
              : <path d={shapePath[el.shape]} transform={`scale(${el.size / 100})`} fill={el.color} />;
          else
            node = <image href={el.kind === "logo" ? logo : el.src} x={-el.size / 2} y={-el.size / 2} width={el.size} height={el.size} preserveAspectRatio="xMidYMid meet" />;
          return (
            <g key={el.id} transform={tf} {...common}>
              {node}
              {sel && <rect x={-el.size / 2 - 6} y={-el.size / 2 - 6} width={el.size + 12} height={el.size + 12} fill="none" stroke="#3b82f6" strokeDasharray="4 3" strokeWidth="1.5" />}
            </g>
          );
        })}
      </g>
      <path d={g.body} fill="none" stroke="#00000066" strokeWidth="2" />
    </svg>
  );
});
