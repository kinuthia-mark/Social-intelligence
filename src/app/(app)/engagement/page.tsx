"use client";

import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { DayBars } from "@/components/charts/DayBars";
import { Facts, Meter, PostRow, Section } from "@/components/ui/Data";
import { Skeleton } from "@/components/ui/misc";
import { useEngagementSeries, useEngagementSummary } from "@/lib/queries";
import { RANGE_LABELS, useUI } from "@/lib/store";
import { inWords } from "@/lib/utils";

export default function EngagementPage() {
  const period = RANGE_LABELS[useUI((s) => s.range)];
  const { data: s } = useEngagementSummary();
  const { data: series } = useEngagementSeries();

  return (
    <PageContainer>
      {s ? (
        <PageHeading
          title={`People liked, shared or commented ${s.total} times in the last ${period}.`}
          description={s.totalDelta === "new" ? "There is nothing before this to compare it with." : `Compared with the ${period} before: ${inWords(s.totalDelta)}.`}
        />
      ) : <Skeleton className="h-32" />}

      {series
        ? <DayBars plain up="Interactions per day" data={series.map((d) => ({ label: d.date, up: Number(d.interactions) }))} />
        : <Skeleton className="h-80" />}

      <Facts items={s && [
        { label: "Interactions", value: s.total, delta: s.totalDelta },
        { label: "Interaction rate", value: s.rate, delta: s.rateDelta },
        { label: "Posts replied to", value: s.response, delta: s.responseDelta },
      ]} />

      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <Section title="Posts with the most interaction">
          {s ? <ul className="border-t">{s.top.map((p, i) => <PostRow key={i} post={p} showEngagement />)}</ul> : <Skeleton className="h-80" />}
        </Section>
        <Section title="Interactions by platform">
          {s ? s.platforms.map((p) => (
            <Meter key={p.platform} label={p.platform} value={`${p.share}%`} width={(p.share / Math.max(1, s.platforms[0].share)) * 100} note={`${p.total} in total, ${p.perPost} per post`} />
          )) : <Skeleton className="h-60" />}
        </Section>
      </div>
    </PageContainer>
  );
}
