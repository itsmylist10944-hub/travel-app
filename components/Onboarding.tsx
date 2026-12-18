"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, Luggage, ShieldCheck, Siren, Wallet, WifiOff, FileText } from "lucide-react";
import { useState } from "react";
import { LogoMark, Orb, Wordmark } from "@/components/brand";
import { useTravelStore } from "@/store/useTravelStore";

export function Splash() {
  return (
    <motion.div
      className="glow fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-bg"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        <LogoMark size={56} />
      </motion.div>
      <motion.p className="text-lg font-bold tracking-tight" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        Apnasafar
      </motion.p>
    </motion.div>
  );
}

const SLIDES = [
  {
    title: "Plan your trip by talking",
    body: "Say where you’re going, for how long and with whom. Your companion drafts every day in seconds.",
    art: <ArtTalk />,
  },
  {
    title: "Everything in one place",
    body: "Itinerary, packing, budget, bill-splitting and documents stay in sync as your plans change.",
    art: <ArtAllInOne />,
  },
  {
    title: "Ready when the signal isn’t",
    body: "Your trip, guide, emergency numbers and documents are saved on your phone and work offline.",
    art: <ArtOffline />,
  },
];

const CITIES = ["Hyderabad", "Bengaluru", "Mumbai", "Delhi", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Kochi", "Somewhere else in India"];

/** First-run intro: three short slides, then a one-step profile. */
export function Onboarding() {
  const complete = useTravelStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [name, setName] = useState("");
  const [city, setCity] = useState(CITIES[0]);
  const isSetup = step === SLIDES.length;

  function go(n: number) {
    setDir(n > step ? 1 : -1);
    setStep(Math.max(0, Math.min(SLIDES.length, n)));
  }

  return (
    <div className="glow fixed inset-0 z-[90] flex flex-col bg-bg">
      <header className="mx-auto flex h-16 w-full max-w-lg items-center justify-between px-5">
        <Wordmark />
        {!isSetup && (
          <button onClick={() => go(SLIDES.length)} className="rounded-full px-3 py-1.5 text-sm font-semibold text-ink-2 hover:text-ink">
            Skip
          </button>
        )}
      </header>

      <div className="relative mx-auto flex w-full max-w-lg flex-1 flex-col overflow-hidden px-6">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          {!isSetup ? (
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) go(step + 1);
                else if (info.offset.x > 60) go(step - 1);
              }}
              className="flex flex-1 cursor-grab flex-col justify-center active:cursor-grabbing"
            >
              <div className="flex h-[300px] items-center justify-center">{SLIDES[step].art}</div>
              <h1 className="mt-8 text-[30px] font-bold leading-tight tracking-tight">{SLIDES[step].title}</h1>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{SLIDES[step].body}</p>
            </motion.div>
          ) : (
            <motion.form
              key="setup"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-1 flex-col justify-center"
              onSubmit={(e) => {
                e.preventDefault();
                complete({ name: name.trim(), homeCity: city, homeTimezone: "Asia/Kolkata" });
              }}
            >
              <Orb size={72} />
              <h1 className="mt-8 text-[30px] font-bold leading-tight tracking-tight">Let’s get to know you</h1>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-2">So your plans, clocks and budgets start from home.</p>
              <label className="mt-8 block">
                <span className="text-xs font-semibold text-ink-2">What should we call you?</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your first name"
                  autoComplete="given-name"
                  className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-[16px] placeholder:text-ink-3 focus:border-accent focus:outline-none"
                />
              </label>
              <label className="mt-4 block">
                <span className="text-xs font-semibold text-ink-2">Where do you usually travel from?</span>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-[16px] focus:border-accent focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <p className="mt-3 text-xs text-ink-3">Prices are shown in ₹. You can change this later in Settings.</p>
              <button type="submit" className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-[15px] font-semibold text-bg active:scale-[0.99]">
                Start planning <ArrowRight size={17} />
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {!isSetup && (
        <footer className="safe-bottom mx-auto flex w-full max-w-lg items-center justify-between px-6 pb-8 pt-4">
          <div className="flex gap-1.5" role="tablist" aria-label="Intro progress">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === step}
                aria-label={`Slide ${i + 1}`}
                onClick={() => go(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? "w-6 bg-ink" : "w-1.5 bg-line"}`}
              />
            ))}
          </div>
          <button onClick={() => go(step + 1)} className="flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-bg active:scale-[0.98]">
            {step === SLIDES.length - 1 ? "Get started" : "Next"} <ArrowRight size={17} />
          </button>
        </footer>
      )}
    </div>
  );
}

/* ----------------------------- illustrations ----------------------------- */
// Abstract UI vignettes (skeleton shapes, no fake data).

function ArtTalk() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <Orb size={150} />
      <motion.div
        className="absolute right-2 top-10 max-w-[180px] rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-left text-[13px] font-medium text-bg shadow-float"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        “Plan 4 days in the hills for two”
      </motion.div>
      <motion.div
        className="absolute bottom-8 left-2 w-[190px] rounded-[20px] rounded-bl-md border border-line bg-surface p-3.5 shadow-float"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
      >
        <Bar w="80%" />
        <Bar w="60%" />
        <div className="mt-3 h-7 rounded-full bg-accent" />
      </motion.div>
    </div>
  );
}

function ArtAllInOne() {
  const cards = [
    { icon: CalendarDays, rot: -8, x: -60, y: -30 },
    { icon: Luggage, rot: 6, x: 60, y: -50 },
    { icon: Wallet, rot: -4, x: -40, y: 70 },
    { icon: FileText, rot: 9, x: 70, y: 60 },
  ];
  return (
    <div className="relative h-full w-full">
      {cards.map(({ icon: Icon, rot, x, y }, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 w-[150px] rounded-3xl border border-line bg-surface p-4 shadow-float"
          initial={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%", rotate: 0 }}
          animate={{ opacity: 1, scale: 1, x: `calc(-50% + ${x}px)`, y: `calc(-50% + ${y}px)`, rotate: rot }}
          transition={{ delay: 0.1 + i * 0.1, type: "spring", stiffness: 200, damping: 20 }}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Icon size={17} />
          </span>
          <Bar w="85%" />
          <Bar w="55%" />
        </motion.div>
      ))}
    </div>
  );
}

function ArtOffline() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <motion.div
        className="relative h-[270px] w-[150px] rounded-[34px] border-[6px] border-ink bg-surface p-3 shadow-float"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line" />
        <div className="space-y-2">
          <div className="h-16 rounded-2xl bg-gradient-to-br from-accent to-accent-2" />
          <Bar w="90%" />
          <Bar w="70%" />
          <Bar w="80%" />
        </div>
        <div className="absolute inset-x-3 bottom-4 flex items-center justify-center gap-1.5 rounded-full bg-danger py-2 text-[11px] font-bold text-white">
          <Siren size={12} /> SOS
        </div>
      </motion.div>
      <motion.span
        className="absolute left-6 top-12 flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-ink-2 shadow-float"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
      >
        <WifiOff size={20} />
      </motion.span>
      <motion.span
        className="absolute bottom-14 right-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-success shadow-float"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.45 }}
      >
        <ShieldCheck size={20} />
      </motion.span>
    </div>
  );
}

function Bar({ w }: { w: string }) {
  return <div className="mt-2.5 h-2 rounded-full bg-surface-2" style={{ width: w }} />;
}
