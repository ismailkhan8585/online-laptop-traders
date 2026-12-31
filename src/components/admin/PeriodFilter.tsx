import { buttonClass } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/styles";
import { cn } from "@/lib/utils";
import { parseRange } from "@/server/stats/reports.service";
import { FilterTabs } from "./ui";

/** Handy periods, as YYYY-MM-DD in Pakistan time. */
function presets() {
  const { to: today } = parseRange({});
  const [y, m] = today.split("-").map(Number);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: iso(new Date(Date.parse(today) - 6 * 86_400_000)), to: today },
    { label: "This month", from: `${today.slice(0, 7)}-01`, to: today },
    { label: "Last month", from: iso(new Date(Date.UTC(y, m - 2, 1))), to: iso(new Date(Date.UTC(y, m - 1, 0))) },
    { label: "This year", from: `${y}-01-01`, to: today },
  ];
}

/** Period buttons and a from/to form that set ?from=&to= on `path`. */
export function PeriodFilter({ path, range }: { path: string; range: { from: string; to: string } }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6">
      <FilterTabs items={presets().map((p) => ({ label: p.label, href: `${path}?from=${p.from}&to=${p.to}`, active: p.from === range.from && p.to === range.to }))} />
      <form action={path} className="flex flex-wrap items-center gap-2">
        <input type="date" name="from" aria-label="From" defaultValue={range.from} key={`f${range.from}`} className={cn(inputClass, "h-9 w-40! bg-white")} />
        <span className="text-sm text-slate-500">to</span>
        <input type="date" name="to" aria-label="To" defaultValue={range.to} key={`t${range.to}`} className={cn(inputClass, "h-9 w-40! bg-white")} />
        <button type="submit" className={buttonClass({ variant: "outline", size: "sm" })}>
          Show
        </button>
      </form>
    </div>
  );
}
