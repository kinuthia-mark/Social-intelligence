"use client";

import Link from "next/link";
import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { DayBars } from "@/components/charts/DayBars";
import { Facts, Meter, PostRow, Section } from "@/components/ui/Data";
import { Skeleton } from "@/components/ui/misc";
import { useCrises, useHeadline, useKpis, useLiveFeed, useMentionVolume, usePlatformBreakdown, useTrends } from "@/lib/queries";
import { cn, inWords } from "@/lib/utils";

const FACTS = ["mentions", "reach", "positive", "response"];

export default function DashboardPage() {
  const { data: headline } = useHeadline();
  const { data: kpis } = useKpis();
  const { data: volume } = useMentionVolume();
  const { data: feed } = useLiveFeed();
  const { data: platforms } = usePlatformBreakdown();
  const { data: trends } = useTrends();
  const incident = useCrises().data?.find((c) => c.status !== "resolved");
  const busiest = Math.max(1, ...(platforms ?? []).map((p) => p.mentions));

  return (
    <PageContainer>
      {headline ? (
        <PageHeading
          title={headline.title}
          description={headline.detail}
          actions={
            <>
              {incident && <Link href="/crisis" className="btn btn-main">Open the {incident.title.toLowerCase()} incident</Link>}
              {headline.tone === "critical"
                ? <Link href="/mentions?show=Negative" className="btn">Read negative posts</Link>
                : <Link href="/mentions" className="btn">Read the posts</Link>}
            </>
          }
        />
      ) : <Skeleton className="h-48" />}

      {volume
        ? <DayBars up="Positive posts" down="Negative posts" data={volume.map((d) => ({ label: d.date, up: Number(d.positive), down: Number(d.negative) }))} />
        : <Skeleton className="h-80" />}

      <Facts items={kpis && FACTS.map((id) => kpis.find((k) => k.id === id)!)} />

      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <Section title="Latest posts" action={<Link href="/mentions" className="link">All mentions</Link>}>
          {feed ? <ul className="border-t">{feed.map((p, i) => <PostRow key={i} post={p} />)}</ul> : <Skeleton className="h-80" />}
        </Section>
        <div className="space-y-9">
          <Section title="Where people are talking">
            {platforms ? platforms.map((p) => <Meter key={p.platform} label={p.platform} value={`${p.mentions}%`} width={(p.mentions / busiest) * 100} />) : <Skeleton className="h-60" />}
          </Section>
          <Section title="Hashtags">
            {trends ? (
              <ul className="border-t">
                {trends.map((t) => (
                  <li key={t.term} className="flex justify-between gap-4 border-b py-2.5">
                    <span className={cn("min-w-0 truncate font-medium", t.intent === "critical" && "text-bad")}>{t.term}</span>
                    <span className="shrink-0 text-muted">{t.vol} posts, {inWords(t.change)}</span>
                  </li>
                ))}
              </ul>
            ) : <Skeleton className="h-40" />}
          </Section>
        </div>
      </div>
    </PageContainer>
  );
}
