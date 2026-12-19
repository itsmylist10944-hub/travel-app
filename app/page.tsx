"use client";

export default function HomePage() {
  return (
    <div style={{ padding: "40px", textAlign: "center", fontSize: "24px", fontWeight: "bold", color: "#2f6cf0" }}>
      ✅ HOME PAGE - AI CHAT SHOULD NOT BE HERE
    </div>
  );
}

/*
import { motion } from "framer-motion";
import { Sparkles, CalendarDays, Luggage, Wallet } from "@/components/icons";
import { useTravelStore } from "@/store/useTravelStore";
import Link from "next/link";

export default function HomePage() {
  const trip = useTravelStore((s) => {
    const activeId = s.activeTripId;
    return s.trips.find((t) => t.id === activeId);
  });
  const setChatOpen = useTravelStore((s) => s.setChatOpen);

  if (!trip) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="relative h-16 w-16 mb-8"
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent to-accent-2 animate-pulse" />
          <Sparkles size={40} className="relative z-10 text-white" />
        </motion.div>

        <h1 className="text-4xl font-bold tracking-tight mb-3">Start Planning Your Adventure</h1>
        <p className="text-lg text-ink-2 mb-8 max-w-md">
          Click the AI orb in the top right to chat with your travel companion and plan your next trip.
        </p>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setChatOpen(true)}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-accent text-white font-medium shadow-lg hover:shadow-xl transition-shadow mb-8"
        >
          <Sparkles size={20} />
          Start Planning
        </motion.button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-12 max-w-md">
          <div className="glass-card rounded-[20px] p-5 text-left">
            <div className="text-2xl mb-2">🌍</div>
            <p className="font-semibold text-sm mb-1">Choose Destination</p>
            <p className="text-xs text-ink-3">Pick where you want to go</p>
          </div>
          <div className="glass-card rounded-[20px] p-5 text-left">
            <div className="text-2xl mb-2">📅</div>
            <p className="font-semibold text-sm mb-1">Plan Itinerary</p>
            <p className="text-xs text-ink-3">Map out your activities</p>
          </div>
          <div className="glass-card rounded-[20px] p-5 text-left">
            <div className="text-2xl mb-2">🎒</div>
            <p className="font-semibold text-sm mb-1">Packing List</p>
            <p className="text-xs text-ink-3">Pack smart for your trip</p>
          </div>
          <div className="glass-card rounded-[20px] p-5 text-left">
            <div className="text-2xl mb-2">💰</div>
            <p className="font-semibold text-sm mb-1">Budget Tracker</p>
            <p className="text-xs text-ink-3">Monitor your spending</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="glass-card rounded-[28px] p-6 sm:p-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs font-semibold text-accent uppercase tracking-wide mb-2">Active Trip</p>
            <h1 className="text-3xl font-bold">{trip.destination}</h1>
            <p className="text-ink-2 mt-1">{trip.country}</p>
          </div>
          <div className="text-right">
            {trip.startDate && <p className="text-sm font-medium">{trip.startDate}</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Link href="/itinerary" className="glass-card rounded-[20px] p-4 hover:shadow-float transition-shadow text-center">
          <div className="text-2xl mb-2">📅</div>
          <p className="text-xs font-medium text-ink-2">Itinerary</p>
          <p className="text-sm font-bold text-accent mt-1">{trip.days ?? 0} Days</p>
        </Link>

        <Link href="/packing" className="glass-card rounded-[20px] p-4 hover:shadow-float transition-shadow text-center">
          <div className="text-2xl mb-2">🎒</div>
          <p className="text-xs font-medium text-ink-2">Packing</p>
          <p className="text-sm font-bold text-accent mt-1">0 Items</p>
        </Link>

        <Link href="/expenses" className="glass-card rounded-[20px] p-4 hover:shadow-float transition-shadow text-center">
          <div className="text-2xl mb-2">💰</div>
          <p className="text-xs font-medium text-ink-2">Expenses</p>
          <p className="text-sm font-bold text-accent mt-1">$0</p>
        </Link>

        <button
          onClick={() => setChatOpen(true)}
          className="glass-card rounded-[20px] p-4 hover:shadow-float transition-shadow text-center hover:bg-accent/10"
        >
          <div className="text-2xl mb-2">✨</div>
          <p className="text-xs font-medium text-ink-2">AI Help</p>
          <p className="text-sm font-bold text-accent mt-1">Ask</p>
        </button>
      </div>

      <div className="glass-card rounded-[20px] p-5 sm:p-6">
        <p className="text-sm font-semibold mb-4">Quick Actions</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setChatOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accent/40 bg-accent/10 text-accent font-medium text-sm hover:bg-accent/20 transition-colors">
            <Sparkles size={16} />
            Chat with AI
          </button>
          <Link href="/itinerary" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-line bg-surface text-ink-2 font-medium text-sm hover:text-ink transition-colors">
            <CalendarDays size={16} />
            Plan Activities
          </Link>
          <Link href="/packing" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-line bg-surface text-ink-2 font-medium text-sm hover:text-ink transition-colors">
            <Luggage size={16} />
            Packing List
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
*/
