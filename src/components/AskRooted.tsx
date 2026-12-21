"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, MessageCircleQuestionMark, X } from "lucide-motion";
import {
  assistantEntries,
  assistantFallback,
  assistantGreeting,
  findBestAnswer,
  isRussian,
} from "@/content/assistantKnowledge";
import { Glass } from "./Glass";

interface ChatMessage {
  from: "user" | "bot";
  text: string;
}

interface LiveStats {
  totalTrees: number;
  aliveTrees: number;
  survivalRate: number;
  totalSpecies: number;
  totalUpdates: number;
}

const SUGGESTED_IDS = ["what", "scale", "water", "citizens", "duplicates", "government", "accuracy", "cities", "cost", "future"];

function fillStats(text: string, stats: LiveStats | null): string {
  if (!stats) {
    return text.replace(/\{(\w+)\}/g, "…");
  }
  return text.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in stats ? String(stats[key as keyof LiveStats]) : "…"
  );
}

/**
 * "Ask Rooted" is a floating help assistant for visitors and pitch judges.
 * It answers from a prepared knowledge base (src/content/assistantKnowledge.ts),
 * in English or Russian depending on the question, with no paid AI API.
 */
export function AskRooted() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "ru">("en");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [stats, setStats] = useState<LiveStats | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (messages.length === 0) {
      setMessages([{ from: "bot", text: assistantGreeting[lang] }]);
    }
    if (!stats) {
      fetch("/api/public/stats")
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => j && setStats(j))
        .catch(() => undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function ask(question: string, forcedId?: string) {
    const q = question.trim();
    if (!q) return;
    const answerLang = isRussian(q) ? "ru" : forcedId ? lang : "en";
    if (isRussian(q)) setLang("ru");
    const entry = forcedId
      ? assistantEntries.find((e) => e.id === forcedId) ?? null
      : findBestAnswer(q);
    const reply = entry
      ? fillStats(entry.answer[answerLang], stats)
      : assistantFallback[answerLang];
    setMessages((m) => [...m, { from: "user", text: q }, { from: "bot", text: reply }]);
    setInput("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  // Offer a few questions to start with, then only ones not asked yet.
  const asked = new Set(messages.filter((m) => m.from === "user").map((m) => m.text));
  const suggestions = SUGGESTED_IDS.map((id) => assistantEntries.find((e) => e.id === id))
    .filter((e): e is (typeof assistantEntries)[number] => Boolean(e))
    .filter((e) => !asked.has(e.question[lang]))
    .slice(0, asked.size ? 3 : 6);

  if (!open) {
    return (
      <Glass
        lens
        className="no-print !fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-40 rounded-full md:bottom-5 md:right-5"
      >
        <button data-motion-icon-group
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ask a question about Rooted"
          className="flex h-[62px] w-[62px] items-center justify-center gap-2 rounded-full font-medium text-forest-dark transition hover:bg-white/40 md:h-[52px] md:w-auto md:px-5"
        >
          <MessageCircleQuestionMark className="h-6 w-6 md:h-5 md:w-5" strokeWidth={1.9} aria-hidden="true" />
          <span className="hidden md:inline">Ask</span>
        </button>
      </Glass>
    );
  }

  return (
    <Glass
      as="section"
      aria-label="Ask Rooted"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className="glass-solid no-print !fixed inset-x-3 bottom-3 top-20 z-50 flex flex-col overflow-hidden rounded-[28px] md:left-auto md:right-5 md:top-auto md:h-[min(600px,calc(100vh-7rem))] md:w-[390px] md:bottom-5"
    >
      <header className="flex items-center justify-between gap-2 py-3 pl-5 pr-3">
        <p className="text-lg font-semibold">Ask Rooted</p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ru" : "en")}
            className="h-11 rounded-full bg-forest-dark/[0.07] px-4 text-[15px] font-medium transition hover:bg-forest-dark/[0.12]"
          >
            {lang === "en" ? "Русский" : "English"}
          </button>
          <button data-motion-icon-group
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-dark/[0.07] transition hover:bg-forest-dark/[0.12]"
            aria-label="Close"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-2" aria-live="polite">
        {messages.map((m, i) => (
          <p
            key={i}
            className={
              m.from === "user"
                ? "ml-auto w-fit max-w-[85%] rounded-[20px] bg-forest px-4 py-2.5 text-white"
                : "w-fit max-w-[92%] rounded-[20px] bg-white/80 px-4 py-2.5 leading-relaxed"
            }
          >
            {m.text}
          </p>
        ))}

        <ul className="space-y-1.5 pt-1">
          {suggestions.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => ask(s.question[lang], s.id)}
                className="min-h-[44px] w-full rounded-[20px] px-4 py-2 text-left font-medium text-forest ring-1 ring-inset ring-forest/20 transition hover:bg-white/60"
              >
                {s.question[lang]}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 p-3">
        <label htmlFor="ask-rooted-input" className="sr-only">
          Your question
        </label>
        <input
          id="ask-rooted-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={lang === "ru" ? "Ваш вопрос" : "Your question"}
          className="h-12 min-w-0 flex-1 rounded-full border-0 bg-white/90 px-5 ring-1 ring-inset ring-forest-dark/10 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-forest"
          autoComplete="off"
        />
        <button data-motion-icon-group
          type="submit"
          aria-label="Send"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-white transition hover:bg-forest-light"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
    </Glass>
  );
}
