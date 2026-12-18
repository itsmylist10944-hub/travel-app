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
  ChevronDown,
  Map,
  Settings,
  Plus,
} from "lucide-react";
import { useState } from "react";
import { useTravelStore, useActiveTrip } from "@/store/useTravelStore";
import { ChatDrawer } from "@/components/ChatDrawer";
import { OfflineBanner } from "@/components/OfflineBanner";
import { LogoMark, Orb, TripCover, Wordmark } from "@/components/brand";

const NAV = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/planner", label: "AI Planner", icon: Sparkles },
  { href: "/itinerary", label: "Itinerary", icon: CalendarDays },
  { href: "/packing", label: "Packing", icon: Luggage },
  { href: "/expenses", label: "Expenses", icon: Wallet },
  { href: "/utilities", label: "Guide & SOS", icon: LifeBuoy },
];

/** Routes that render full-screen without app chrome. */
const FOCUS_ROUTES = ["/plan"];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const setChatOpen = useTravelStore((s) => s.setChatOpen);
  const theme = useTravelStore((s) => s.theme);
  const setTheme = useTravelStore((s) => s.setTheme);
  const hasTrips = useTravelStore((s) => s.trips.length > 0);
  const trip = useActiveTrip();

  // New users (no trips) get a distraction-free, chat-first experience.
  const focus = FOCUS_ROUTES.includes(pathname) || (!hasTrips && (pathname === "/" || pathname === "/settings"));
  if (focus) return <>{children}</>;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-surface/60 backdrop-blur-xl transition-[width] duration-300 md:flex ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div className={`flex h-16 items-center px-4 ${collapsed ? "justify-center" : "justify-between"}`}>
          {collapsed ? <LogoMark /> : <Wordmark />}
          {!collapsed && (
            <button onClick={() => setCollapsed(true)} aria-label="Collapse sidebar" className="rounded-lg p-1.5 text-ink-3 hover:bg-surface-2 hover:text-ink">
              <PanelLeftClose size={17} />
            </button>
          )}
        </div>

        {trip && !collapsed && (
          <Link href="/trips" className="mx-3 mb-3 block overflow-hidden rounded-2xl border border-line transition hover:border-accent">
            <TripCover name={trip.destination} className="h-16">
              <div className="flex h-full items-end justify-between p-3 text-white">
                <span className="truncate text-sm font-bold">{trip.destination}</span>
                <ChevronDown size={14} className="opacity-80" />
              </div>
            </TripCover>
          </Link>
        )}

        <nav className="flex-1 space-y-0.5 px-3">
          {NAV.map(({ href, label, icon: Icon }) => (
            <SideLink key={href} href={href} label={label} icon={Icon} active={isActive(href)} collapsed={collapsed} />
          ))}
        </nav>

        <div className="space-y-0.5 border-t border-line p-3">
          <SideLink href="/plan" label="New trip" icon={Plus} active={false} collapsed={collapsed} />
          <SideLink href="/trips" label="All trips" icon={Map} active={isActive("/trips")} collapsed={collapsed} />
          <SideLink href="/settings" label="Settings" icon={Settings} active={isActive("/settings")} collapsed={collapsed} />
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title="Toggle theme"
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-2 transition hover:bg-surface-2 hover:text-ink ${collapsed ? "justify-center" : ""}`}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            {!collapsed && (theme === "dark" ? "Light mode" : "Dark mode")}
          </button>
          {collapsed && (
            <button onClick={() => setCollapsed(false)} aria-label="Expand sidebar" className="flex w-full justify-center rounded-xl py-2.5 text-ink-3 hover:bg-surface-2 hover:text-ink">
              <PanelLeftOpen size={17} />
            </button>
          )}
        </div>
      </aside>

      {/* Main column */}
      <div className={`transition-[padding] duration-300 ${collapsed ? "md:pl-[76px]" : "md:pl-64"}`}>
        <header className="sticky top-0 z-20 bg-bg/75 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/trips" className="flex min-w-0 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 md:hidden">
              {trip && <TripCover name={trip.destination} className="h-7 w-7 rounded-full" />}
              <span className="truncate text-sm font-semibold">{trip?.destination ?? "Trips"}</span>
              <ChevronDown size={14} className="text-ink-3" />
            </Link>
            <span className="hidden md:block" />
            <div className="flex items-center gap-1.5">
              <Link href="/settings" aria-label="Settings" className="rounded-full p-2 text-ink-2 hover:bg-surface-2 md:hidden">
                <Settings size={18} />
              </Link>
              <button
                onClick={() => setChatOpen(true)}
                className="hidden items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-4 text-sm font-semibold text-ink-2 shadow-card transition hover:text-ink md:inline-flex"
              >
                <Orb size={24} /> Ask your companion
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-36 pt-2 sm:px-6 md:pb-16 md:pt-4">
          <OfflineBanner />
          {children}
        </main>
      </div>

      {/* Mobile floating tab bar with the AI orb in the centre */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 px-4 pb-3 md:hidden">
        <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center rounded-full border border-line bg-surface/85 px-2 shadow-float backdrop-blur-xl">
          <TabLink href="/" label="Home" icon={Home} active={isActive("/")} />
          <TabLink href="/itinerary" label="Plan" icon={CalendarDays} active={isActive("/itinerary")} />
          <div className="flex justify-center">
            <button onClick={() => setChatOpen(true)} aria-label="Open AI travel companion" className="-mt-1 rounded-full active:scale-95">
              <Orb size={50} />
            </button>
          </div>
          <TabLink href="/packing" label="Pack" icon={Luggage} active={isActive("/packing")} />
          <TabLink href="/expenses" label="Money" icon={Wallet} active={isActive("/expenses")} />
        </div>
      </nav>

      <ChatDrawer />
    </div>
  );
}

function SideLink({
  href,
  label,
  icon: Icon,
  active,
  collapsed,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  active: boolean;
  collapsed: boolean;
}) {
  return (
    <Link
      href={href}
      title={label}
      className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${collapsed ? "justify-center" : ""} ${
        active ? "font-semibold text-ink" : "font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
      }`}
    >
      {active && (
        <motion.span layoutId="side-active" className="absolute inset-0 rounded-xl bg-surface-2" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
      )}
      <Icon size={18} className="relative shrink-0" />
      {!collapsed && <span className="relative">{label}</span>}
    </Link>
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
    <Link href={href} className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold transition ${active ? "text-ink" : "text-ink-3"}`}>
      <Icon size={20} />
      {label}
    </Link>
  );
}
