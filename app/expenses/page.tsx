"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Plus, Receipt, RefreshCw, Trash2, WifiOff } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, ProgressBar, RequireTrip, SectionLabel, btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { useTrip, useTravelStore } from "@/store/useTravelStore";
import { useRates } from "@/hooks/useRates";
import { formatCurrency, formatINR, toInr } from "@/lib/currency";
import type { Expense, ExpenseCategory } from "@/types/travel";

const CURRENCIES = ["INR", "JPY", "THB", "IDR", "AED", "SGD", "EUR", "GBP", "USD"];
const CATEGORIES: ExpenseCategory[] = ["Food", "Stay", "Transport", "Activities", "Shopping", "Misc"];

export default function ExpensesPage() {
  return (
    <RequireTrip>
      <ExpensesView />
    </RequireTrip>
  );
}

function ExpensesView() {
  const trip = useTrip();
  const addExpense = useTravelStore((s) => s.addExpense);
  const deleteExpense = useTravelStore((s) => s.deleteExpense);
  const { toInr: rates, updatedAt, refreshing, error, refresh } = useRates();

  const inr = (e: Expense) => toInr(e.amount, e.currency, rates);
  const totalSpent = trip.expenses.reduce((s, e) => s + inr(e), 0);
  const budgetTotal = trip.dailyBudget * trip.days;
  const remaining = budgetTotal - totalSpent;

  const byDay = useMemo(
    () =>
      Array.from({ length: trip.days }, (_, i) => {
        const d = i + 1;
        const spent = trip.expenses.filter((e) => e.day === d).reduce((s, e) => s + toInr(e.amount, e.currency, rates), 0);
        return { day: d, spent };
      }),
    [trip.days, trip.expenses, rates],
  );

  const balances = useMemo(() => settle(trip.expenses, rates, trip.travelerNames), [trip.expenses, trip.travelerNames, rates]);

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Multi-currency · offline" title="Trip"
        accent="money" />

      {/* Summary */}
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="p-6 md:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-ink-3">Spent so far</p>
              <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{formatINR(totalSpent)}</p>
              <p className={`mt-1 text-sm ${remaining < 0 ? "text-danger" : "text-ink-2"}`}>
                {remaining >= 0 ? `${formatINR(remaining)} left of ${formatINR(budgetTotal)}` : `${formatINR(-remaining)} over budget`}
              </p>
            </div>
            <Badge tone="accent">Daily cap {formatINR(trip.dailyBudget)}</Badge>
          </div>
          <div className="mt-5">
            <ProgressBar value={totalSpent} max={Math.max(budgetTotal, 1)} tone={remaining < 0 ? "danger" : totalSpent > budgetTotal * 0.8 ? "warn" : "accent"} />
          </div>
        </Card>

        <CurrencyConverter rates={rates} local={trip.currency} />
      </section>

      {/* Per-day budget */}
      <section>
        <SectionLabel>Spend vs daily cap</SectionLabel>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {byDay.map(({ day, spent }) => {
            const over = spent > trip.dailyBudget;
            return (
              <Card key={day} className="p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Day {day}</span>
                  <span className={`tabular-nums ${over ? "text-danger" : "text-ink-2"}`}>
                    {formatINR(spent)} / {formatINR(trip.dailyBudget)}
                  </span>
                </div>
                <div className="mt-3">
                  <ProgressBar value={spent} max={Math.max(trip.dailyBudget, 1)} tone={over ? "danger" : "accent"} />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Splitter */}
      <section>
        <SectionLabel>Who owes whom</SectionLabel>
        <Card className="p-5">
          {balances.transfers.length === 0 ? (
            <p className="text-sm text-ink-2">Everyone is square. Add a shared expense to start splitting.</p>
          ) : (
            <ul className="space-y-3">
              {balances.transfers.map((t, i) => (
                <li key={i} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium">{t.from}</span>
                  <ArrowRight size={14} className="text-ink-3" />
                  <span className="font-medium">{t.to}</span>
                  <span className="ml-auto tabular-nums font-semibold">{formatINR(t.amount)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-3">
            {Object.entries(balances.net).map(([name, v]) => (
              <div key={name} className="text-sm">
                <p className="text-ink-3">{name}</p>
                <p className={`tabular-nums font-medium ${v >= 0 ? "text-success" : "text-danger"}`}>
                  {v >= 0 ? "gets " : "owes "}
                  {formatINR(Math.abs(v))}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Log */}
      <section>
        <SectionLabel>Expenses</SectionLabel>
        {trip.expenses.length === 0 ? (
          <EmptyState icon={Receipt} title="No expenses yet" body="Log what you spend below, in any currency. Totals convert to ₹ and split automatically." />
        ) : (
        <Card className="divide-y divide-line overflow-hidden">
          {trip.expenses.map((e) => (
            <div key={e.id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium">{e.title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
                  <Badge>{e.category}</Badge> Day {e.day} · paid by {e.paidBy} · split {e.splitWith.length}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold tabular-nums">{formatINR(inr(e))}</p>
                {e.currency !== "INR" && <p className="text-xs tabular-nums text-ink-3">{formatCurrency(e.amount, e.currency)}</p>}
              </div>
              <button onClick={() => deleteExpense(e.id)} aria-label={`Delete ${e.title}`} className="rounded-lg p-2 text-ink-3 hover:bg-surface-2 hover:text-danger">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </Card>
        )}
      </section>

      <AddExpense
        travelers={trip.travelerNames}
        days={trip.days}
        currency={trip.currency}
        onAdd={(e) => addExpense(e)}
      />

      <p className="flex flex-wrap items-center gap-2 text-xs text-ink-3">
        {typeof navigator !== "undefined" && !navigator.onLine ? <WifiOff size={12} /> : null}
        Rates {updatedAt === "baked-in" ? "built-in (approximate)" : `updated ${new Date(updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`}.
        <button onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-1 underline-offset-2 hover:underline disabled:opacity-50">
          <RefreshCw size={12} className={refreshing ? "animate-spin" : ""} /> Refresh
        </button>
        {error && <span className="text-warn">{error}</span>}
      </p>
    </div>
  );
}

function AddExpense({
  travelers,
  days,
  currency: localCurrency,
  onAdd,
}: {
  travelers: string[];
  days: number;
  currency: string;
  onAdd: (e: Omit<Expense, "id">) => void;
}) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState(localCurrency);
  const [category, setCategory] = useState<ExpenseCategory>("Food");
  const [paidBy, setPaidBy] = useState(travelers[0] ?? "");
  const [split, setSplit] = useState<string[]>(travelers);
  const [day, setDay] = useState(1);

  function toggle(name: string) {
    setSplit((s) => (s.includes(name) ? s.filter((x) => x !== name) : [...s, name]));
  }

  return (
    <section>
      <SectionLabel>Add expense</SectionLabel>
      <Card className="p-5">
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const value = Number(amount);
            if (!title.trim() || !(value > 0) || split.length === 0) return;
            onAdd({ title: title.trim(), amount: value, currency, category, paidBy, splitWith: split, day });
            setTitle("");
            setAmount("");
          }}
        >
          <input className={inputCls} placeholder="What for? e.g. Ramen dinner" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Expense title" />
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <input type="number" min={0} step="any" className={inputCls} placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount" />
            <select className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Currency">
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} aria-label="Category">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className={inputCls} value={day} onChange={(e) => setDay(Number(e.target.value))} aria-label="Day">
            {Array.from({ length: days }, (_, i) => i + 1).map((d) => <option key={d} value={d}>Day {d}</option>)}
          </select>
          <select className={inputCls} value={paidBy} onChange={(e) => setPaidBy(e.target.value)} aria-label="Paid by">
            {travelers.map((t) => <option key={t}>{t}</option>)}
          </select>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-2 text-xs font-medium text-ink-2">Split between</legend>
            {travelers.map((t) => (
              <label key={t} className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition ${split.includes(t) ? "border-ink bg-ink text-bg" : "border-line text-ink-2"}`}>
                <input type="checkbox" className="sr-only" checked={split.includes(t)} onChange={() => toggle(t)} />
                {t}
              </label>
            ))}
          </fieldset>
          <button type="submit" className={`${btnPrimary} sm:col-span-2`}>
            <Plus size={15} /> Add expense
          </button>
        </form>
      </Card>
    </section>
  );
}

function CurrencyConverter({ rates, local }: { rates: Record<string, number>; local: string }) {
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState(local === "INR" ? "USD" : local);
  const [to, setTo] = useState("INR");
  const value = Number(amount) || 0;
  const inr = toInr(value, from, rates);
  const result = to === "INR" ? inr : inr / (rates[to] ?? 1);
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-ink-3">Converter · offline</p>
      <div className="mt-3 space-y-2">
        <div className="flex gap-2">
          <input type="number" inputMode="decimal" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount to convert" />
          <select className={`${inputCls} w-28`} value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From">
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <div className="flex-1 truncate rounded-xl bg-surface-2 px-3.5 py-2.5 text-[15px] font-semibold tabular-nums">
            {formatCurrency(result, to)}
          </div>
          <select className={`${inputCls} w-28`} value={to} onChange={(e) => setTo(e.target.value)} aria-label="To">
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <button className={`${btnGhost} mt-3 w-full`} onClick={() => { setFrom(to); setTo(from); }}>
        Swap
      </button>
    </Card>
  );
}

/** Equal-split settlement: net balance per traveller, then greedy transfers. */
function settle(expenses: Expense[], rates: Record<string, number>, people: string[]) {
  const net: Record<string, number> = Object.fromEntries(people.map((p) => [p, 0]));
  for (const e of expenses) {
    const amt = toInr(e.amount, e.currency, rates);
    const share = amt / Math.max(e.splitWith.length, 1);
    if (net[e.paidBy] !== undefined) net[e.paidBy] += amt;
    for (const p of e.splitWith) if (net[p] !== undefined) net[p] -= share;
  }
  const creditors = Object.entries(net).filter(([, v]) => v > 0.5).map(([n, v]) => ({ n, v }));
  const debtors = Object.entries(net).filter(([, v]) => v < -0.5).map(([n, v]) => ({ n, v: -v }));
  const transfers: { from: string; to: string; amount: number }[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].v, creditors[j].v);
    transfers.push({ from: debtors[i].n, to: creditors[j].n, amount: Math.round(pay) });
    debtors[i].v -= pay;
    creditors[j].v -= pay;
    if (debtors[i].v < 0.5) i++;
    if (creditors[j].v < 0.5) j++;
  }
  return { net: Object.fromEntries(Object.entries(net).map(([k, v]) => [k, Math.round(v)])), transfers };
}
