"use client";

import { useState } from "react";
import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { Meter, Section, intentText } from "@/components/ui/Data";
import { Avatar } from "@/components/ui/Avatar";
import { Field, Skeleton } from "@/components/ui/misc";
import { useAddCrisisEvent, useCrises, useMe, useUpdateCrisis } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { Intent } from "@/lib/types";

export default function CrisisPage() {
  const { data } = useCrises();
  const { data: me } = useMe();
  const updateCrisis = useUpdateCrisis();
  const addEvent = useAddCrisisEvent();
  const [note, setNote] = useState("");

  if (!data) return <PageContainer><Skeleton className="h-96" /></PageContainer>;
  const c = data[0];
  if (!c) return <PageContainer><PageHeading title="No open incidents." description="An incident appears here when a post is escalated." /></PageContainer>;

  const resolved = c.status === "resolved";
  const log = (title: string, detail: string, tagIntent: Intent, tag = me?.name) =>
    addEvent.mutate({ id: c.id, event: { title, detail, tag, tagIntent } });

  // Log after the change is saved: two saves at once would overwrite each other.
  function escalate() {
    updateCrisis.mutate({ id: c.id, patch: { score: Math.min(100, c.score + 10) } }, {
      onSuccess: () => log("Escalated", "Incident lead escalated the crisis score.", "critical"),
    });
  }
  function resolve() {
    updateCrisis.mutate({ id: c.id, patch: { status: "resolved" } }, {
      onSuccess: () => log("Incident resolved", "Crisis marked as resolved.", "positive"),
    });
  }
  function submitNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    log("Note added", note.trim(), "neutral");
    setNote("");
  }

  return (
    <PageContainer>
      <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-5">
        <div className="min-w-0 flex-1 basis-[420px]">
          <PageHeading
            title={`${c.title}: ${resolved ? "resolved" : `opened ${c.opened}`}.`}
            description={c.summary}
            actions={
              <>
                <button type="button" onClick={resolve} disabled={resolved || updateCrisis.isPending} className="btn btn-main">{resolved ? "Resolved" : "Resolve incident"}</button>
                <button type="button" onClick={escalate} disabled={resolved || c.score >= 100 || updateCrisis.isPending} className="btn btn-bad">Escalate</button>
              </>
            }
          />
        </div>
        <dl className="w-full sm:w-[230px]">
          <dt className="text-muted">Crisis score, {c.severity}</dt>
          <dd className={cn("text-[64px] font-semibold leading-none tracking-[-0.04em]", !resolved && "text-bad")}>{c.score}</dd>
          <dd className="mt-1 text-muted">out of 100, led by {c.owner}</dd>
        </dl>
      </div>

      <Section title="Warning signs" className="border-t pt-7">
        <div className="grid gap-x-12 sm:grid-cols-2">
          {c.signals.map((s) => <Meter key={s.label} label={s.label} value={s.value} width={s.pct} intent={s.intent} note={s.sub} />)}
        </div>
      </Section>

      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
        <Section title="What happened">
          <ol className="border-t">
            {c.timeline.map((e) => (
              <li key={e.id} className="grid gap-x-5 border-b py-3.5 sm:grid-cols-[120px_1fr]">
                <p className="text-sm leading-[22px] text-muted">{[e.day, e.time].filter(Boolean).join(", ")}</p>
                <div>
                  <p className="font-semibold">{e.title}</p>
                  <p>{e.detail}</p>
                  <p className={cn("text-sm", e.tagIntent === "critical" || e.tagIntent === "positive" ? intentText(e.tagIntent) : "text-muted")}>{e.tag}</p>
                </div>
              </li>
            ))}
          </ol>
          <form onSubmit={submitNote} className="mt-5 space-y-2">
            <Field label="Add a note"><textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="input" /></Field>
            <button type="submit" disabled={!note.trim() || addEvent.isPending} className="btn">Save note</button>
          </form>
        </Section>

        <div className="space-y-9">
          <Section title="What to do next">
            <ul className="border-t">
              {c.strategies.map((s) => {
                const started = c.timeline.some((e) => e.title === `Strategy started: ${s.title}`);
                return (
                  <li key={s.title} className="border-b py-4">
                    <p className="font-semibold">{s.title}</p>
                    <p>{s.desc}</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm text-muted">{s.impact} impact{s.recommended && ", recommended first"}</span>
                      <button type="button" aria-label={`Start: ${s.title}`} onClick={() => log(`Strategy started: ${s.title}`, `"${s.title}" is now in progress.`, "info", "In progress")} disabled={resolved || started || addEvent.isPending} className="btn">{started ? "Started" : "Start"}</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Section>
          <Section title="People on this">
            <ul className="border-t">
              {c.warRoom.map((p) => (
                <li key={p.name} className="flex items-center gap-3 border-b py-3">
                  <Avatar initials={p.initials} />
                  <span className="min-w-0 flex-1"><span className="block font-medium">{p.name}</span><span className="text-sm text-muted">{p.role}</span></span>
                  <span className="text-sm text-muted">{p.status}</span>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </PageContainer>
  );
}
