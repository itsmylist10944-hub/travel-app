"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Mic, Plus, ShieldCheck, Wallet, WifiOff } from "@/components/icons";
import { useState } from "react";
import { LogoMark, PhotoBubble, Wordmark } from "@/components/brand";
import { useTravelStore } from "@/store/useTravelStore";

export function Splash() {
  return (
    <motion.div className="sky fixed inset-0 z-[100] flex items-center justify-center" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <Wordmark size="lg" />
      </motion.div>
    </motion.div>
  );
}

const CITIES = ["Hyderabad", "Bengaluru", "Mumbai", "Delhi", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Kochi", "Somewhere else in India"];

const FEATURES = [
  { icon: Mic, label: "Plan by voice" },
  { icon: WifiOff, label: "Works offline" },
  { icon: Wallet, label: "Split budgets" },
  { icon: ShieldCheck, label: "SOS ready" },
];

/** First-run welcome: floating destination photos over a soft sky, with a white sheet below. */
export function Onboarding() {
  const complete = useTravelStore((s) => s.completeOnboarding);
  const [step, setStep] = useState<"welcome" | "profile">("welcome");
  const [name, setName] = useState("");
  const [city, setCity] = useState(CITIES[0]);

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-bg">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col">
        {/* Sky with floating photo bubbles */}
        <div className="sky relative h-[440px] shrink-0 overflow-hidden sm:mt-6 sm:rounded-t-[40px]">
          <div className="absolute inset-x-0 top-10 flex justify-center">
            <span className="flex items-center gap-2">
              <LogoMark size={30} />
              <span className="text-[24px] font-semibold tracking-tight">Apnasafar</span>
            </span>
          </div>
          <PhotoBubble name="Kyoto" className="-left-6 top-[150px] h-[110px] w-[84px]" delay={0.05} position="center 40%" />
          <PhotoBubble name="Goa" className="left-[56px] top-[120px] h-[132px] w-[104px]" delay={0.12} />
          <PhotoBubble name="Bali" className="left-[132px] top-[196px] h-[124px] w-[100px]" delay={0.2} float={8} />
          <PhotoBubble name="London" className="left-[222px] top-[132px] h-[150px] w-[112px]" delay={0.28} position="center 20%" />
          <PhotoBubble name="Coorg" className="-right-8 top-[110px] h-[120px] w-[96px]" delay={0.36} />
          <PhotoBubble name="Jaipur" className="right-[18px] top-[236px] h-[104px] w-[86px]" delay={0.44} float={5} />
          <motion.span
            className="absolute left-[200px] top-[318px] flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink shadow-float"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            aria-hidden
          >
            <Plus size={16} strokeWidth={2.4} />
          </motion.span>
        </div>

        {/* White sheet */}
        <div className="relative -mt-10 flex flex-1 flex-col rounded-t-[36px] bg-surface/95 px-6 pb-8 pt-8 shadow-float backdrop-blur-xl sm:mb-6 sm:flex-none sm:rounded-b-[40px]">
          <AnimatePresence mode="wait" initial={false}>
            {step === "welcome" ? (
              <motion.div key="welcome" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="flex flex-1 flex-col">
                <h1 className="display text-center text-[26px]">
                  Plan trips, packing and
                  <br />
                  budgets, just by talking.
                </h1>
                <p className="mx-auto mt-3 max-w-[290px] text-center text-[14px] leading-relaxed text-ink-2">
                  Tell your AI companion where you’re headed. It builds the days, packs for the weather and keeps you safe offline.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-2.5">
                  {FEATURES.map(({ icon: Icon, label }) => (
                    <span key={label} className="flex items-center justify-center gap-2 rounded-full bg-surface py-3 text-[13px] font-semibold shadow-card ring-1 ring-line/60">
                      <Icon size={16} className="text-accent" /> {label}
                    </span>
                  ))}
                </div>
                <button onClick={() => setStep("profile")} className="mt-6 w-full rounded-full bg-ink py-4 text-[15px] font-semibold text-bg active:scale-[0.99]">
                  Get started
                </button>
                <p className="mt-4 text-center text-[13px] text-ink-3">
                  No sign-up needed. <span className="font-semibold text-ink">Your data stays on this device.</span>
                </p>
              </motion.div>
            ) : (
              <motion.form
                key="profile"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="flex flex-1 flex-col"
                onSubmit={(e) => {
                  e.preventDefault();
                  complete({ name: name.trim(), homeCity: city, homeTimezone: "Asia/Kolkata" });
                }}
              >
                <button type="button" onClick={() => setStep("welcome")} aria-label="Back" className="-ml-2 mb-2 flex h-10 w-10 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2">
                  <ArrowLeft size={20} />
                </button>
                <h1 className="display text-[26px]">Let’s get to know you</h1>
                <p className="mt-2 text-[14px] text-ink-2">So your plans, clocks and budgets start from home.</p>
                <label className="mt-6 block">
                  <span className="text-[13px] font-semibold text-ink-2">What should we call you?</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your first name"
                    autoComplete="given-name"
                    className="mt-1.5 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-[16px] placeholder:text-ink-3 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
                  />
                </label>
                <label className="mt-4 block">
                  <span className="text-[13px] font-semibold text-ink-2">Where do you usually travel from?</span>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-[16px] focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
                  >
                    {CITIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <button type="submit" className="mt-6 w-full rounded-full bg-ink py-4 text-[15px] font-semibold text-bg active:scale-[0.99]">
                  Start exploring
                </button>
                <p className="mt-4 text-center text-[12px] text-ink-3">Prices are shown in ₹. Photos from Wikimedia Commons.</p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
