"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  Sparkles,
  CalendarDays,
  Luggage,
  Wallet,
  LifeBuoy,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
  Mic,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
import { useTravelStore, useActiveTrip } from "@/store/useTravelStore";
import { ChatDrawer } from "@/components/ChatDrawer";
import { OfflineBanner } from "@/components/OfflineBanner";

const NAV = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/planner", label: "AI Planner", icon: Sparkles },
  { href: "/itinerary", label: "Itinerary", icon: CalendarDays },
  { href: "/packing", label: "Packing", icon: Luggage },
  { href: "/expenses", label: "Expenses", icon: Wallet },
  { href: "/utilities", label: "Utilities", icon: LifeBuoy },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const setChatOpen = useTravelStore((s) => s.setChatOpen);
  const theme = useTravelStore((s) => s.theme);
  const setTheme = useTravelStore((s) => s.setTheme);
  const trips = useTravelStore((s) => s.trips);
  const activeTripId = useTravelStore((s) => s.activeTripId);
  const setActive = useTravelStore((s) => s.setActive);
  const trip = useActiveTrip();

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-surface transition-[width] duration-300 md:flex ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          {!collapsed && <span className="text-[15px] font-semibold tracking-tight">Apnasafar</span>}
          <button
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg p-1.5 text-ink-2 hover:bg-surface-2"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  active ? "text-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="side-active"
                    className="absolute inset-0 rounded-xl bg-surface-2"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon size={18} className="relative shrink-0" />
                {!collapsed && <span className="relative font-medium">{label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-line p-4">
          {!collapsed && (
            <div className="relative">
              <select
                aria-label="Switch trip"
                value={activeTripId}
                onChange={(e) => setActive(e.target.value)}
                className="w-full appearance-none rounded-xl border border-line bg-surface-2 py-2 pl-3 pr-8 text-sm text-ink focus:outline-none"
              >
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.destination}, {t.country}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-3 text-ink-3" />
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line py-2 text-sm text-ink-2 hover:bg-surface-2"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              {!collapsed && (theme === "dark" ? "Light" : "Dark")}
            </button>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className={`transition-[padding] duration-300 ${collapsed ? "md:pl-[76px]" : "md:pl-64"}`}>
        <header className="sticky top-0 z-20 border-b border-line/70 bg-bg/80 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <span className="md:hidden text-[15px] font-semibold tracking-tight">Apnasafar</span>
              <span className="hidden truncate text-sm text-ink-2 md:inline">
                {trip.destination}, {trip.country}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                className="rounded-full p-2 text-ink-2 hover:bg-surface-2 md:hidden"
              >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                onClick={() => setChatOpen(true)}
                className="hidden items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-ink-2 transition hover:text-ink md:inline-flex"
              >
                <Sparkles size={15} className="text-accent" />
                Ask AI
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 md:pb-16 md:pt-8">
          {children}
          <OfflineBanner />
        </main>
      </div>

      {/* Mobile bottom tab bar with center AI action */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/90 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
          <TabLink href="/" label="Home" icon={Home} active={isActive("/")} />
          <TabLink href="/itinerary" label="Itinerary" icon={CalendarDays} active={isActive("/itinerary")} />
          <div className="flex justify-center">
            <button
              onClick={() => setChatOpen(true)}
              aria-label="Open AI travel companion"
              className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-ink shadow-[0_10px_30px_-8px_var(--accent)] transition active:scale-95"
            >
              <Mic size={22} />
            </button>
          </div>
          <TabLink href="/packing" label="Packing" icon={Luggage} active={isActive("/packing")} />
          <TabLink href="/expenses" label="Money" icon={Wallet} active={isActive("/expenses")} />
        </div>
      </nav>

      <ChatDrawer />
    </div>
  );
}

function TabLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  active: boolean;
}) {
  return (
    <Link href={href} className={`flex flex-col items-center gap-1 text-[10px] font-medium ${active ? "text-accent" : "text-ink-3"}`}>
      <Icon size={20} />
      {label}
    </Link>
  );
}
