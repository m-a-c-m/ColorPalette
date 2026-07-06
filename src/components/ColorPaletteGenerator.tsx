"use client";

import { useMemo, useState } from "react";
import { FiCopy, FiCheck } from "react-icons/fi";

interface Props { locale?: string; }

function hexToHsl(hex: string): [number, number, number] {
  const m = hex.replace("#", "");
  const r = parseInt(m.slice(0, 2), 16) / 255, g = parseInt(m.slice(2, 4), 16) / 255, b = parseInt(m.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0; const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}
function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0]; else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c]; else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function Swatch({ hex }: { hex: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(hex); setCopied(true); setTimeout(() => setCopied(false), 1200); };
  return (
    <button onClick={copy} className="group flex flex-col overflow-hidden rounded-lg border border-border/20" title={hex}>
      <span className="h-16 w-full" style={{ backgroundColor: hex }} />
      <span className="flex items-center justify-center gap-1 bg-surface/60 py-1 font-mono text-[10px] text-text-muted group-hover:text-primary">
        {copied ? <FiCheck className="text-green-400" /> : <FiCopy className="opacity-0 group-hover:opacity-100" />} {hex}
      </span>
    </button>
  );
}

export default function ColorPaletteGenerator({ locale = "es" }: Props) {
  const isEs = locale === "es";
  const [base, setBase] = useState("#7c3aed");

  const groups = useMemo(() => {
    const [h, s, l] = hexToHsl(base);
    return {
      [isEs ? "Complementario" : "Complementary"]: [base, hslToHex(h + 180, s, l)],
      [isEs ? "Análogos" : "Analogous"]: [hslToHex(h - 30, s, l), base, hslToHex(h + 30, s, l)],
      [isEs ? "Triádico" : "Triadic"]: [base, hslToHex(h + 120, s, l), hslToHex(h + 240, s, l)],
      [isEs ? "Tonos (claro→oscuro)" : "Shades (light→dark)"]: [90, 75, 60, 45, 30, 15].map((ll) => hslToHex(h, s, ll)),
    };
  }, [base, isEs]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <input type="color" value={base} onChange={(e) => setBase(e.target.value)} className="h-12 w-16 cursor-pointer rounded-lg border border-border/30 bg-transparent" />
        <input value={base} onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && setBase(e.target.value)} className="w-32 rounded-lg border border-border/30 bg-surface/60 px-3 py-2 font-mono text-sm text-text outline-none focus:border-primary/50" />
        <span className="text-xs text-text-muted/60">{isEs ? "Elige tu color base" : "Pick your base color"}</span>
      </div>
      {Object.entries(groups).map(([name, colors]) => (
        <div key={name}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted/60">{name}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {colors.map((c, i) => <Swatch key={`${c}-${i}`} hex={c} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
