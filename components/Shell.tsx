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
} from "@/components/icons";
import { useState } from "react";
import { useTravelStore, useActiveTrip } from "@/store/useTravelStore";
import { ChatDrawer } from "@/components/ChatDrawer";
import { OfflineBanner } from "@/components/OfflineBanner";
import { LogoMark, Orb, PhotoCover, Wordmark } from "@/components/brand";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/planner", label: "AI Planner", icon: Sparkles },
  { href: "/itinerary", label: "Itinerary", icon: CalendarDays },
  { href: "/packing", label: "Packing", icon: Luggage },
  { href: "/expenses", label: "Money", icon: Wallet },
  { href: "/utilities", label: "Guide & SOS", icon: LifeBuoy },
];

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/itinerary", label: "Plan", icon: CalendarDays },
  { href: "/packing", label: "Pack", icon: Luggage },
  { href: "/expenses", label: "Money", icon: Wallet },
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
  const isHome = pathname === "/";

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside
        className={`glass-card fixed inset-y-3 left-3 z-30 hidden flex-col rounded-[28px] transition-[width] duration-300 md:flex ${
          collapsed ? "w-[76px]" : "w-[248px]"
        }`}
      >
        <div className={`flex h-[72px] items-center px-5 ${collapsed ? "justify-center px-0" : "justify-between"}`}>
          {collapsed ? <LogoMark /> : <Wordmark />}
          {!collapsed && (
            <button onClick={() => setCollapsed(true)} aria-label="Collapse sidebar" className="rounded-lg p-1.5 text-ink-3 hover:bg-surface-2 hover:text-ink">
              <PanelLeftClose size={17} />
            </button>
          )}
        </div>

        {trip && !collapsed && (
          <Link href="/trips" className="mx-3 mb-4 flex items-center gap-3 rounded-[20px] bg-surface p-2 pr-3 shadow-card transition hover:shadow-float">
            <PhotoCover name={trip.destination} className="h-11 w-11 shrink-0 rounded-[14px]" shade="none" sizes="48px" />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[14px] font-semibold">{trip.destination}</p>
              <p className="truncate text-[12px] text-ink-3">{trip.country}</p>
            </div>
            <ChevronDown size={15} className="text-ink-3" />
          </Link>
        )}

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => (
            <SideLink key={href} href={href} label={label} icon={Icon} active={isActive(href)} collapsed={collapsed} />
          ))}
        </nav>

        <div className="space-y-1 border-t border-line/70 p-3">
          <SideLink href="/plan" label="New trip" icon={Plus} active={false} collapsed={collapsed} />
          <SideLink href="/trips" label="All trips" icon={Map} active={isActive("/trips")} collapsed={collapsed} />
          <SideLink href="/settings" label="Settings" icon={Settings} active={isActive("/settings")} collapsed={collapsed} />
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title="Toggle theme"
            className={`flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium text-ink-2 transition hover:bg-surface-2 hover:text-ink ${collapsed ? "justify-center px-0" : ""}`}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            {!collapsed && (theme === "dark" ? "Light mode" : "Dark mode")}
          </button>
          {collapsed && (
            <button onClick={() => setCollapsed(false)} aria-label="Expand sidebar" className="flex w-full justify-center rounded-full py-2.5 text-ink-3 hover:bg-surface-2 hover:text-ink">
              <PanelLeftOpen size={17} />
            </button>
          )}
        </div>
      </aside>

      {/* Main column */}
      <div className={`transition-[padding] duration-300 ${collapsed ? "md:pl-[100px]" : "md:pl-[272px]"}`}>
        <header className={`sticky top-0 z-20 backdrop-blur-xl ${isHome ? "hidden md:block" : ""}`}>
          <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between gap-3 px-5 sm:px-8">
            <Link href="/trips" className="flex min-w-0 items-center gap-2.5 rounded-full bg-surface py-1.5 pl-1.5 pr-4 shadow-card md:hidden">
              {trip && <PhotoCover name={trip.destination} className="h-8 w-8 rounded-full" shade="none" sizes="40px" />}
              <span className="truncate text-sm font-semibold">{trip?.destination ?? "Trips"}</span>
              <ChevronDown size={14} className="text-ink-3" />
            </Link>
            <span className="hidden md:block" />
            <div className="flex items-center gap-2">
              <Link href="/settings" aria-label="Settings" className="flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card md:hidden">
                <Settings size={18} />
              </Link>
              <button
                onClick={() => setChatOpen(true)}
                className="hidden items-center gap-2.5 rounded-full bg-surface py-1.5 pl-1.5 pr-5 text-sm font-semibold shadow-card transition hover:shadow-float md:inline-flex"
              >
                <Orb size={32} /> Ask AI
              </button>
            </div>
          </div>
        </header>

        <main className={`mx-auto max-w-5xl px-5 pb-36 sm:px-8 md:pb-16 md:pt-2 ${isHome ? "pt-5" : "pt-1"}`}>
          <OfflineBanner />
          {children}
        </main>
      </div>

      {/* Mobile nav (reference: white glass pill, active tab as a grey pill with label, blue AI button beside it) */}
      <nav className="safe-bottom fixed inset-x-0 bottom-4 z-30 px-4 pb-4 md:hidden" aria-label="Main">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="glass-card flex h-[62px] flex-1 items-center justify-between rounded-full px-2 shadow-float">
            {TABS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-[46px] items-center justify-center gap-1.5 rounded-full transition-[padding] ${active ? "px-4 text-ink" : "w-[46px] text-ink-2"}`}
                >
                  {active && <motion.span layoutId="tab-active" className="absolute inset-0 rounded-full bg-surface-2" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <motion.span className="relative flex" whileTap={{ scale: 0.8 }} animate={active ? { y: [0, -3, 0] } : { y: 0 }} transition={{ duration: 0.35 }}>
                    <Icon size={19} />
                  </motion.span>
                  {active && (
                    <motion.span
                      className="relative text-[13px] font-semibold"
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08, duration: 0.25 }}
                    >
                      {label}
                    </motion.span>
                  )}
                </Link>
              );
            })}
          </div>
          <motion.button
            onClick={() => setChatOpen(true)}
            aria-label="Open AI travel companion"
            className="rounded-full"
            whileTap={{ scale: 0.88, rotate: -8 }}
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.15 }}
          >
            <Orb size={62} />
          </motion.button>
        </div>
      </nav>

      {!isHome && <ChatDrawer />}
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
      className={`relative flex items-center gap-3 rounded-full px-4 py-2.5 text-sm transition ${collapsed ? "justify-center px-0" : ""} ${
        active ? "font-semibold text-ink" : "font-medium text-ink-2 hover:bg-surface-2/70 hover:text-ink"
      }`}
    >
      {active && <motion.span layoutId="side-active" className="absolute inset-0 rounded-full bg-surface shadow-card" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
      <Icon size={18} className="relative shrink-0" />
      {!collapsed && <span className="relative">{label}</span>}
    </Link>
  );
}
