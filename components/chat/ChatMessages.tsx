"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, Plus, Wallet, CloudSun } from "@/components/icons";
import { DrawCheck } from "@/components/motion";
import Link from "next/link";
import { ArrowCircle, Orb, PhotoCover } from "@/components/brand";
import { rangeLabel } from "@/lib/time";
import { formatINR } from "@/lib/currency";
import type { AiAction, ChatMessage, TripDraft } from "@/types/travel";

export function ChatMessages({
  messages,
  busy,
  onApply,
  onApplyAll,
  onSuggestion,
}: {
  messages: ChatMessage[];
  busy: boolean;
  onApply: (msgId: string, idx: number) => void;
  onApplyAll: (msgId: string) => void;
  onSuggestion: (text: string) => void;
}) {
  const last = messages[messages.length - 1];
  return (
    <div className="space-y-6">
      {messages.map((m) => (
        <Message
          key={m.id}
          msg={m}
          isLast={m.id === last?.id}
          busy={busy}
          onApply={(i) => onApply(m.id, i)}
          onApplyAll={() => onApplyAll(m.id)}
          onSuggestion={onSuggestion}
        />
      ))}
    </div>
  );
}

function Message({
  msg,
  isLast,
  busy,
  onApply,
  onApplyAll,
  onSuggestion,
}: {
  msg: ChatMessage;
  isLast: boolean;
  busy: boolean;
  onApply: (i: number) => void;
  onApplyAll: () => void;
  onSuggestion: (t: string) => void;
}) {
  if (msg.role === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        style={{ originX: 1, originY: 1 }}
        className="flex justify-end"
      >
        <div className="max-w-[85%] rounded-[22px] rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-relaxed text-bg">{msg.text}</div>
      </motion.div>
    );
  }

  const actions = msg.actions ?? [];
  const applied = new Set(msg.appliedIdx ?? []);
  const smallActions = actions.map((a, i) => ({ a, i })).filter(({ a }) => a.type !== "create_trip");
  const pendingSmall = smallActions.filter(({ i }) => !applied.has(i));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="flex gap-3"
    >
      <div className="pt-0.5">
        <Orb size={22} active={busy && isLast} />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        {msg.text ? (
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-ink">{msg.text}</p>
        ) : (
          <Typing />
        )}

        {actions.map((a, i) =>
          a.type === "create_trip" ? (
            <TripProposal key={i} draft={a.trip} created={applied.has(i)} onCreate={() => onApply(i)} />
          ) : null,
        )}

        {smallActions.length > 0 && (
          <div className="space-y-2">
            {smallActions.map(({ a, i }) => (
              <ActionCard key={i} action={a} applied={applied.has(i)} onApply={() => onApply(i)} />
            ))}
            {pendingSmall.length > 1 && (
              <button onClick={onApplyAll} className="w-full rounded-full bg-ink py-2.5 text-sm font-semibold text-bg active:scale-[0.99]">
                Apply all {pendingSmall.length}
              </button>
            )}
          </div>
        )}

        {isLast && !busy && !actions.some((a, i) => a.type === "create_trip" && applied.has(i)) && msg.suggestions && msg.suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {msg.suggestions.map((s) => (
              <button
                key={s}
                onClick={() => onSuggestion(s)}
                className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink-2 transition hover:border-accent hover:text-ink"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

const ACTION_KIND: Record<AiAction["type"], string> = {
  create_trip: "Trip",
  update_trip: "Trip",
  add_itinerary_item: "Itinerary",
  move_item: "Timeline",
  remove_item: "Itinerary",
  update_budget: "Budget",
  generate_packing_list: "Packing",
  add_destination_tip: "Tip",
};

function ActionCard({ action, applied, onApply }: { action: AiAction; applied: boolean; onApply: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: applied ? 0.75 : 1, y: 0 }}
      className="glass-card flex items-center gap-3 rounded-[18px] p-3.5"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-accent">{ACTION_KIND[action.type]}</p>
        <p className={`mt-0.5 text-sm font-medium leading-snug text-ink transition ${applied ? "line-through decoration-ink-3/60" : ""}`}>{action.label}</p>
      </div>
      <motion.button
        onClick={onApply}
        disabled={applied}
        whileTap={{ scale: 0.9 }}
        animate={applied ? { scale: [1, 1.12, 1] } : { scale: 1 }}
        transition={{ duration: 0.35 }}
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
          applied ? "bg-success-soft text-success" : "bg-accent-soft text-accent hover:bg-accent hover:text-white"
        }`}
      >
        {applied ? <DrawCheck checked size={14} /> : <Plus size={14} />}
        {applied ? "Applied" : "Apply"}
      </motion.button>
    </motion.div>
  );
}

function TripProposal({ draft, created, onCreate }: { draft: TripDraft; created: boolean; onCreate: () => void }) {
  const byDay = Array.from({ length: draft.days }, (_, i) => draft.items.filter((it) => it.day === i + 1));
  const shown = byDay.slice(0, 4);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card"
    >
      <PhotoCover name={draft.destination} className="h-52" sizes="(max-width: 640px) 100vw, 600px">
        <div className="flex h-full flex-col justify-between p-5 text-white">
          <div className="flex flex-wrap gap-1.5">
            <span className="glass rounded-full px-3 py-1 text-[11px] font-semibold">{rangeLabel(draft.startDate, draft.days)}</span>
            <span className="glass rounded-full px-3 py-1 text-[11px] font-semibold">
              {draft.travelers} {draft.travelers === 1 ? "traveller" : "travellers"}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">{draft.country}</p>
            <p className="display text-[40px] text-white">{draft.destination}</p>
          </div>
        </div>
      </PhotoCover>

      <div className="grid grid-cols-3 gap-px border-b border-line bg-line">
        <Fact icon={Wallet} label="Per day" value={`≈ ${formatINR(draft.dailyBudget)}`} />
        <Fact icon={CloudSun} label="Weather" value={draft.climate} />
        <Fact icon={CalendarDays} label="Plans" value={`${draft.items.length} stops`} />
      </div>

      <ol className="space-y-3 p-5">
        {shown.map((items, i) => (
          <motion.li
            key={i}
            className="flex gap-3"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 + i * 0.08, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[11px] font-bold text-ink-2">{i + 1}</span>
            <p className="text-sm leading-relaxed text-ink-2">
              {items.length ? items.map((it) => it.title).join(" · ") : <span className="text-ink-3">Free day</span>}
            </p>
          </motion.li>
        ))}
        {byDay.length > shown.length && <li className="pl-9 text-xs text-ink-3">+ {byDay.length - shown.length} more days</li>}
      </ol>

      <div className="border-t border-line p-4">
        <AnimatePresence mode="wait" initial={false}>
          {created ? (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 26 }}>
              <Link href="/" className="flex w-full items-center justify-center gap-2 rounded-full bg-success-soft py-3 text-sm font-semibold text-success">
                <DrawCheck checked size={16} /> Trip created · Open it <ArrowRight size={15} />
              </Link>
            </motion.div>
          ) : (
            <motion.button
              key="create"
              onClick={onCreate}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="shimmer flex w-full items-center justify-between rounded-full bg-ink py-1.5 pl-6 pr-1.5 text-[15px] font-semibold text-bg"
            >
              Create trip <ArrowCircle size={40} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function Fact({ icon: Icon, label, value }: { icon: React.ComponentType<{ size?: number; className?: string }>; label: string; value: string }) {
  return (
    <div className="bg-surface px-4 py-3">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">
        <Icon size={11} /> {label}
      </p>
      <p className="mt-1 truncate text-[13px] font-semibold capitalize">{value}</p>
    </div>
  );
}

function Typing() {
  return (
    <div className="flex h-6 items-center gap-1" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-ink-3"
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}
