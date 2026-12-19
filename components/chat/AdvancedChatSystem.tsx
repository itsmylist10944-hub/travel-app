'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Sparkles, Upload, Check, X } from '@/components/icons';

interface Message {
  id: string;
  type: 'user' | 'assistant' | 'thinking' | 'tool';
  content: string;
  tool?: {
    name: string;
    status: 'pending' | 'executing' | 'done';
    fields?: Record<string, any>;
  };
  metadata?: { mode?: string; timestamp?: number };
}

/** Thinking indicator with animated orb */
function ThinkingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3"
    >
      <div className="relative h-5 w-5">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent to-accent-2 animate-pulse" />
        <Sparkles size={14} className="relative z-10 text-white/80" />
      </div>
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.2 }}
            className="h-1.5 w-1.5 rounded-full bg-accent"
          />
        ))}
      </div>
      <span className="text-xs text-ink-3">Thinking...</span>
    </motion.div>
  );
}

/** Tool chip with popover */
function ToolChip({ tool, onExecute }: { tool: any; onExecute: (data: any) => void }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, any>>({});
  const [executing, setExecuting] = useState(false);

  const handleExecute = async () => {
    setExecuting(true);
    await new Promise(r => setTimeout(r, 1200));
    onExecute(values);
    setOpen(false);
    setExecuting(false);
  };

  return (
    <motion.div
      layout
      className="relative inline-block"
    >
      <motion.button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/40 bg-accent/10 text-accent font-medium text-sm hover:bg-accent/20 transition-colors"
        whileHover={{ scale: 1.05 }}
      >
        <span>{tool.icon}</span>
        <span>{tool.name}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          ▼
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -8 }}
            className="absolute top-full left-0 mt-2 glass-card rounded-[16px] p-4 w-80 z-50 shadow-xl"
          >
            <div className="space-y-3">
              {tool.fields?.map((field: any) => (
                <div key={field.key}>
                  <label className="text-xs font-semibold text-ink-2 block mb-1.5">{field.label}</label>
                  {field.type === 'select' ? (
                    <select
                      value={values[field.key] || ''}
                      onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                      className="w-full glass-card px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent/50"
                    >
                      <option value="">Choose...</option>
                      {field.options?.map((opt: string) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type || 'text'}
                      placeholder={field.label}
                      value={values[field.key] || ''}
                      onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                      className="w-full glass-card px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent/50"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={handleExecute}
                disabled={executing}
                className="flex-1 bg-accent text-white py-2 rounded-lg font-medium text-sm hover:shadow-lg transition-shadow disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {executing ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing
                  </>
                ) : (
                  <>
                    <Check size={14} />
                    Apply
                  </>
                )}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="px-3 py-2 rounded-lg border border-line text-ink-2 hover:text-ink transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** Main advanced chat system */
export function AdvancedChatSystem({ compact }: { compact?: boolean } = {}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: "Hey there! 👋 I'm your AI travel companion. Let's plan an amazing adventure together!",
      metadata: { mode: 'planning' },
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      type: 'user',
      content: input,
    }]);
    setInput('');
    setIsThinking(true);

    // Simulate thinking
    await new Promise(r => setTimeout(r, 2000));
    setIsThinking(false);

    // Add response
    setMessages(prev => [...prev, {
      id: (Date.now() + 1).toString(),
      type: 'assistant',
      content: "Got it! Here's what we can do next:",
    }]);
  };

  const tools = [
    {
      icon: '📍',
      name: 'Select Destination',
      fields: [
        { key: 'location', label: 'Where?', type: 'select', options: ['Goa', 'Kerala', 'Kyoto', 'Bali'] },
        { key: 'days', label: 'How many days?', type: 'number' },
      ],
    },
    {
      icon: '💰',
      name: 'Add Expense',
      fields: [
        { key: 'amount', label: 'Amount', type: 'number' },
        { key: 'category', label: 'Category', type: 'select', options: ['Food', 'Transport', 'Stay', 'Activity'] },
      ],
    },
    {
      icon: '🎒',
      name: 'Pack Item',
      fields: [
        { key: 'item', label: 'Item name', type: 'text' },
        { key: 'category', label: 'Category', type: 'select', options: ['Clothing', 'Toiletries', 'Electronics', 'Documents'] },
      ],
    },
    {
      icon: '📅',
      name: 'Add Activity',
      fields: [
        { key: 'activity', label: 'Activity', type: 'text' },
        { key: 'time', label: 'Time', type: 'time' },
      ],
    },
  ];

  return (
    <div className={`flex flex-col ${compact ? 'h-full' : 'min-h-screen bg-gradient-to-b from-bg via-bg to-accent-soft/15'}`}>
      {/* Aurora BG - only on full page */}
      {!compact && (
        <div className="fixed inset-0 opacity-20 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent blur-3xl rounded-full opacity-40" />
          <div className="absolute top-1/2 -left-40 w-80 h-80 bg-accent-2 blur-3xl rounded-full opacity-30" />
        </div>
      )}

      {/* Chat */}
      <div className={`relative flex-1 flex flex-col ${compact ? '' : 'max-w-3xl mx-auto w-full'} ${compact ? 'px-3 py-3' : 'px-4 sm:px-6 py-8'}`}>
        {/* Messages */}
        <div className={`flex-1 overflow-y-auto ${compact ? 'space-y-3 pb-4' : 'space-y-5 pb-8'}`}>
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs sm:max-w-md px-5 py-3.5 rounded-[20px] ${
                    msg.type === 'user'
                      ? 'bg-accent text-white shadow-lg'
                      : 'glass-card text-ink'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  {msg.type === 'assistant' && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tools.map((tool) => (
                        <ToolChip
                          key={tool.name}
                          tool={tool}
                          onExecute={(data) => {
                            setMessages(prev => [...prev, {
                              id: Date.now().toString(),
                              type: 'tool',
                              content: `Executed: ${tool.name}`,
                              tool: { name: tool.name, status: 'done', fields: data },
                            }]);
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isThinking && <ThinkingIndicator />}

          <div ref={messagesEnd} />
        </div>

        {/* Composer */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex gap-3 ${compact ? 'mt-3 sticky bottom-0' : 'mt-8 sticky bottom-0'}`}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={compact ? "Tell me..." : "Tell me about your dream trip..."}
            className={`flex-1 glass-card rounded-full px-6 ${compact ? 'py-2 text-xs' : 'py-3 text-sm'} placeholder-ink-3 outline-none focus:ring-2 focus:ring-accent/50`}
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleSend}
            disabled={isThinking || !input.trim()}
            className={`rounded-full bg-accent text-white flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 flex-shrink-0 ${compact ? 'h-9 w-9' : 'h-11 w-11'}`}
          >
            <Upload size={compact ? 16 : 18} />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
