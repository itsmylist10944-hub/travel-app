'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Sparkles, Upload } from '@/components/icons';

/** Interactive map for place selection */
function InteractiveMap({ destinations }: { destinations: any[] }) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-[20px] p-4">
      <div className="mb-3 flex items-center gap-2">
        <MapPin size={18} className="text-accent" />
        <p className="text-sm font-semibold">Select Destination</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {destinations.map((d) => (
          <motion.button
            key={d.key}
            onClick={() => setSelected(d.key)}
            whileTap={{ scale: 0.95 }}
            className={`group rounded-[16px] p-3 text-left transition-all ${
              selected === d.key
                ? 'bg-accent/20 ring-2 ring-accent'
                : 'glass-card hover:ring-1 hover:ring-accent/40'
            }`}
          >
            <p className="text-[13px] font-semibold text-ink">{d.name}</p>
            <p className="mt-1 text-[11px] text-ink-3">{d.region}</p>
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-1">
              <MapPin size={12} className="text-accent" />
              <span className="text-[10px] text-accent font-medium">Select</span>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

/** Tool call executor — shows actions in progress */
function ToolExecutor({ action, status }: { action: string; status: 'pending' | 'done' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 rounded-[16px] bg-accent/5 border border-accent/20 p-3"
    >
      {status === 'pending' ? (
        <div className="relative h-5 w-5 shrink-0">
          <div className="absolute inset-0 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
        </div>
      ) : (
        <div className="h-5 w-5 shrink-0 rounded-full bg-success/20 flex items-center justify-center">
          <span className="text-xs font-bold text-success">✓</span>
        </div>
      )}
      <div className="flex-1">
        <p className="text-[13px] font-medium text-ink">{action}</p>
        {status === 'pending' && <p className="text-[11px] text-ink-3 mt-0.5">Processing...</p>}
      </div>
    </motion.div>
  );
}

/** Fillable blank in chat — user can tap to fill */
function BlankValue({ label, options, onSelect }: { label: string; options: string[]; onSelect: (v: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="inline-flex items-center gap-2"
    >
      <button
        onClick={() => setOpen(!open)}
        className="relative inline-flex items-center gap-1 rounded-lg bg-accent/15 px-3 py-1.5 text-sm font-semibold text-accent border border-accent/30 hover:bg-accent/25 transition-colors"
      >
        {label}
        <span className="text-xs">▼</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-10 left-0 mt-1 glass-card rounded-[12px] p-2 min-w-[180px] z-50 shadow-lg"
          >
            {options.map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  onSelect(opt);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-accent/10 transition-colors"
              >
                {opt}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** Main advanced chat hub */
export function AdvancedChatHub({ destinations }: { destinations: any[] }) {
  const [step, setStep] = useState<'hero' | 'planning' | 'active'>('hero');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [tools, setTools] = useState<{ name: string; status: 'pending' | 'done' }[]>([]);

  const handleSend = async () => {
    if (!input.trim()) return;

    setMessages((prev) => [...prev, { type: 'user', content: input }]);
    setInput('');
    setStep('active');

    // Simulate tool execution
    setTools([
      { name: '🔍 Analyzing your preferences...', status: 'pending' },
      { name: '📍 Finding best destinations...', status: 'pending' },
      { name: '💰 Calculating budget...', status: 'pending' },
    ]);

    setTimeout(() => {
      setTools((prev) => [
        { ...prev[0], status: 'done' },
        { ...prev[1], status: 'done' },
        { ...prev[2], status: 'done' },
      ]);

      setMessages((prev) => [
        ...prev,
        {
          type: 'assistant',
          content: 'I found 3 perfect destinations for you! Select one to start planning:',
        },
      ]);
    }, 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-bg via-bg to-accent-soft/30">
      {/* Aurora-like background */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-1/2 w-96 h-96 -translate-x-1/2 bg-accent blur-3xl rounded-full opacity-20" />
      </div>

      {/* Chat container */}
      <div className="relative flex-1 flex flex-col max-w-3xl mx-auto w-full px-5 py-8">
        {step === 'hero' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col items-center justify-center text-center gap-8"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="relative h-16 w-16"
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent to-accent-2 animate-pulse" />
              <Sparkles size={40} className="relative z-10 text-white" />
            </motion.div>

            <div>
              <h1 className="text-5xl font-bold tracking-tight text-ink mb-3">Plan Your Journey</h1>
              <p className="text-xl text-ink-2">Tell me where, when, and who's going. I'll handle the rest.</p>
            </div>

            <InteractiveMap destinations={destinations} />
          </motion.div>
        )}

        {step !== 'hero' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col gap-6">
            {/* Messages */}
            <div className="space-y-4 flex-1">
              <AnimatePresence>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-3 rounded-[18px] ${
                        msg.type === 'user'
                          ? 'bg-accent text-white'
                          : 'glass-card text-ink'
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Tools execution */}
              {tools.length > 0 && (
                <div className="space-y-2">
                  {tools.map((tool, i) => (
                    <ToolExecutor key={i} action={tool.name} status={tool.status} />
                  ))}
                </div>
              )}
            </div>

            {/* Composer */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Refine your trip..."
                  className="w-full glass-card rounded-full px-5 py-3 text-sm placeholder-ink-3 outline-none focus:ring-2 focus:ring-accent/50"
                />
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleSend}
                className="h-11 w-11 rounded-full bg-accent text-white flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
              >
                <Upload size={18} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
