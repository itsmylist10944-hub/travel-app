"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "@/components/icons";

// Shows when the device is offline; everything else still works from local data.
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div className="mb-6 flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink-2">
      <WifiOff size={16} className="text-warn" />
      You’re offline. Itinerary, packing, documents and SOS are still available.
    </div>
  );
}
