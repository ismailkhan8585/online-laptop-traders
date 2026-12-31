"use client";

import { CheckCircle2, Loader2, Plus, Printer, ScanBarcode, Search, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { inputClass } from "@/components/ui/styles";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ApiError, api } from "@/lib/api";
import { cn, conditionLabels, formatPKR, paymentSummary } from "@/lib/utils";
import type { CreateSaleInput, InventoryUnit, Order, PosUnit } from "@/types";

type PosPaymentMethod = CreateSaleInput["paymentMethod"];

interface BillLine {
  unit: PosUnit;
  unitPrice: number;
}

const paymentMethods: { value: PosPaymentMethod; label: string }[] = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
];

function defaultPrice(unit: PosUnit): number {
  const price = Number(unit.product.price);
  const sale = unit.product.salePrice === null ? price : Number(unit.product.salePrice);
  return Math.min(price, sale);
}

export function PosTerminal() {
  const scanRef = useRef<HTMLInputElement>(null);
  const [serial, setSerial] = useState("");
  const [lines, setLines] = useState<BillLine[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PosPaymentMethod>("CASH");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  /** Part payment: null = the customer pays everything now. */
  const [paidNow, setPaidNow] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastSale, setLastSale] = useState<Order | null>(null);

  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice, 0);
  const total = Math.max(0, subtotal - discount);
  const dueNow = paidNow ?? total;
  const change = Number(cashReceived) - dueNow;

  function addUnit(unit: PosUnit) {
    setLines((prev) => (prev.some((l) => l.unit.id === unit.id) ? prev : [...prev, { unit, unitPrice: defaultPrice(unit) }]));
    setLastSale(null);
  }

  async function handleScan(e: FormEvent) {
    e.preventDefault();
    const value = serial.trim().toUpperCase();
    if (!value) return;
    setError(null);

    if (lines.some((l) => l.unit.serialNumber === value)) {
      setError(`${value} is already on this bill.`);
      setSerial("");
      return;
    }

    setBusy(true);
    try {
      const unit: InventoryUnit = await api.inventory.getBySerial(value);
      if (unit.status !== "IN_STOCK") {
        setError(`${unit.serialNumber} is ${unit.status.replace("_", " ").toLowerCase()} and cannot be sold.`);
      } else {
        addUnit(unit);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not reach the server.");
    } finally {
      setBusy(false);
      setSerial("");
      scanRef.current?.focus();
    }
  }

  /** Fills in the name of a returning customer. */
  async function lookUpCustomer() {
    if (customerName.trim() || customerPhone.replace(/\D/g, "").length < 10) return;
    const found = await api.pos.customer(customerPhone).catch(() => null);
    if (found) setCustomerName((name) => name || found.name);
  }

  function updatePrice(id: string, price: number) {
    setLines((prev) => prev.map((l) => (l.unit.id === id ? { ...l, unitPrice: price } : l)));
  }

  function removeLine(id: string) {
    setLines((prev) => prev.filter((l) => l.unit.id !== id));
  }

  function resetBill() {
    setLines([]);
    setDiscount(0);
    setCustomerName("");
    setCustomerPhone("");
    setNotes("");
    setCashReceived("");
    setPaidNow(null);
    setPaymentMethod("CASH");
    setError(null);
    scanRef.current?.focus();
  }

  async function completeSale() {
    setError(null);
    if (lines.length === 0) return;
    if (discount > subtotal) {
      setError("Discount cannot be more than the subtotal.");
      return;
    }
    if (Boolean(customerName.trim()) !== Boolean(customerPhone.trim())) {
      setError("Enter both customer name and phone, or leave both empty.");
      return;
    }
    if (paidNow !== null) {
      if (paidNow <= 0) return setError("Enter the amount the customer pays now.");
      if (paidNow >= total) return setError("The amount paid now covers the whole bill. Choose Full payment instead.");
      if (!customerName.trim()) return setError("Enter the customer's name and phone, so you know who has to pay the pending amount.");
    }

    setBusy(true);
    try {
      const order = await api.pos.createSale({
        items: lines.map((l) => ({ serialNumber: l.unit.serialNumber, unitPrice: l.unitPrice })),
        discount,
        paymentMethod,
        paidNow: paidNow ?? undefined,
        customer: customerName.trim() ? { name: customerName.trim(), phone: customerPhone.trim() } : undefined,
        notes: notes.trim() || undefined,
      });
      setLastSale(order);
      resetBill();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid flex-1 items-start gap-4 p-4 sm:gap-6 sm:p-6 lg:grid-cols-[1fr_440px]">
      <div className="space-y-4 sm:space-y-6">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <h1 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
            <ScanBarcode className="size-5 text-brand-blue" aria-hidden="true" />
            Scan or type a serial number
          </h1>
          <form onSubmit={handleScan} className="mt-3 flex gap-2">
            <input
              ref={scanRef}
              autoFocus
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
              placeholder="Serial number, then Enter"
              className={cn(inputClass, "h-12 font-mono uppercase placeholder:font-sans placeholder:normal-case")}
              aria-label="Serial number"
            />
            <Button type="submit" disabled={busy || !serial.trim()} className="h-12">
              Add
            </Button>
          </form>
          {error && (
            <div className="mt-3">
              <ErrorNotice message={error} />
            </div>
          )}
        </section>

        {lastSale && (
          <section role="status" className="flex flex-wrap items-center gap-4 rounded-2xl border border-green-200 bg-green-50 p-5 text-green-900">
            <CheckCircle2 className="size-8 text-green-600" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-bold">Sale completed: {formatPKR(lastSale.total)}</p>
              <p className="font-mono text-sm">{lastSale.orderNumber}</p>
              {paymentSummary(lastSale).pending > 0 && (
                <p className="mt-1 text-sm font-semibold">
                  Paid {formatPKR(paymentSummary(lastSale).paid)} · <span className="text-orange-700">Pending {formatPKR(paymentSummary(lastSale).pending)}</span>
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`/invoice/${lastSale.orderNumber}?receipt=1&print=1`} target="_blank" rel="noopener" className={buttonClass({ variant: "dark", size: "sm" })}>
                <Printer className="size-4" aria-hidden="true" /> Print receipt
              </a>
              <a href={`/invoice/${lastSale.orderNumber}?print=1`} target="_blank" rel="noopener" className={buttonClass({ variant: "outline", size: "sm" })}>
                A4 invoice
              </a>
            </div>
          </section>
        )}

        <UnitSearch taken={lines.map((l) => l.unit.id)} onAdd={addUnit} />
      </div>

      {/* Current bill */}
      <section className="flex flex-col rounded-2xl border border-slate-200/80 bg-white lg:sticky lg:top-6">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-bold text-brand-ink">Current bill</h2>
          <span className="text-sm text-slate-500">
            {lines.length} item{lines.length === 1 ? "" : "s"}
          </span>
        </div>

        <ul className="max-h-[40vh] flex-1 divide-y divide-slate-100 overflow-y-auto">
          {lines.length === 0 && <li className="px-5 py-10 text-center text-sm text-slate-500">No items yet. Scan a serial number or search for a product.</li>}
          {lines.map((l) => (
            <li key={l.unit.id} className="px-5 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{l.unit.product.name}</p>
                  <p className="text-xs text-slate-500">
                    <span className="font-mono">{l.unit.serialNumber}</span> · {conditionLabels[l.unit.product.condition]}
                    {l.unit.warrantyMonths > 0 && ` · ${l.unit.warrantyMonths} mo warranty`}
                  </p>
                </div>
                <button type="button" onClick={() => removeLine(l.unit.id)} aria-label={`Remove ${l.unit.serialNumber}`} className="rounded-full p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
              <label className="mt-2 flex items-center justify-between gap-2 text-sm">
                <span className="text-slate-500">Price (Rs)</span>
                <MoneyInput value={l.unitPrice} onChange={(v) => updatePrice(l.unit.id, v)} />
              </label>
            </li>
          ))}
        </ul>

        <div className="space-y-3 border-t border-slate-100 p-5 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <input
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              onBlur={lookUpCustomer}
              aria-label="Customer phone"
              placeholder="Customer phone"
              inputMode="tel"
              className={cn(inputClass, "h-10")}
            />
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} aria-label="Customer name" placeholder="Customer name" className={cn(inputClass, "h-10")} />
          </div>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} aria-label="Notes" placeholder="Notes (optional)" maxLength={500} className={cn(inputClass, "h-10")} />

          <div role="group" aria-label="Payment method" className="grid grid-cols-3 gap-1 rounded-full bg-slate-100 p-1">
            {paymentMethods.map((m) => (
              <button
                key={m.value}
                type="button"
                aria-pressed={paymentMethod === m.value}
                onClick={() => setPaymentMethod(m.value)}
                className={cn("h-9 rounded-full font-semibold transition-colors", paymentMethod === m.value ? "bg-white text-brand-ink shadow-sm" : "text-slate-500 hover:text-brand-ink")}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Subtotal</span>
            <span className="font-semibold">{formatPKR(subtotal)}</span>
          </div>
          <label className="flex items-center justify-between">
            <span className="text-slate-500">Discount (Rs)</span>
            <MoneyInput value={discount} onChange={setDiscount} />
          </label>
          <div className="flex justify-between border-t border-slate-100 pt-3 text-xl font-extrabold text-brand-ink">
            <span>Total</span>
            <span>{formatPKR(total)}</span>
          </div>
          <div role="group" aria-label="Full or part payment" className="grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
            {[
              { label: "Full payment", part: false },
              { label: "Part payment", part: true },
            ].map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={(paidNow !== null) === o.part}
                onClick={() => setPaidNow(o.part ? (paidNow ?? 0) : null)}
                className={cn("h-9 rounded-full font-semibold transition-colors", (paidNow !== null) === o.part ? "bg-white text-brand-ink shadow-sm" : "text-slate-500 hover:text-brand-ink")}
              >
                {o.label}
              </button>
            ))}
          </div>
          {paidNow !== null && (
            <div className="space-y-2 rounded-xl bg-orange-50 p-3">
              <label className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-700">Paid now (Rs)</span>
                <MoneyInput value={paidNow} onChange={setPaidNow} />
              </label>
              <div className="flex justify-between font-bold text-orange-700">
                <span>Pending</span>
                <span>{formatPKR(Math.max(0, total - paidNow))}</span>
              </div>
              <p className="text-xs text-slate-600">Customer name and phone are needed. Add the rest later in Admin → Orders.</p>
            </div>
          )}
          {paymentMethod === "CASH" && lines.length > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
              <label className="flex items-center gap-2">
                <span className="text-slate-500">Cash given</span>
                <input type="number" min={0} value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} className={cn(inputClass, "h-9 max-w-32 text-right")} />
              </label>
              {cashReceived && (
                <span className={cn("font-bold", change < 0 ? "text-red-600" : "text-green-700")}>
                  {change < 0 ? `${formatPKR(-change)} short` : `Change ${formatPKR(change)}`}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="outline" onClick={resetBill} disabled={busy || lines.length === 0}>
              Clear
            </Button>
            <Button variant="accent" className="flex-1" onClick={completeSale} disabled={busy || lines.length === 0}>
              {busy ? "Working…" : `Complete sale · ${formatPKR(dueNow)}`}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function MoneyInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <input
      type="number"
      min={0}
      value={value || ""}
      placeholder="0"
      onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
      className={cn(inputClass, "h-9 max-w-36 text-right")}
    />
  );
}

/** Finds in-stock units by product name or part of a serial (for selling without a scanner). */
function UnitSearch({ taken, onAdd }: { taken: string[]; onAdd: (u: PosUnit) => void }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ query: string; units: PosUnit[]; failed?: boolean }>({ query: "", units: [] });
  const query = useDebouncedValue(text.trim(), 250);

  useEffect(() => {
    if (query.length < 2) return;
    let live = true;
    api.pos
      .units(query)
      .then((units) => live && setResult({ query, units }))
      .catch(() => live && setResult({ query, units: [], failed: true }));
    return () => {
      live = false;
    };
  }, [query, taken.length]);

  const active = text.trim().length >= 2;
  const units = result.units.filter((u) => !taken.includes(u.id));

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
        <Search className="size-5 text-brand-blue" aria-hidden="true" />
        Find a product
      </h2>
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Search products in stock"
        placeholder="Laptop name, e.g. ThinkPad T480"
        className={cn(inputClass, "mt-3 h-12")}
      />
      {active && result.query !== text.trim() ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Searching…
        </p>
      ) : active && result.failed ? (
        <p className="mt-4 text-sm text-red-600">Could not search right now. Please try again.</p>
      ) : active && units.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Nothing in stock matches this search.</p>
      ) : active ? (
        <ul className="mt-3 divide-y divide-slate-100">
          {units.map((u) => (
            <li key={u.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{u.product.name}</p>
                <p className="text-xs text-slate-500">
                  <span className="font-mono">{u.serialNumber}</span> · {conditionLabels[u.product.condition]}
                </p>
              </div>
              <span className="font-bold whitespace-nowrap">{formatPKR(defaultPrice(u))}</span>
              <button type="button" onClick={() => onAdd(u)} aria-label={`Add ${u.product.name}, ${u.serialNumber}`} className="flex size-9 items-center justify-center rounded-full bg-brand-ink text-white hover:bg-brand-blue">
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
