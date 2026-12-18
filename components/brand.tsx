"use client";

import { motion } from "framer-motion";

/** Brand mark: a location pin whose loop reads as a path. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="lm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#lm)" />
      <path d="M16 7.5c-3.9 0-7 3-7 6.8 0 5.1 7 10.2 7 10.2s7-5.1 7-10.2c0-3.8-3.1-6.8-7-6.8Zm0 9.4a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z" fill="#fff" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark size={26} />
      <span className="text-[15px] font-bold tracking-tight">Apnasafar</span>
    </span>
  );
}

/** Animated gradient orb — the AI's presence. Breathes faster while listening. */
export function Orb({ size = 96, active = false }: { size?: number; active?: boolean }) {
  return (
    <motion.div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      animate={{ scale: active ? [1, 1.12, 1] : [1, 1.04, 1] }}
      transition={{ duration: active ? 1.1 : 3.2, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden
    >
      <div
        className="absolute inset-0 animate-orb rounded-full blur-[10px]"
        style={{ background: "conic-gradient(from 0deg, var(--accent), var(--accent-2), var(--accent-3), var(--accent))", opacity: 0.85 }}
      />
      <div
        className="absolute inset-[6%] animate-orb rounded-full [animation-direction:reverse] [animation-duration:11s]"
        style={{ background: "conic-gradient(from 90deg, var(--accent-2), var(--accent), var(--accent-3), var(--accent-2))" }}
      />
      <div
        className="absolute inset-[18%] rounded-full"
        style={{
          background: "radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.95), rgb(255 255 255 / 0.35) 45%, transparent 70%)",
        }}
      />
    </motion.div>
  );
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

/** Generative destination art: a unique gradient + contour lines per place. No stock photos. */
export function TripCover({
  name,
  className = "",
  children,
}: {
  name: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const h = hash(name.toLowerCase());
  const hue = h % 360;
  const hue2 = (hue + 40 + (h % 50)) % 360;
  const cx = 20 + (h % 60);
  const cy = 20 + ((h >> 4) % 50);
  return (
    <div
      className={`relative isolate overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at ${cx}% ${cy}%, hsl(${hue2} 80% 62%) 0%, transparent 60%),
          linear-gradient(135deg, hsl(${hue} 62% 34%) 0%, hsl(${(hue + 20) % 360} 70% 46%) 55%, hsl(${hue2} 72% 56%) 100%)`,
      }}
    >
      <svg className="absolute inset-0 h-full w-full opacity-[0.18] mix-blend-overlay" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse
            key={i}
            cx={(cx / 100) * 400}
            cy={(cy / 100) * 240}
            rx={30 + i * 34}
            ry={18 + i * 22}
            fill="none"
            stroke="#fff"
            strokeWidth="1"
            transform={`rotate(${(h % 40) - 20} ${(cx / 100) * 400} ${(cy / 100) * 240})`}
          />
        ))}
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" aria-hidden />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
