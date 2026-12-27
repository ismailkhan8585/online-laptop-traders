"use client";

import { useState } from "react";
import { formatPKR } from "@/lib/utils";

export interface SalesPoint {
  date: string; // YYYY-MM-DD
  online: number;
  pos: number;
}

// Validated pair (scripts/validate_palette.js, light surface): CVD ΔE 34, normal ΔE 41.
// Orange is below 3:1 contrast on white, so the chart ships with a legend, tooltip and a table view.
const SERIES = [
  { key: "pos", label: "In store (POS)", color: "#2563EB" },
  { key: "online", label: "Online", color: "#F28C28" },
] as const;

const H = 200;

function niceMax(v: number): number {
  if (v <= 0) return 1000;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

function compact(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(0)}K`;
  return String(n);
}

const dayLabel = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-PK", { day: "numeric", month: "short" });

/** Daily revenue, stacked by channel, with hover tooltips and a table view. */
export function SalesChart({ data }: { data: SalesPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.online + d.pos), 0));
  const ticks = [0, max / 2, max];
  const total = data.reduce((s, d) => s + d.online + d.pos, 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {SERIES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-2 text-slate-600">
            <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
        <span className="ml-auto text-slate-500">
          Total <strong className="text-brand-ink">{formatPKR(total)}</strong>
        </span>
      </div>

      <div className="relative flex gap-2" role="img" aria-label={`Daily revenue for the last ${data.length} days, total ${formatPKR(total)}`}>
        {/* y-axis */}
        <div className="relative w-10 shrink-0 text-right text-[11px] text-slate-400" style={{ height: H }}>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: H - (t / max) * H }}>
              {compact(t)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          {/* gridlines */}
          {ticks.map((t) => (
            <div key={t} aria-hidden="true" className="absolute inset-x-0 border-t border-slate-100" style={{ top: H - (t / max) * H }} />
          ))}
          <div className="relative flex items-end gap-[3px] sm:gap-1.5" style={{ height: H }}>
            {data.map((d, i) => {
              const sum = d.online + d.pos;
              return (
                <div
                  key={d.date}
                  className="group relative flex h-full flex-1 cursor-default flex-col justify-end"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                >
                  {hover === i && <div aria-hidden="true" className="absolute inset-0 rounded-md bg-slate-100/70" />}
                  <div className="relative mx-auto flex w-full max-w-7 flex-col-reverse gap-[2px]">
                    {SERIES.map((s, si) => {
                      const v = d[s.key];
                      if (v <= 0) return null;
                      const isTop = si === SERIES.length - 1 || d[SERIES[si + 1].key] <= 0;
                      return (
                        <div
                          key={s.key}
                          style={{ height: Math.max(2, (v / max) * H - 2), background: s.color }}
                          className={isTop ? "rounded-t-[4px]" : ""}
                        />
                      );
                    })}
                  </div>
                  {hover === i && (
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-44 -translate-x-1/2 rounded-xl bg-brand-ink p-3 text-xs text-white shadow-xl">
                      <p className="font-semibold">{dayLabel(d.date)}</p>
                      {SERIES.map((s) => (
                        <p key={s.key} className="mt-1 flex items-center justify-between gap-2 text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-2 rounded-sm" style={{ background: s.color }} />
                            {s.label}
                          </span>
                          <span className="text-white">{formatPKR(d[s.key])}</span>
                        </p>
                      ))}
                      <p className="mt-1.5 flex justify-between border-t border-white/15 pt-1.5 font-semibold">
                        <span>Total</span>
                        <span>{formatPKR(sum)}</span>
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {/* x-axis labels: every other day, every fourth on phones; the last one is right-aligned so it stays inside the card */}
          <div className="mt-2 flex gap-[3px] text-[11px] text-slate-400 sm:gap-1.5">
            {data.map((d, i) => (
              <span key={d.date} className={`flex min-w-0 flex-1 whitespace-nowrap ${i === data.length - 1 ? "justify-end" : "justify-center"}`}>
                {(data.length - 1 - i) % 2 === 0 && <span className={(data.length - 1 - i) % 4 === 0 ? "" : "max-sm:hidden"}>{dayLabel(d.date)}</span>}
              </span>
            ))}
          </div>
        </div>
      </div>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold text-brand-blue">View as table</summary>
        <div className="mt-3 max-h-64 overflow-y-auto">
          <table className="w-full text-left">
            <thead className="text-xs text-slate-500">
              <tr>
                <th className="py-1.5">Date</th>
                <th className="py-1.5 text-right">In store</th>
                <th className="py-1.5 text-right">Online</th>
                <th className="py-1.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.date} className="border-t border-slate-100">
                  <td className="py-1.5">{dayLabel(d.date)}</td>
                  <td className="py-1.5 text-right">{formatPKR(d.pos)}</td>
                  <td className="py-1.5 text-right">{formatPKR(d.online)}</td>
                  <td className="py-1.5 text-right font-semibold">{formatPKR(d.pos + d.online)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
