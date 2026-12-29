"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { Section, intentText } from "@/components/ui/Data";
import { askAssistant } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

const QUESTIONS = [
  "Identify emerging risks for our brand.",
  "Summarize audience sentiment for the last campaign.",
  "Which platform is loudest?",
  "Which influencers are driving engagement?",
  "Suggest strategies to improve engagement.",
];

export default function AssistantPage() {
  return <Suspense><FromUrl /></Suspense>;
}

function FromUrl() {
  const q = useSearchParams().get("q") ?? QUESTIONS[0];
  return <Assistant key={q} first={q} />;
}

function Assistant({ first }: { first: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [failed, setFailed] = useState(false);
  const started = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Ask the first question on opening, so the page starts with a real answer.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    send(first);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (messages.length > 2) endRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [messages]);

  async function send(text: string) {
    const prompt = text.trim();
    if (!prompt || thinking) return;
    setInput("");
    setFailed(false);
    setMessages((m) => [...m, { id: `u_${Date.now()}`, role: "user", content: prompt }]);
    setThinking(true);
    try {
      const reply = await askAssistant(prompt);
      setMessages((m) => [...m, reply]);
    } catch {
      setFailed(true);
    } finally {
      setThinking(false);
    }
  }

  return (
    <PageContainer>
      <PageHeading title="Ask the data" description="Questions are answered from Vela’s own posts, incidents and creators, with the source under each answer." />
      <div className="grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-14">
        <div className="min-w-0">
          <div aria-live="polite" className="space-y-7 border-t pt-6">
            {messages.map((m) => <Message key={m.id} m={m} />)}
            {thinking && <p className="text-muted">Looking through the posts</p>}
            {failed && <p className="text-bad">The answer didn’t load. Check your connection and ask again.</p>}
            {!messages.length && !thinking && <p className="text-muted">Type a question, or pick one from the list.</p>}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="sticky bottom-0 mt-7 flex gap-2 bg-surface py-4">
            <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Your question" placeholder="Ask about posts, platforms or risks" className="input" />
            <button type="submit" disabled={!input.trim() || thinking} className="btn btn-main">Ask</button>
          </form>
          <div ref={endRef} />
        </div>
        <Section title="Questions to try" action={messages.length > 0 && <button type="button" onClick={() => setMessages([])} disabled={thinking} className="link">Start again</button>}>
          <ul className="border-t">
            {QUESTIONS.map((q) => <li key={q} className="border-b"><button type="button" onClick={() => send(q)} disabled={thinking} className="w-full py-3 text-left hover:underline">{q}</button></li>)}
          </ul>
        </Section>
      </div>
    </PageContainer>
  );
}

function Message({ m }: { m: ChatMessage }) {
  if (m.role === "user") return <p className="w-fit max-w-[85%] rounded-lg bg-canvas px-4 py-2.5 font-semibold">{m.content}</p>;
  return (
    <div className="space-y-4">
      <p className="max-w-[65ch] text-lg">{m.content}</p>
      {m.cards && (
        <dl className="flex flex-wrap gap-x-10 gap-y-4 border-y py-4">
          {m.cards.map((c, i) => (
            <div key={i}>
              <dt className="text-sm text-muted">{c.t}</dt>
              <dd className={cn("text-xl font-semibold tracking-[-0.02em]", intentText(c.intent))}>{c.v}</dd>
              <dd className="text-sm text-muted">{c.s}</dd>
            </div>
          ))}
        </dl>
      )}
      {m.sources && <p className="text-sm text-muted">Source: {m.sources.join("; ")}</p>}
      {m.action && <Link href={m.action.href} className="btn">{m.action.label}</Link>}
    </div>
  );
}
