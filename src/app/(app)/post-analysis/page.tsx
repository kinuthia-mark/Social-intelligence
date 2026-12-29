"use client";

import { useEffect, useState } from "react";
import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { Facts, Meter, Section } from "@/components/ui/Data";
import { Field, Skeleton } from "@/components/ui/misc";
import { analyzePost } from "@/lib/api";
import { platformLabel } from "@/lib/platforms";
import { cn } from "@/lib/utils";
import type { PostAnalysis } from "@/lib/types";

const EXAMPLE = "Got sick from the Berry batch. Awful, and support was rude about it. #VelaRecall";

export default function PostAnalysisPage() {
  const [input, setInput] = useState(EXAMPLE);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [r, setR] = useState<PostAnalysis | null>(null);

  async function run() {
    if (!input.trim()) return;
    setLoading(true);
    setFailed(false);
    try {
      setR(await analyzePost(input));
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const split = r && [
    { label: "Positive", value: r.sentiment.positive, fill: "bg-good", text: "text-good" },
    { label: "Neutral", value: r.sentiment.neutral, fill: "bg-line-strong", text: "text-muted" },
    { label: "Negative", value: r.sentiment.negative, fill: "bg-bad", text: "text-bad" },
  ];

  return (
    <PageContainer>
      <PageHeading title="Check a post" description="Paste any post to see how it will read to people, what is risky in it and what to do about it." />
      <form onSubmit={(e) => { e.preventDefault(); run(); }} className="max-w-[760px] space-y-3">
        <Field label="Post text or link"><textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} maxLength={5000} className="input text-lg" /></Field>
        <button type="submit" disabled={loading || !input.trim()} className="btn btn-main">{loading ? "Checking" : "Check this post"}</button>
        {failed && <p role="alert" className="text-bad">The check didn’t finish. Try again.</p>}
      </form>

      {!r || !split ? !failed && <Skeleton className="h-96" /> : (
        <div aria-live="polite" className={cn("space-y-9", loading && "opacity-50")}>
          {r.source !== "text" && (
            <div className="panel max-w-[760px]">
              <p className="font-semibold">This demo can’t open links, so here is a sample post instead.</p>
              <p className="mt-2 text-lg">{r.content}</p>
              <p className="mt-1 text-sm text-muted">{r.author.name}, {r.author.handle} on {platformLabel(r.platform)}, {r.author.followers} followers</p>
            </div>
          )}
          <Section title={`Reads as ${[...split].sort((a, b) => b.value - a.value)[0].label.toLowerCase()}: ${r.sentiment.tone.toLowerCase()}`}>
            <div className="mt-3 flex h-10 gap-[3px]">
              {split.filter((s) => s.value > 0).map((s) => <div key={s.label} className={cn("rounded-[4px]", s.fill)} style={{ width: `${s.value}%` }} />)}
            </div>
            <p className="mt-2 flex flex-wrap gap-x-6">{split.map((s) => <span key={s.label} className={cn("font-semibold", s.text)}>{s.value}% {s.label.toLowerCase()}</span>)}</p>
          </Section>

          <Facts items={r.performance.map((p) => ({ label: p.label, value: p.value, delta: p.sub }))} />

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <Section title="What to do">
              <ul className="border-t">{r.recommendations.map((x) => <li key={x.title} className="border-b py-3.5"><p className="font-semibold">{x.title}</p><p>{x.desc}</p></li>)}</ul>
            </Section>
            <Section title="Scores out of 100">{r.scores.map((s) => <Meter key={s.label} label={s.label} value={`${s.value}`} width={s.value} intent={s.intent} />)}</Section>
            <Section title="Working for you"><ul className="border-t">{r.positives.map((p) => <li key={p} className="border-b py-2.5 first-letter:uppercase">{p}</li>)}</ul></Section>
            <Section title="Risks"><ul className="border-t">{r.risks.map((p) => <li key={p} className="border-b py-2.5 first-letter:uppercase">{p}</li>)}</ul></Section>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
