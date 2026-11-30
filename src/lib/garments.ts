export type Garment = "shorts" | "shirt" | "hoodie" | "zipup";

export const garments: { id: Garment; name: string; body: string; trims: string[] }[] = [
  {
    id: "shorts",
    name: "Mesh shorts",
    body: "M70 40 H330 L360 330 Q300 345 225 330 L200 190 L175 330 Q100 345 40 330 Z",
    trims: ["M70 40 H330 L333 70 H67 Z"],
  },
  {
    id: "shirt",
    name: "T-shirt",
    body: "M140 30 Q200 70 260 30 L345 70 L380 150 L325 170 L315 140 L315 410 H85 L85 140 L75 170 L20 150 L55 70 Z",
    trims: ["M140 30 Q200 70 260 30 Q200 90 140 30 Z"],
  },
  {
    id: "hoodie",
    name: "Hoodie",
    body: "M130 50 Q200 0 270 50 L350 85 L390 330 L340 340 L320 170 L320 410 H80 L80 170 L60 340 L10 330 L50 85 Z",
    trims: ["M150 50 Q200 110 250 50 Q200 20 150 50 Z", "M80 380 H320 V410 H80 Z", "M140 270 H260 L270 340 H130 Z"],
  },
  {
    id: "zipup",
    name: "Zip-up hoodie",
    body: "M130 50 Q200 0 270 50 L350 85 L390 330 L340 340 L320 170 L320 410 H80 L80 170 L60 340 L10 330 L50 85 Z",
    trims: ["M150 50 Q200 110 250 50 Q200 20 150 50 Z", "M80 380 H320 V410 H80 Z", "M198 80 H202 V410 H198 Z", "M95 270 H175 L180 340 H90 Z", "M225 270 H305 L310 340 H220 Z"],
  },
];

export type Element =
  | { id: string; kind: "text"; text: string; x: number; y: number; size: number; rotate: number; color: string; font: string }
  | { id: string; kind: "shape"; shape: "circle" | "star" | "stripe" | "square" | "heart"; x: number; y: number; size: number; rotate: number; color: string }
  | { id: string; kind: "image"; src: string; x: number; y: number; size: number; rotate: number }
  | { id: string; kind: "logo"; x: number; y: number; size: number; rotate: number };

export type Design = {
  garment: Garment;
  base: string;
  trim: string;
  pattern: "none" | "map" | "stripes" | "checker" | "dots";
  patternColor: string;
  elements: Element[];
};

export const presets: { name: string; base: string; trim: string; pattern: Design["pattern"]; patternColor: string }[] = [
  { name: "UES Cream", base: "#e9dcc2", trim: "#b89a6e", pattern: "map", patternColor: "#9c8260" },
  { name: "Midnight", base: "#141414", trim: "#2b2b2b", pattern: "map", patternColor: "#3a3a3a" },
  { name: "6 Train", base: "#1f6b3a", trim: "#f1e8d2", pattern: "none", patternColor: "#ffffff" },
  { name: "Anthora", base: "#f4f4f0", trim: "#1d4fa3", pattern: "stripes", patternColor: "#1d4fa3" },
  { name: "Brick", base: "#8e3b2b", trim: "#e9dcc2", pattern: "checker", patternColor: "#7a3122" },
  { name: "Court Day", base: "#f2b53a", trim: "#1b1b1b", pattern: "dots", patternColor: "#d99a20" },
];

export const fonts = ["Archivo", "Archivo Narrow", "Georgia", "Courier New", "Impact"];

export const newDesign = (garment: Garment): Design => {
  const p = presets[0]!;
  return { garment, base: p.base, trim: p.trim, pattern: p.pattern, patternColor: p.patternColor, elements: [] };
};
