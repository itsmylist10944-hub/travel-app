"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowRight, Sparkles } from "@/components/icons";
import { photoFor } from "@/lib/photos";

/** Brand mark: a clean pin glyph with a blue sun. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <radialGradient id="lm-sun" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#b9d4ff" />
          <stop offset="0.5" stopColor="#4f86f7" />
          <stop offset="1" stopColor="#1c48c9" />
        </radialGradient>
      </defs>
      <path d="M15 4.5c-5.2 0-9.4 4.1-9.4 9.2 0 6.9 9.4 13.8 9.4 13.8s9.4-6.9 9.4-13.8c0-5.1-4.2-9.2-9.4-9.2Zm0 12.7a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" fill="var(--ink)" />
      <circle cx="25" cy="7" r="4.2" fill="url(#lm-sun)" />
    </svg>
  );
}

export function Wordmark({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="flex items-center gap-1.5">
      <LogoMark size={size === "lg" ? 30 : 26} />
      <span className={`font-semibold tracking-tight ${size === "lg" ? "text-[22px]" : "text-[18px]"}`}>Apnasafar</span>
    </span>
  );
}

/** The AI: a glossy blue sphere with a sparkle. Pulses while listening or thinking. */
export function Orb({ size = 56, active = false }: { size?: number; active?: boolean }) {
  return (
    <motion.span
      className="ai-gradient relative flex shrink-0 items-center justify-center rounded-full text-white"
      style={{ width: size, height: size }}
      animate={active ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={active ? { duration: 1, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
      aria-hidden
    >
      <Sparkles size={Math.max(10, Math.round(size * 0.4))} strokeWidth={2} />
    </motion.span>
  );
}

/** Round arrow inside pill buttons. */
export function ArrowCircle({ size = 36, tone = "lime" }: { size?: number; tone?: "lime" | "white" | "ink" }) {
  const cls = tone === "lime" ? "bg-white/15 text-white" : tone === "white" ? "bg-white text-[#0b0d12]" : "bg-ink text-bg";
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full ${cls}`} style={{ width: size, height: size }} aria-hidden>
      <ArrowRight size={Math.round(size * 0.46)} strokeWidth={2.2} />
    </span>
  );
}

/** Initial-letter avatar on a soft blue gradient. */
export function Avatar({ name, size = 40 }: { name?: string; size?: number }) {
  const initial = (name?.trim()[0] ?? "A").toUpperCase();
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-semibold text-[#1c48c9] ring-2 ring-white"
      style={{ width: size, height: size, fontSize: size * 0.4, background: "linear-gradient(140deg, #dbe8ff, #b7d0fb)" }}
      aria-hidden
    >
      {initial}
    </span>
  );
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

/**
 * Destination imagery: a real photo when we have one, otherwise a soft generative wash.
 * `shade` darkens part of the photo so white text stays legible.
 */
export function PhotoCover({
  name,
  className = "",
  children,
  priority = false,
  position = "center",
  shade = "bottom",
  sizes = "(max-width: 768px) 100vw, 60vw",
}: {
  name: string;
  className?: string;
  children?: React.ReactNode;
  priority?: boolean;
  position?: string;
  shade?: "bottom" | "full" | "none" | "top";
  sizes?: string;
}) {
  const photo = photoFor(name);
  const [loaded, setLoaded] = useState(false);
  const hue = 200 + (hash(name.toLowerCase()) % 50);
  const overlay =
    shade === "full"
      ? "bg-black/35"
      : shade === "top"
        ? "bg-gradient-to-b from-black/45 via-transparent to-transparent"
        : shade === "bottom"
          ? "bg-gradient-to-t from-black/65 via-black/10 to-transparent"
          : "";
  return (
    <div className={`relative isolate overflow-hidden ${photo && !loaded ? "skeleton" : "bg-surface-2"} ${className}`}>
      {photo ? (
        // Blur-up: the photo fades in and settles from a slight zoom once loaded.
        <Image
          src={photo.src}
          alt={`${photo.subject}, ${name}`}
          fill
          priority={priority}
          sizes={sizes}
          onLoad={() => setLoaded(true)}
          className={`object-cover transition-[opacity,transform,filter] duration-700 ease-out ${loaded ? "scale-100 opacity-100 blur-0" : "scale-[1.06] opacity-0 blur-md"}`}
          style={{ objectPosition: position }}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(90% 80% at 30% 20%, hsl(${hue} 90% 85%), transparent 60%), linear-gradient(150deg, hsl(${hue} 75% 62%), hsl(${hue + 15} 70% 45%))` }}
          aria-hidden
        />
      )}
      {overlay && <div className={`absolute inset-0 ${overlay}`} aria-hidden />}
      <div className="relative h-full">{children}</div>
    </div>
  );
}

/** Photo credit line (CC licences require attribution). */
export function PhotoCredit({ name, className = "", dark = false }: { name: string; className?: string; dark?: boolean }) {
  const photo = photoFor(name);
  if (!photo) return null;
  return (
    <a
      href={photo.source}
      target="_blank"
      rel="noreferrer"
      className={`text-[10px] font-medium ${dark ? "text-ink-3 hover:text-ink-2" : "text-white/75 hover:text-white"} ${className}`}
    >
      Photo: {photo.author} · {photo.license}
    </a>
  );
}

/** Floating photo bubble with a white rim (welcome screen). */
export function PhotoBubble({
  name,
  className = "",
  position,
  delay = 0,
  float = 6,
}: {
  name: string;
  className?: string;
  position?: string;
  delay?: number;
  float?: number;
}) {
  return (
    <motion.div
      className={`absolute overflow-hidden rounded-[30px] border-[3px] border-white shadow-float ${className}`}
      initial={{ opacity: 0, scale: 0.85, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: [0, -float, 0] }}
      transition={{ opacity: { delay, duration: 0.5 }, scale: { delay, duration: 0.5 }, y: { delay: delay + 0.5, duration: 5, repeat: Infinity, ease: "easeInOut" } }}
    >
      <PhotoCover name={name} className="h-full w-full" shade="none" sizes="200px" position={position} priority />
    </motion.div>
  );
}
