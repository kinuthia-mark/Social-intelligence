import { inWords } from "@/lib/utils";
import type { Intent, Post, Sentiment } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Colour only ever means good or bad; anything in between stays plain. */
export const intentText = (i: Intent) => (i === "critical" ? "text-bad" : i === "positive" ? "text-good" : "text-ink");
const intentFill = (i?: Intent) => (i === "critical" ? "bg-bad" : i === "positive" ? "bg-good" : "bg-ink");

export function SentimentText({ value }: { value: Sentiment }) {
  return <span className={cn("font-semibold capitalize", value === "negative" ? "text-bad" : value === "positive" ? "text-good" : "text-muted")}>{value}</span>;
}

/** One row of numbers split by thin lines. */
export function Facts({ items }: { items: { label: string; value: string; delta?: string }[] | undefined }) {
  if (!items) return <div className="skeleton h-[92px]" />;
  return (
    <dl className="grid grid-cols-2 border-y lg:flex">
      {items.map((f, i) => (
        <div key={f.label} className={cn("py-4 last:odd:col-span-2 lg:flex-1 lg:border-l lg:px-5 lg:first:border-l-0 lg:first:pl-0", i % 2 === 1 && "border-l pl-4", i > 1 && "border-t lg:border-t-0")}>
          <dt className="text-sm text-muted">{f.label}</dt>
          <dd className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-xl font-semibold tracking-[-0.02em]">{f.value}</span>
            {f.delta && <span className="text-sm text-muted">{inWords(f.delta)}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A labelled bar. `width` is 0 to 100. */
export function Meter({ label, value, width, intent, note }: { label: string; value: string; width: number; intent?: Intent; note?: string }) {
  return (
    <div className="py-2">
      <div className="flex justify-between gap-3">
        <span>{label}</span>
        <span className={cn("font-semibold", intent && intentText(intent))}>{value}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-[3px] bg-canvas">
        <div className={cn("h-full rounded-[3px]", intentFill(intent))} style={{ width: `${Math.min(100, Math.max(0, width))}%` }} />
      </div>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
    </div>
  );
}

export function PostRow({ post: p, showEngagement = false }: { post: Post; showEngagement?: boolean }) {
  return (
    <li className="relative border-b py-3.5 pl-4">
      <span className={cn("absolute inset-y-4 left-0 w-1 rounded-full", p.sentiment === "negative" ? "bg-bad" : p.sentiment === "positive" ? "bg-good" : "bg-line-strong")} />
      <p className="text-lg">{p.text}</p>
      <p className="text-sm text-muted">
        <span className="capitalize">{p.sentiment}</span>, {p.platform}, {p.ago}, {showEngagement ? `${p.engagement} interactions, ${p.rate}% of people reached` : `reach ${p.reach}`}
      </p>
    </li>
  );
}

export function Section({ title, action, className, children }: { title: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("min-w-0", className)}>
      <div className="mb-2 flex min-h-7 items-baseline justify-between gap-4">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
