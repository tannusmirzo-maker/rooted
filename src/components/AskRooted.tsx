"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircleQuestionMark, Send, Sprout, X } from "lucide-motion";
import {
  assistantEntries,
  assistantFallback,
  assistantGreeting,
  findBestAnswer,
  isRussian,
} from "@/content/assistantKnowledge";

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
 * "Ask Rooted" — a floating help assistant for visitors and pitch judges.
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

  const suggestions = SUGGESTED_IDS.map((id) => assistantEntries.find((e) => e.id === id)).filter(
    (e): e is (typeof assistantEntries)[number] => Boolean(e)
  );

  return (
    <>
      {!open && (
        <button data-motion-icon-group
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-[1000] inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-bold text-cream shadow-paper hover:bg-forest-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-teal/40"
          aria-label="Open the Ask Rooted assistant"
        >
          <MessageCircleQuestionMark className="h-5 w-5" aria-hidden="true" />
          Ask Rooted
        </button>
      )}

      {open && (
        <section
          aria-label="Ask Rooted assistant"
          className="fixed bottom-4 right-4 z-[1000] flex h-[min(620px,calc(100vh-2rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-sand-dark bg-[#fbf7f0] shadow-paper"
        >
          <header className="flex items-center justify-between bg-forest px-4 py-3 text-cream">
            <div className="flex items-center gap-2">
              <Sprout className="h-5 w-5" aria-hidden="true" />
              <div>
                <p className="font-serif text-base font-bold leading-tight text-cream">Ask Rooted</p>
                <p className="text-[11px] opacity-80">
                  {lang === "ru" ? "Ответы о проекте · EN / RU" : "Answers about the project · EN / RU"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLang(lang === "en" ? "ru" : "en")}
                className="rounded-lg border border-cream/40 px-2 py-1 text-xs font-bold hover:bg-forest-light"
                aria-label="Switch answer language"
              >
                {lang === "en" ? "RU" : "EN"}
              </button>
              <button data-motion-icon-group
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 hover:bg-forest-light"
                aria-label="Close assistant"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
                <p
                  className={
                    m.from === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-md bg-forest px-3.5 py-2 text-sm text-cream"
                      : "max-w-[90%] rounded-2xl rounded-bl-md border border-sand-dark bg-white px-3.5 py-2 text-sm leading-relaxed text-ink"
                  }
                >
                  {m.text}
                </p>
              </div>
            ))}

            <div className="pt-1">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted">
                {lang === "ru" ? "Частые вопросы" : "Popular questions"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => ask(s.question[lang], s.id)}
                    className="rounded-full border border-sand-dark bg-mint px-3 py-1 text-left text-xs font-bold text-forest hover:bg-sand"
                  >
                    {s.question[lang]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-sand-dark bg-white p-3">
            <label htmlFor="ask-rooted-input" className="sr-only">
              Your question
            </label>
            <input
              id="ask-rooted-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === "ru" ? "Задайте вопрос…" : "Type your question…"}
              className="field-input flex-1 !mt-0"
              autoComplete="off"
            />
            <button data-motion-icon-group type="submit" className="btn-primary !px-3" aria-label="Send question">
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
