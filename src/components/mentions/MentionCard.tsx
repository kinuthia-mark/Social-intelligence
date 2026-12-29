import type { Mention } from "@/lib/types";
import { SentimentText } from "@/components/ui/Data";
import { platformLabel } from "@/lib/platforms";
import { cn } from "@/lib/utils";

export function MentionCard({ mention: m, onClick, selected }: { mention: Mention; onClick: () => void; selected: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={cn("block w-full border-b px-0 py-4 text-left lg:px-4", selected ? "lg:bg-canvas" : "hover:bg-canvas")}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="truncate font-semibold">{m.author.name}</span>
        <span className="shrink-0 text-sm text-muted">{platformLabel(m.platform)}, {m.time}</span>
      </span>
      <span className="mt-1 line-clamp-2">{m.content}</span>
      <span className="mt-1.5 block text-sm text-muted">
        <SentimentText value={m.sentiment} />
        {m.priority === "critical" && <span className="font-semibold text-bad">, critical</span>}
        {m.status === "resolved" ? ", resolved" : m.assignee ? `, with ${m.assignee}` : ", unassigned"}
      </span>
    </button>
  );
}
