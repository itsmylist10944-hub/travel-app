"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, ArrowRight, Exchange, Food, More, Plus, Receipt, RefreshCw, Shopping, Stay, Transport, Trash2, type IconProps } from "@/components/icons";
import { Card, EmptyState, Modal, PageHeader, RequireTrip, SectionLabel, btnPrimary, inputCls } from "@/components/ui";
import { Avatar } from "@/components/brand";
import { CountUp, Ring, Segmented } from "@/components/motion";
import { toast } from "@/components/Toaster";
import { useTrip, useTravelStore } from "@/store/useTravelStore";
import { useRates } from "@/hooks/useRates";
import { formatCurrency, formatINR, toInr } from "@/lib/currency";
import type { Expense, ExpenseCategory } from "@/types/travel";

const CURRENCIES = ["INR", "JPY", "THB", "IDR", "AED", "SGD", "EUR", "GBP", "USD"];
const CATEGORIES: ExpenseCategory[] = ["Food", "Stay", "Transport", "Activities", "Shopping", "Misc"];

const CAT_STYLE: Record<ExpenseCategory, { icon: React.ComponentType<IconProps>; tint: string }> = {
  Food: { icon: Food, tint: "bg-warn-soft text-warn" },
  Stay: { icon: Stay, tint: "bg-accent-soft text-accent" },
  Transport: { icon: Transport, tint: "bg-success-soft text-success" },
  Activities: { icon: Activity, tint: "bg-[#efe9ff] text-[#6d4ed8] dark:bg-[#231a3d] dark:text-[#b8a4ff]" },
  Shopping: { icon: Shopping, tint: "bg-danger-soft text-danger" },
  Misc: { icon: More, tint: "bg-surface-2 text-ink-2" },
};

// Selects sized for inline rows (no w-full, so siblings keep their space).
const selectCls = "shrink-0 rounded-2xl border border-line bg-surface px-3 py-3 text-[15px] text-ink focus:border-accent focus:outline-none";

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
  const [adding, setAdding] = useState(false);

  const inr = (e: Expense) => toInr(e.amount, e.currency, rates);
  const totalSpent = trip.expenses.reduce((s, e) => s + inr(e), 0);
  const budgetTotal = trip.dailyBudget * trip.days;
  const remaining = budgetTotal - totalSpent;
  const usedPct = (totalSpent / Math.max(budgetTotal, 1)) * 100;

  const byDay = useMemo(
    () =>
      Array.from({ length: trip.days }, (_, i) => ({
        day: i + 1,
        spent: trip.expenses.filter((e) => e.day === i + 1).reduce((s, e) => s + toInr(e.amount, e.currency, rates), 0),
      })),
    [trip.days, trip.expenses, rates],
  );
  const chartMax = Math.max(trip.dailyBudget * 1.25, ...byDay.map((d) => d.spent), 1);

  const balances = useMemo(() => settle(trip.expenses, rates, trip.travelerNames), [trip.expenses, trip.travelerNames, rates]);

  return (
    <div className="stagger space-y-8">
      <PageHeader
        eyebrow={`${trip.destination} · multi-currency, offline`}
        title="Trip money"
        action={
          <button onClick={() => setAdding(true)} className={`${btnPrimary} press`}>
            <Plus size={17} /> Add expense
          </button>
        }
      />

      {/* Budget ring */}
      <Card className="flex items-center gap-5 p-5 sm:p-6">
        <Ring value={usedPct} size={128} stroke={11} color={remaining < 0 ? "var(--danger)" : usedPct > 80 ? "var(--warn)" : "var(--accent)"}>
          <div className="text-center leading-tight">
            <p className="text-[11px] font-medium text-ink-3">Spent</p>
            <p className="text-[17px] font-semibold">
              <CountUp value={totalSpent} format={formatINR} />
            </p>
          </div>
        </Ring>
        <div className="min-w-0 flex-1 space-y-3">
          <Stat label={remaining >= 0 ? "Left to spend" : "Over budget"} value={Math.abs(remaining)} tone={remaining < 0 ? "text-danger" : "text-ink"} />
          <div className="flex gap-6">
            <Stat label="Total budget" value={budgetTotal} small />
            <Stat label="Daily cap" value={trip.dailyBudget} small />
          </div>
        </div>
      </Card>

      {/* Daily chart */}
      <section>
        <SectionLabel>Spend by day</SectionLabel>
        <Card className="p-5">
          <div className="relative flex h-40 items-end gap-2 sm:gap-3">
            {/* Daily cap line */}
            <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-accent/50" style={{ bottom: `${(trip.dailyBudget / chartMax) * 100}%` }}>
              <span className="absolute -top-5 right-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent">cap {formatINR(trip.dailyBudget)}</span>
            </div>
            {byDay.map(({ day, spent }, i) => {
              const over = spent > trip.dailyBudget;
              return (
                <div key={day} className="group relative flex h-full flex-1 flex-col justify-end">
                  <motion.div
                    className={`w-full rounded-t-[10px] rounded-b-[4px] ${over ? "bg-danger" : spent ? "bg-gradient-to-t from-accent to-accent-2" : "bg-surface-2"}`}
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(spent ? 6 : 3, (spent / chartMax) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 90, damping: 16, delay: 0.1 + i * 0.05 }}
                  />
                  <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 scale-90 whitespace-nowrap rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-bg opacity-0 transition group-hover:scale-100 group-hover:opacity-100">
                    {formatINR(spent)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2 sm:gap-3">
            {byDay.map(({ day }) => (
              <span key={day} className="flex-1 text-center text-[11px] font-medium text-ink-3">
                D{day}
              </span>
            ))}
          </div>
        </Card>
      </section>

      {/* Converter */}
      <section>
        <SectionLabel>Currency converter</SectionLabel>
        <CurrencyConverter rates={rates} local={trip.currency} />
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
                <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="flex items-center gap-3 text-sm">
                  <Avatar name={t.from} size={32} />
                  <span className="font-semibold">{t.from}</span>
                  <ArrowRight size={15} className="text-ink-3" />
                  <Avatar name={t.to} size={32} />
                  <span className="font-semibold">{t.to}</span>
                  <span className="ml-auto font-semibold tabular-nums">{formatINR(t.amount)}</span>
                </motion.li>
              ))}
            </ul>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line/70 pt-4 sm:grid-cols-3">
            {Object.entries(balances.net).map(([name, v]) => (
              <div key={name} className="flex items-center gap-2.5 rounded-2xl bg-surface-2/70 p-2.5">
                <Avatar name={name} size={30} />
                <div className="min-w-0 text-[12.5px] leading-tight">
                  <p className="truncate font-semibold">{name}</p>
                  <p className={`tabular-nums ${v >= 0 ? "text-success" : "text-danger"}`}>
                    {v >= 0 ? "gets " : "owes "}
                    {formatINR(Math.abs(v))}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Log */}
      <section>
        <SectionLabel>Expenses</SectionLabel>
        {trip.expenses.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No expenses yet"
            body="Log what you spend in any currency. Totals convert to ₹ and split automatically."
            action={
              <button onClick={() => setAdding(true)} className={`${btnPrimary} press`}>
                <Plus size={17} /> Add your first expense
              </button>
            }
          />
        ) : (
          <ul className="space-y-2.5">
            <AnimatePresence initial={false}>
              {[...trip.expenses].reverse().map((e) => {
                const { icon: Icon, tint } = CAT_STYLE[e.category];
                return (
                  <motion.li
                    key={e.id}
                    layout
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 40, height: 0, marginTop: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="glass-card flex items-center gap-3.5 overflow-hidden rounded-[20px] p-3 pr-2"
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tint}`}>
                      <Icon size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold">{e.title}</p>
                      <p className="truncate text-[12px] text-ink-3">
                        Day {e.day} · {e.paidBy} paid · split {e.splitWith.length}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[15px] font-semibold tabular-nums">{formatINR(inr(e))}</p>
                      {e.currency !== "INR" && <p className="text-[11px] tabular-nums text-ink-3">{formatCurrency(e.amount, e.currency)}</p>}
                    </div>
                    <button onClick={() => deleteExpense(e.id)} aria-label={`Delete ${e.title}`} className="press rounded-full p-2 text-ink-3 hover:bg-danger-soft hover:text-danger">
                      <Trash2 size={16} />
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <p className="flex flex-wrap items-center gap-2 text-xs text-ink-3">
        Rates {updatedAt === "baked-in" ? "built-in (approximate)" : `updated ${new Date(updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`}.
        <button onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-1 font-medium text-accent disabled:opacity-50">
          <motion.span animate={refreshing ? { rotate: 360 } : { rotate: 0 }} transition={refreshing ? { repeat: Infinity, duration: 0.9, ease: "linear" } : {}} className="flex">
            <RefreshCw size={13} />
          </motion.span>
          Refresh
        </button>
        {error && <span className="text-warn">{error}</span>}
      </p>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add expense">
        <AddExpense
          travelers={trip.travelerNames}
          days={trip.days}
          currency={trip.currency}
          onAdd={(e) => {
            addExpense(e);
            toast(`${e.title} added`);
            setAdding(false);
          }}
        />
      </Modal>
    </div>
  );
}

function Stat({ label, value, tone = "text-ink", small }: { label: string; value: number; tone?: string; small?: boolean }) {
  return (
    <div>
      <p className="text-[12px] font-medium text-ink-3">{label}</p>
      <p className={`font-semibold tracking-tight ${small ? "text-[15px]" : "text-[26px]"} ${tone}`}>
        <CountUp value={value} format={formatINR} />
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
  const [currency, setCurrency] = useState(CURRENCIES.includes(localCurrency) ? localCurrency : "INR");
  const [category, setCategory] = useState<ExpenseCategory>("Food");
  const [paidBy, setPaidBy] = useState(travelers[0] ?? "");
  const [split, setSplit] = useState<string[]>(travelers);
  const [day, setDay] = useState(1);
  const valid = title.trim() && Number(amount) > 0 && split.length > 0;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        onAdd({ title: title.trim(), amount: Number(amount), currency, category, paidBy, splitWith: split, day });
      }}
    >
      <div className="flex gap-2">
        <input type="number" min={0} step="any" inputMode="decimal" autoFocus className={`${inputCls} text-[22px] font-semibold`} placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount" />
        <select className={`${selectCls} w-24`} value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Currency">
          {CURRENCIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <input className={inputCls} placeholder="What for? e.g. Dinner at Pontocho" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Expense title" />

      <div>
        <p className="mb-2 text-[12px] font-semibold text-ink-2">Category</p>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((c) => {
            const { icon: Icon, tint } = CAT_STYLE[c];
            const active = c === category;
            return (
              <button
                type="button"
                key={c}
                onClick={() => setCategory(c)}
                className={`press flex items-center gap-2 rounded-2xl border p-2 text-[12.5px] font-semibold transition-colors ${active ? "border-accent bg-accent-soft" : "border-line bg-surface"}`}
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${tint}`}>
                  <Icon size={16} />
                </span>
                {c}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-ink-2">Day</span>
          <select className={`${selectCls} w-full`} value={day} onChange={(e) => setDay(Number(e.target.value))}>
            {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                Day {d}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-ink-2">Paid by</span>
          <select className={`${selectCls} w-full`} value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {travelers.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <p className="mb-2 text-[12px] font-semibold text-ink-2">Split between</p>
        <div className="flex flex-wrap gap-2">
          {travelers.map((t) => {
            const on = split.includes(t);
            return (
              <button
                type="button"
                key={t}
                onClick={() => setSplit((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]))}
                className={`press flex items-center gap-2 rounded-full py-1 pl-1 pr-3.5 text-[13px] font-semibold transition-colors ${on ? "bg-ink text-bg" : "bg-surface-2 text-ink-2"}`}
              >
                <Avatar name={t} size={26} />
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <button type="submit" disabled={!valid} className={`${btnPrimary} press w-full py-4`}>
        <Plus size={17} /> Add expense
      </button>
    </form>
  );
}

function CurrencyConverter({ rates, local }: { rates: Record<string, number>; local: string }) {
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState(local === "INR" || !CURRENCIES.includes(local) ? "USD" : local);
  const [to, setTo] = useState("INR");
  const [spins, setSpins] = useState(0);
  const pairs = useMemo(() => CURRENCIES.map((c) => ({ value: c, label: c })), []);
  const value = Number(amount) || 0;
  const result = to === "INR" ? toInr(value, from, rates) : toInr(value, from, rates) / (rates[to] ?? 1);

  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <input type="number" inputMode="decimal" className={`${inputCls} min-w-0 text-[18px] font-semibold`} value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount to convert" />
        <select className={`${selectCls} w-[92px]`} value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From currency">
          {pairs.map((p) => (
            <option key={p.value}>{p.value}</option>
          ))}
        </select>
      </div>
      <div className="relative my-2 flex justify-center">
        <div className="absolute inset-x-0 top-1/2 border-t border-line/70" />
        <motion.button
          onClick={() => {
            setFrom(to);
            setTo(from);
            setSpins((n) => n + 1);
          }}
          aria-label="Swap currencies"
          animate={{ rotate: spins * 180 }}
          whileTap={{ scale: 0.88 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-ink text-bg shadow-float"
        >
          <Exchange size={18} />
        </motion.button>
      </div>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1 truncate rounded-2xl bg-accent-soft px-4 py-3 text-[20px] font-semibold text-accent">
          <CountUp value={result} format={(n) => formatCurrency(n, to)} duration={0.5} />
        </div>
        <select className={`${selectCls} w-[92px]`} value={to} onChange={(e) => setTo(e.target.value)} aria-label="To currency">
          {pairs.map((p) => (
            <option key={p.value}>{p.value}</option>
          ))}
        </select>
      </div>
      <div className="mt-4">
        <Segmented
          id="quick-amount"
          size="sm"
          options={["100", "500", "1000", "5000"]}
          value={["100", "500", "1000", "5000"].includes(amount) ? amount : ("" as string)}
          onChange={setAmount}
        />
      </div>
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
