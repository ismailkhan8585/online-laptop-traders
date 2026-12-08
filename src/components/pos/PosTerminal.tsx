"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { ApiError, api } from "@/lib/api";
import { conditionLabels, formatPKR } from "@/lib/utils";
import type { CreateSaleInput, InventoryUnit, Order } from "@/types";

type PosPaymentMethod = CreateSaleInput["paymentMethod"];

interface BillLine {
  unit: InventoryUnit;
  unitPrice: number;
}

const paymentMethods: { value: PosPaymentMethod; label: string }[] = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
];

function defaultPrice(unit: InventoryUnit): number {
  return Number(unit.product.salePrice ?? unit.product.price);
}

export function PosTerminal() {
  const scanRef = useRef<HTMLInputElement>(null);
  const [serial, setSerial] = useState("");
  const [lines, setLines] = useState<BillLine[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PosPaymentMethod>("CASH");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastSale, setLastSale] = useState<Order | null>(null);

  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice, 0);
  const total = Math.max(0, subtotal - discount);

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
      const unit = await api.inventory.getBySerial(value);
      if (unit.status !== "IN_STOCK") {
        setError(`${unit.serialNumber} is ${unit.status.replace("_", " ").toLowerCase()} and cannot be sold.`);
      } else {
        setLines((prev) => [...prev, { unit, unitPrice: defaultPrice(unit) }]);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not reach the server.");
    } finally {
      setBusy(false);
      setSerial("");
      scanRef.current?.focus();
    }
  }

  function updatePrice(serialNumber: string, price: number) {
    setLines((prev) => prev.map((l) => (l.unit.serialNumber === serialNumber ? { ...l, unitPrice: price } : l)));
  }

  function removeLine(serialNumber: string) {
    setLines((prev) => prev.filter((l) => l.unit.serialNumber !== serialNumber));
  }

  function resetBill() {
    setLines([]);
    setDiscount(0);
    setCustomerName("");
    setCustomerPhone("");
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

    setBusy(true);
    try {
      const order = await api.pos.createSale({
        items: lines.map((l) => ({ serialNumber: l.unit.serialNumber, unitPrice: l.unitPrice })),
        discount,
        paymentMethod,
        customer: customerName.trim() ? { name: customerName.trim(), phone: customerPhone.trim() } : undefined,
      });
      setLastSale(order);
      resetBill();
      // TODO: print receipt (80mm thermal layout)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid flex-1 gap-6 p-6 lg:grid-cols-[1fr_420px]">
      {/* Left: product search / serial scan */}
      <section className="space-y-4 rounded-lg border border-border bg-white p-6">
        <h1 className="text-xl font-bold text-brand-navy">Scan laptop</h1>
        <form onSubmit={handleScan} className="flex gap-2">
          <input
            ref={scanRef}
            autoFocus
            value={serial}
            onChange={(e) => setSerial(e.target.value)}
            placeholder="Scan barcode or type serial number, then Enter"
            className="flex-1 rounded-md border border-border px-4 py-3 font-mono text-lg uppercase"
            aria-label="Serial number"
          />
          <Button type="submit" disabled={busy || !serial.trim()}>
            Add
          </Button>
        </form>

        {error && <ErrorNotice message={error} />}

        {lastSale && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            Sale completed: <span className="font-mono font-semibold">{lastSale.orderNumber}</span> &mdash; {formatPKR(lastSale.total)}
          </div>
        )}

        {/* TODO: product name search (GET /api/products?search=) to pick a unit without a scanner */}
      </section>

      {/* Right: current bill */}
      <section className="flex flex-col rounded-lg border border-border bg-white">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-bold text-brand-navy">Current bill</h2>
        </div>

        <ul className="flex-1 divide-y divide-border overflow-y-auto">
          {lines.length === 0 && <li className="px-6 py-10 text-center text-sm text-slate-400">No items yet. Scan a laptop.</li>}
          {lines.map((l) => (
            <li key={l.unit.id} className="space-y-2 px-6 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{l.unit.product.name}</p>
                  <p className="font-mono text-xs text-slate-500">
                    {l.unit.serialNumber} · {conditionLabels[l.unit.product.condition]} · {l.unit.warrantyMonths}m warranty
                  </p>
                </div>
                <button type="button" onClick={() => removeLine(l.unit.serialNumber)} className="text-xs text-red-600 hover:underline">
                  Remove
                </button>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-slate-500">Price (Rs)</span>
                <input
                  type="number"
                  min={0}
                  value={l.unitPrice}
                  onChange={(e) => updatePrice(l.unit.serialNumber, Math.max(0, Number(e.target.value) || 0))}
                  className="w-36 rounded-md border border-border px-2 py-1 text-right"
                />
              </label>
            </li>
          ))}
        </ul>

        <div className="space-y-3 border-t border-border px-6 py-4 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer name (optional)" className="rounded-md border border-border px-3 py-2" />
            <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="03XXXXXXXXX" inputMode="tel" className="rounded-md border border-border px-3 py-2" />
          </div>

          <div className="flex gap-2">
            {paymentMethods.map((m) => (
              <Button key={m.value} variant={paymentMethod === m.value ? "primary" : "outline"} onClick={() => setPaymentMethod(m.value)} className="flex-1">
                {m.label}
              </Button>
            ))}
          </div>

          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatPKR(subtotal)}</span>
          </div>
          <label className="flex items-center justify-between">
            <span>Discount (Rs)</span>
            <input
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
              className="w-36 rounded-md border border-border px-2 py-1 text-right"
            />
          </label>
          <div className="flex justify-between text-xl font-bold text-brand-navy">
            <span>Total</span>
            <span className="text-brand-orange-text">{formatPKR(total)}</span>
          </div>

          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={resetBill} disabled={busy || lines.length === 0}>
              Clear
            </Button>
            <Button variant="accent" className="flex-1 py-3 text-base" onClick={completeSale} disabled={busy || lines.length === 0}>
              {busy ? "Processing..." : `Complete sale · ${formatPKR(total)}`}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
