"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Mention } from "@/lib/types";
import { Facts, Meter, Section, SentimentText } from "@/components/ui/Data";
import { Field } from "@/components/ui/misc";
import { platformLabel } from "@/lib/platforms";
import { useAddCrisisEvent, useAddMentionNote, useCrises, useMe, useReplyToMention, useTeam, useUpdateMention } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function MentionDetail({ mention: m, onResolve }: { mention: Mention; onResolve: (id: string) => void }) {
  const [reply, setReply] = useState(m.suggestedReply);
  const [saved, setSaved] = useState(false);
  const [noteText, setNoteText] = useState("");
  const router = useRouter();

  const { data: me } = useMe();
  const { data: team } = useTeam();
  const crisis = useCrises().data?.[0];
  const replyMutation = useReplyToMention();
  const noteMutation = useAddMentionNote();
  const updateMention = useUpdateMention();
  const addCrisisEvent = useAddCrisisEvent();
  const names = (team ?? []).map((t) => t.name);

  function submitNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteText.trim()) return;
    noteMutation.mutate({ id: m.id, text: noteText.trim(), author: me?.name }, { onSuccess: () => setNoteText("") });
  }

  function escalate() {
    if (!crisis) return;
    addCrisisEvent.mutate({
      id: crisis.id,
      event: {
        title: "Mention escalated",
        detail: `${m.author.name} (${m.author.handle}): "${m.content.slice(0, 80)}${m.content.length > 80 ? "…" : ""}"`,
        tag: me?.name,
        tagIntent: "critical",
      },
    }, { onSuccess: () => router.push("/crisis") });
  }

  return (
    <article className="space-y-8 py-6">
      <div>
        <h2 className="text-xl">{m.author.name}</h2>
        <p className="text-muted">{m.author.handle} on {platformLabel(m.platform)}, {m.time} ago, {m.author.followers} followers</p>
        <p className="mt-4 max-w-[60ch] text-[20px] leading-[1.45]">{m.content}</p>
        <p className="mt-3">
          <SentimentText value={m.sentiment} /> <span className="text-muted">({m.confidence}% sure)</span>,{" "}
          <span className={cn(m.priority === "critical" && "font-semibold text-bad")}>{m.priority} priority</span>
        </p>
      </div>

      <Facts items={[
        { label: "Likes", value: m.likes }, { label: "Comments", value: m.comments },
        { label: "Shares", value: m.shares }, { label: "Reach", value: m.reach },
      ]} />

      <Section title="Reply">
        <textarea aria-label="Reply" value={reply} onChange={(e) => { setReply(e.target.value); setSaved(false); }} rows={4} className="input" />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => replyMutation.mutate({ id: m.id, text: reply }, { onSuccess: () => setSaved(true) })} disabled={!reply.trim() || replyMutation.isPending} className="btn btn-main">Save reply</button>
          {reply !== m.suggestedReply && <button type="button" onClick={() => setReply(m.suggestedReply)} className="btn">Use the suggestion</button>}
          <span role="status" className="text-good">{saved && "Reply saved in the notes below."}</span>
        </div>
      </Section>

      <Section title="What happens next">
        <div className="flex flex-wrap gap-2">
          <select aria-label="Assign to" value={m.assignee ?? ""} onChange={(e) => updateMention.mutate({ id: m.id, patch: { assignee: e.target.value } })} className="input w-auto font-semibold">
            <option value="" disabled>Assign to someone</option>
            {m.assignee && !names.includes(m.assignee) && <option value={m.assignee}>Assigned to {m.assignee}</option>}
            {names.map((n) => <option key={n} value={n}>{n === m.assignee ? `Assigned to ${n}` : n}</option>)}
          </select>
          <button type="button" onClick={() => onResolve(m.id)} disabled={m.status === "resolved"} className="btn">{m.status === "resolved" ? "Resolved" : "Mark resolved"}</button>
          <button type="button" onClick={escalate} disabled={!crisis || addCrisisEvent.isPending} className="btn btn-bad">Add to the crisis</button>
        </div>
      </Section>

      <div className="grid gap-8 sm:grid-cols-2">
        <Section title="Emotions">{m.emotions.map((e) => <Meter key={e.k} label={e.k} value={`${e.v}%`} width={e.v} />)}</Section>
        <Section title="Topics"><ul className="border-t">{m.topics.map((t) => <li key={t} className="border-b py-2.5">{t}</li>)}</ul></Section>
      </div>

      <Section title="Notes">
        <ul className="space-y-3">
          {(m.notes ?? []).map((n, i) => <li key={i}><span className="font-semibold">{n.author}</span> <span className="text-sm text-muted">{n.at}</span><p>{n.text}</p></li>)}
        </ul>
        <form onSubmit={submitNote} className="mt-3 space-y-2">
          <Field label="Add a note for the team"><textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={2} className="input" /></Field>
          <button type="submit" disabled={!noteText.trim() || noteMutation.isPending} className="btn">Save note</button>
        </form>
      </Section>
    </article>
  );
}
