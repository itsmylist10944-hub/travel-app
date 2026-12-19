"use client";

import { motion } from "framer-motion";
import { CalendarDays, Luggage, Wallet, MapPin, Sparkles, Check } from "@/components/icons";
import { useTravelStore } from "@/store/useTravelStore";
import Link from "next/link";

export default function HomePage() {
  const trip = useTravelStore((s) => {
    const activeId = s.activeTripId;
    return s.trips.find((t) => t.id === activeId);
  });

  if (!trip) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 }} className="relative h-16 w-16 mb-8">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent to-accent-2 animate-pulse" />
          <Sparkles size={40} className="relative z-10 text-white" />
        </motion.div>
        <h1 className="text-4xl font-bold tracking-tight mb-3">Start Planning Your Adventure</h1>
        <p className="text-lg text-ink-2 mb-8 max-w-md">Create a new trip to get started.</p>
        <Link href="/plan" className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-accent text-white font-medium shadow-lg hover:shadow-xl transition-shadow">
          <Sparkles size={20} />
          Plan a Trip
        </Link>
      </div>
    );
  }

  const packedCount = trip.packing.filter((p) => p.packed).length;
  const totalExpenses = trip.expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Trip Header */}
      <div className="glass-card rounded-[28px] p-6 sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-accent uppercase tracking-wide mb-2">Active Trip</p>
            <h1 className="text-4xl font-bold">{trip.destination}</h1>
            <p className="text-ink-2 mt-2">{trip.country}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-ink-2">Start</p>
            <p className="text-lg font-bold">{trip.startDate}</p>
            {trip.days && <p className="text-xs text-ink-3 mt-1">{trip.days} days</p>}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link href="/itinerary" className="glass-card rounded-[20px] p-5 hover:shadow-float transition-shadow text-center">
          <div className="text-3xl mb-3">📅</div>
          <p className="text-xs font-semibold text-ink-2 mb-2">Itinerary</p>
          <p className="text-2xl font-bold text-accent">{trip.items.length}</p>
          <p className="text-xs text-ink-3 mt-1">activities</p>
        </Link>

        <Link href="/packing" className="glass-card rounded-[20px] p-5 hover:shadow-float transition-shadow text-center">
          <div className="text-3xl mb-3">🎒</div>
          <p className="text-xs font-semibold text-ink-2 mb-2">Packing</p>
          <p className="text-2xl font-bold text-accent">{packedCount}/{trip.packing.length}</p>
          <p className="text-xs text-ink-3 mt-1">packed</p>
        </Link>

        <Link href="/expenses" className="glass-card rounded-[20px] p-5 hover:shadow-float transition-shadow text-center">
          <div className="text-3xl mb-3">💰</div>
          <p className="text-xs font-semibold text-ink-2 mb-2">Expenses</p>
          <p className="text-2xl font-bold text-accent">₹{totalExpenses}</p>
          <p className="text-xs text-ink-3 mt-1">{trip.expenses.length} items</p>
        </Link>

        <div className="glass-card rounded-[20px] p-5 hover:shadow-float transition-shadow text-center">
          <div className="text-3xl mb-3">👥</div>
          <p className="text-xs font-semibold text-ink-2 mb-2">Travelers</p>
          <p className="text-2xl font-bold text-accent">{trip.travelers}</p>
          <p className="text-xs text-ink-3 mt-1">people</p>
        </div>
      </div>

      {/* Itinerary Preview */}
      {trip.items.length > 0 && (
        <div className="glass-card rounded-[20px] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <CalendarDays size={20} className="text-accent" />
              Upcoming Activities
            </h2>
            <Link href="/itinerary" className="text-sm font-medium text-accent hover:underline">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {trip.items.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg bg-surface/50 hover:bg-surface transition-colors">
                <div className="text-sm font-medium text-accent mt-1">{item.time}</div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{item.title}</p>
                  <p className="text-xs text-ink-3 mt-1">{item.location}</p>
                </div>
                {item.status === "completed" && <Check size={18} className="text-green-500 flex-shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Packing Progress */}
      {trip.packing.length > 0 && (
        <div className="glass-card rounded-[20px] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Luggage size={20} className="text-accent" />
              Packing Progress
            </h2>
            <Link href="/packing" className="text-sm font-medium text-accent hover:underline">
              Manage →
            </Link>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">
                {packedCount} of {trip.packing.length} items packed
              </span>
              <span className="text-sm font-bold text-accent">{Math.round((packedCount / trip.packing.length) * 100)}%</span>
            </div>
            <div className="w-full bg-line rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-accent to-accent-2 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(packedCount / trip.packing.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Budget Overview */}
      {trip.expenses.length > 0 && (
        <div className="glass-card rounded-[20px] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Wallet size={20} className="text-accent" />
              Budget Overview
            </h2>
            <Link href="/expenses" className="text-sm font-medium text-accent hover:underline">
              Manage →
            </Link>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-ink-2">Total Spent</span>
              <span className="font-bold text-lg">₹{totalExpenses}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-ink-2">Daily Budget</span>
              <span className="font-bold">₹{trip.dailyBudget}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-line">
              <span className="text-sm text-ink-2">Per Person Spent</span>
              <span className="font-bold">₹{Math.round(totalExpenses / trip.travelers)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="glass-card rounded-[20px] p-6">
        <p className="text-sm font-bold mb-4">Quick Actions</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/itinerary" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-line bg-surface text-ink-2 font-medium text-sm hover:text-ink transition-colors">
            <CalendarDays size={16} />
            Add Activity
          </Link>
          <Link href="/packing" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-line bg-surface text-ink-2 font-medium text-sm hover:text-ink transition-colors">
            <Luggage size={16} />
            Add to Pack
          </Link>
          <Link href="/expenses" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-line bg-surface text-ink-2 font-medium text-sm hover:text-ink transition-colors">
            <Wallet size={16} />
            Log Expense
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
