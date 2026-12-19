"use client";

import { Dashboard } from "@/components/Dashboard";
import { useTravelStore } from "@/store/useTravelStore";

export default function HomePage() {
  const hasTrips = useTravelStore((s) => s.trips.length > 0);

  // Always show dashboard on home page
  return (
    <div className="w-full">
      <Dashboard />
    </div>
  );
}
