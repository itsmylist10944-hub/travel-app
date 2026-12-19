"use client";

import { motion } from "framer-motion";
import { ArrowUp, Mic, Square } from "@/components/icons";
import { useState } from "react";
import { useSpeechRecognition } from "@/hooks/useSpeech";
import { Orb } from "@/components/brand";

/** Message box with voice input. `large` is the hero version on the chat home. */
export function Composer({
  onSend,
  busy,
  placeholder = "Ask anything about your trip…",
  large = false,
  autoFocus = false,
}: {
  onSend: (text: string) => void;
  busy: boolean;
  placeholder?: string;
  large?: boolean;
  autoFocus?: boolean;
}) {
  const [value, setValue] = useState("");
  const { supported, listening, interim, error, start, stop } = useSpeechRecognition((text) => {
    setValue("");
    onSend(text);
  });

  function submit() {
    if (!value.trim() || busy) return;
    onSend(value);
    setValue("");
  }

  return (
    <div className="w-full">
      {(listening || error) && (
        <div className={`mb-2 flex items-center gap-3 rounded-full px-4 py-2.5 text-sm ${error ? "bg-danger-soft text-danger" : "bg-ink text-bg"}`}>
          {listening && <Waveform />}
          <span className="truncate">{error ?? (interim || "Listening… tell me about your trip")}</span>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={`flex items-end gap-2 border border-line/80 bg-surface shadow-card transition focus-within:border-ink ${
          large ? "rounded-[30px] p-2" : "rounded-[26px] p-2 pl-4"
        }`}
      >
        {large && (
          <span className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center">
            <Orb size={34} active={listening || busy} />
          </span>
        )}
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          autoFocus={autoFocus}
          placeholder={placeholder}
          aria-label="Message the travel companion"
          className={`max-h-40 min-w-0 flex-1 resize-none bg-transparent text-ink placeholder:text-ink-3 focus:outline-none [field-sizing:content] ${
            large ? "py-2.5 text-[16px]" : "py-2 text-[15px]"
          }`}
        />
        {supported && (
          <button
            type="button"
            onClick={() => (listening ? stop() : start())}
            aria-label={listening ? "Stop listening" : "Speak"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition active:scale-95 ${
              listening ? "bg-danger text-white" : "text-ink-2 hover:bg-surface-2"
            }`}
          >
            {listening ? <Square size={16} strokeWidth={2.2} /> : <Mic size={19} />}
          </button>
        )}
        <button
          type="submit"
          disabled={!value.trim() || busy}
          aria-label="Send"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-bg transition active:scale-95 disabled:bg-surface-2 disabled:text-ink-3"
        >
          <ArrowUp size={18} />
        </button>
      </form>
    </div>
  );
}

function Waveform() {
  return (
    <div className="flex h-5 items-center gap-[3px]" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-lime"
          initial={{ height: "40%" }}
          animate={{ height: ["30%", "100%", "40%"] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}
