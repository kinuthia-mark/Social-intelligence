"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PageContainer } from "@/components/layout/PageHeading";
import { MentionCard } from "@/components/mentions/MentionCard";
import { MentionDetail } from "@/components/mentions/MentionDetail";
import { Skeleton, Tabs } from "@/components/ui/misc";
import { useMentions, useUpdateMention } from "@/lib/queries";
import { downloadCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "Critical", "Unassigned", "Positive", "Negative", "Resolved"] as const;
type Filter = (typeof FILTERS)[number];
const FILTER_TABS = FILTERS.map((value) => ({ value, label: value }));

function timeToMinutes(t: string): number {
  const n = parseFloat(t);
  if (Number.isNaN(n)) return 0;
  if (t.includes("h")) return n * 60;
  if (t.includes("d")) return n * 60 * 24;
  return n;
}

export default function MentionsPage() {
  return <Suspense><FromUrl /></Suspense>;
}

// Links such as /mentions?show=Negative and searches from Ctrl K start here.
function FromUrl() {
  const params = useSearchParams();
  const show = FILTERS.find((f) => f === params.get("show")) ?? "All";
  return <Mentions key={params.toString()} initialFilter={show} initialSearch={params.get("q") ?? ""} />;
}

function Mentions({ initialFilter, initialSearch }: { initialFilter: Filter; initialSearch: string }) {
  const { data } = useMentions();
  const updateMention = useUpdateMention();
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [selId, setSelId] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? [])
      .filter((m) => {
        switch (filter) {
          case "Critical": return m.priority === "critical";
          case "Unassigned": return !m.assignee;
          case "Positive": return m.sentiment === "positive";
          case "Negative": return m.sentiment === "negative";
          case "Resolved": return m.status === "resolved";
          default: return true;
        }
      })
      .filter((m) => !q || [m.content, m.author.name, m.author.handle].some((t) => t.toLowerCase().includes(q)))
      .sort((a, b) => (sort === "newest" ? 1 : -1) * (timeToMinutes(a.time) - timeToMinutes(b.time)));
  }, [data, filter, search, sort]);

  // Phones show the list or one post; wider screens show both, starting with the first post.
  const opened = list.find((m) => m.id === selId);
  const selected = opened ?? list[0];

  function exportList() {
    downloadCsv("mentions", list.map((m) => ({
      author: m.author.name, handle: m.author.handle, platform: m.platform, content: m.content,
      sentiment: m.sentiment, priority: m.priority, status: m.status, reach: m.reach, time: m.time,
    })));
  }

  return (
    <PageContainer className="space-y-5">
      <div className={cn("space-y-4", opened && "hidden lg:block")}>
        <h1>Mentions</h1>
        <div className="flex flex-wrap items-center gap-2">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search mentions" placeholder="Search posts, names or handles" className="input sm:max-w-[320px]" />
          <select value={sort} onChange={(e) => setSort(e.target.value as "newest" | "oldest")} aria-label="Sort" className="input w-auto">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <button type="button" onClick={exportList} disabled={!list.length} className="btn">Export CSV</button>
        </div>
        <Tabs label="Filter mentions" options={FILTER_TABS} value={filter} onChange={setFilter} />
      </div>

      {!data ? <Skeleton className="h-96" /> : !list.length ? (
        <p className="border-t py-10 text-lg text-muted">No mentions match. Try another word or choose All.</p>
      ) : (
        <div className="border-t lg:grid lg:grid-cols-[minmax(300px,380px)_1fr]">
          <ul className={cn("lg:border-r", opened && "hidden lg:block")}>
            {list.map((m) => <li key={m.id}><MentionCard mention={m} selected={selected?.id === m.id} onClick={() => { setSelId(m.id); if (window.innerWidth < 1024) window.scrollTo(0, 0); }} /></li>)}
          </ul>
          <div className={cn("min-w-0 lg:block lg:pl-9", !opened && "hidden")}>
            <button type="button" onClick={() => setSelId(null)} className="btn mt-4 lg:hidden">Back to the list</button>
            {selected && <MentionDetail key={selected.id} mention={selected} onResolve={(id) => updateMention.mutate({ id, patch: { status: "resolved" } })} />}
          </div>
        </div>
      )}
    </PageContainer>
  );
}
