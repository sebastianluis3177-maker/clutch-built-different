import { useEffect, useState } from "react";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
}

export function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const target = new Date(to).getTime();
  const vals = now === null || Number.isNaN(target) ? [0, 0, 0, 0] : parts(target - now);
  const labels = ["Days", "Hrs", "Min", "Sec"];
  return (
    <div className="flex justify-center gap-2 sm:gap-3" aria-label="Countdown">
      {labels.map((l, i) => (
        <div key={l} className="w-18 rounded-lg border border-border bg-card/70 py-3 text-center backdrop-blur-sm sm:w-24">
          <div className="font-display text-3xl font-black tabular-nums sm:text-4xl">
            {String(vals[i] ?? 0).padStart(2, "0")}
          </div>
          <div className="mt-1 text-[10px] tracking-[0.2em] text-muted-foreground uppercase">{l}</div>
        </div>
      ))}
    </div>
  );
}
