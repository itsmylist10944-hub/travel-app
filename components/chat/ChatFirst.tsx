'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHAT_TOOLS, type ChatMessage, type ChatState } from '@/lib/chat-tools';
import { MapPin, Sparkles, Upload, Trash2, Check } from '@/components/icons';

/** Tool executor card */
function ToolCard({ tool, onExecute }: { tool: any; onExecute: (values: Record<string, any>) => void }) {
  const [values, setValues] = useState<Record<string, any>>({});
  const [executing, setExecuting] = useState(false);

  const handleExecute = async () => {
    setExecuting(true);
    await new Promise(r => setTimeout(r, 1200));
    onExecute(values);
    setExecuting(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-[20px] p-4 space-y-3"
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl">{tool.icon}</span>
        <div>
          <p className="font-semibold text-sm text-ink">{tool.name}</p>
          <p className="text-xs text-ink-3">{tool.description}</p>
        </div>
      </div>

      <div className="space-y-2">
        {tool.fields.map((field: any) => (
          <div key={field.key}>
            <label className="text-xs font-medium text-ink-2 block mb-1">{field.label}</label>
            {field.type === 'select' ? (
              <select
                value={values[field.key] || ''}
                onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                className="w-full glass-card px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent/50"
              >
                <option value="">Select...</option>
                {field.options?.map((opt: string) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input
                type={field.type}
                placeholder={field.label}
                value={values[field.key] || ''}
                onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                className="w-full glass-card px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent/50"
              />
            )}
          </div>
        ))}
      </div>

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={handleExecute}
        disabled={executing}
        className="w-full bg-accent text-white py-2.5 rounded-lg font-medium text-sm hover:shadow-lg transition-shadow disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {executing ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Upload size={16} />
            Apply
          </>
        )}
      </motion.button>
    </motion.div>
  );
}

/** Main chat-first interface */
export function ChatFirst({ initialDestinations }: { initialDestinations: any[] }) {
  const [state, setState] = useState<ChatState>({
    messages: [
      {
        id: '1',
        type: 'assistant',
        content: "Hey! 👋 I'm your AI travel companion. Let's plan an amazing trip together!",
        timestamp: Date.now(),
      },
      {
        id: '2',
        type: 'assistant',
        content: "Tell me: Where are you going? When? Who's coming? I'll handle all the planning, packing, budgeting, and more.",
        timestamp: Date.now() + 1000,
      },
    ],
    trip: {},
    expenses: [],
    packed: [],
    itinerary: [],
  });

  const [input, setInput] = useState('');
  const [showTools, setShowTools] = useState(true);
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));
    setInput('');
    setShowTools(false);

    // Simulate AI response
    await new Promise(r => setTimeout(r, 800));

    const assistantMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: 'assistant',
      content: 'Got it! I\'ve noted your preferences. Here are some options to get started:',
      timestamp: Date.now(),
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, assistantMsg],
    }));
    setShowTools(true);
  };

  const handleToolExecute = (toolType: string, values: Record<string, any>) => {
    const toolMsg: ChatMessage = {
      id: Date.now().toString(),
      type: 'tool',
      content: `Executed ${toolType}`,
      tool: {
        type: toolType as any,
        status: 'done',
        result: values,
      },
      timestamp: Date.now(),
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, toolMsg],
    }));

    // Add confirmation
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          content: '✅ Perfect! I\'ve saved that. What else should we plan?',
          timestamp: Date.now(),
        }],
      }));
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-bg via-bg to-accent-soft/20">
      {/* Aurora background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-accent blur-3xl rounded-full opacity-30" />
        <div className="absolute top-1/2 -left-32 w-80 h-80 bg-accent-2 blur-3xl rounded-full opacity-20" />
      </div>

      {/* Chat container */}
      <div className="relative flex-1 flex flex-col max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto pb-6">
          <AnimatePresence>
            {state.messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs sm:max-w-md px-4 py-3 rounded-[18px] ${
                    msg.type === 'user'
                      ? 'bg-accent text-white shadow-lg'
                      : 'glass-card text-ink'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  {msg.tool && msg.tool.status === 'done' && (
                    <div className="mt-2 flex items-center gap-1 text-xs opacity-75">
                      <Check size={14} /> Saved
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Tool selector */}
          {showTools && state.messages.some(m => m.type === 'assistant') && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-3"
            >
              <p className="text-xs font-semibold text-ink-3 uppercase tracking-wide">What would you like to do?</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.values(CHAT_TOOLS).map((tool) => (
                  <ToolCard
                    key={tool.type}
                    tool={tool}
                    onExecute={(values) => handleToolExecute(tool.type, values)}
                  />
                ))}
              </div>
            </motion.div>
          )}

          <div ref={messagesEnd} />
        </div>

        {/* Composer */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-3 mt-6 sticky bottom-0"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Tell me about your trip..."
            className="flex-1 glass-card rounded-full px-5 py-3 text-sm placeholder-ink-3 outline-none focus:ring-2 focus:ring-accent/50"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleSend}
            className="h-11 w-11 rounded-full bg-accent text-white flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow flex-shrink-0"
          >
            <Upload size={18} />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
