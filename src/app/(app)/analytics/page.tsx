"use client";

import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { DayBars } from "@/components/charts/DayBars";
import { Facts, Section, SentimentText } from "@/components/ui/Data";
import { Skeleton } from "@/components/ui/misc";
import { useHashtags, useInfluencers, useKpis, useMentionVolume, usePlatformComparison, useSentimentBars } from "@/lib/queries";
import { cn, inWords } from "@/lib/utils";

const FACTS = ["mentions", "reach", "positive", "engagement"];
const th = "pb-2 pr-3 text-left text-sm font-normal text-muted last:pr-0";
const td = "border-t py-3 pr-3 align-top last:pr-0";

export default function AnalyticsPage() {
  const { data: kpis } = useKpis();
  const { data: volume } = useMentionVolume();
  const { data: weeks } = useSentimentBars();
  const { data: platforms } = usePlatformComparison();
  const { data: hashtags } = useHashtags();
  const { data: creators } = useInfluencers();

  const worst = weeks?.reduce((a, b) => (b.negative > a.negative ? b : a));
  const weeksAgo = weeks && worst ? weeks.length - 1 - weeks.indexOf(worst) : 0;
  const when = weeksAgo === 0 ? "This week" : weeksAgo === 1 ? "Last week" : `The week ${weeksAgo} weeks ago`;

  return (
    <PageContainer>
      {worst ? (
        <PageHeading
          title={worst.negative ? `${when} had the most negative posts in 14 weeks: ${worst.negative}%.` : "No negative posts in 14 weeks."}
          description="Switching between 7 and 30 days changes the totals and the daily chart."
        />
      ) : <Skeleton className="h-32" />}

      <Facts items={kpis && FACTS.map((id) => kpis.find((k) => k.id === id)!)} />

      <Section title="Mentions per day">
        {volume ? <DayBars plain up="All mentions" data={volume.map((d) => ({ label: d.date, up: Number(d.mentions) }))} height={200} /> : <Skeleton className="h-64" />}
      </Section>

      <Section title="Positive and negative share, last 14 weeks">
        {weeks ? <DayBars up="Positive, % of posts" down="Negative, % of posts" data={weeks.map((w, i) => ({ label: i === weeks.length - 1 ? "Now" : `Week ${i + 1}`, up: w.positive, down: w.negative }))} height={220} /> : <Skeleton className="h-64" />}
      </Section>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <Section title="Platforms, last 30 days">
          {platforms ? (
            <table className="w-full">
              <thead><tr><th className={th}>Platform</th><th className={cn(th, "text-right")}>Of mentions</th><th className={cn(th, "text-right")}>Of interactions</th></tr></thead>
              <tbody>
                {platforms.map((p) => (
                  <tr key={p.platform}><td className={cn(td, "font-medium")}>{p.platform}</td><td className={cn(td, "text-right")}>{p.mentions}%</td><td className={cn(td, "text-right")}>{p.engagement}%</td></tr>
                ))}
              </tbody>
            </table>
          ) : <Skeleton className="h-60" />}
        </Section>

        <Section title="Hashtags, last 30 days">
          {hashtags ? (
            <table className="w-full">
              <thead><tr><th className={th}>Hashtag</th><th className={cn(th, "text-right")}>Posts</th><th className={cn(th, "hidden text-right sm:table-cell")}>Reach</th><th className={cn(th, "text-right")}>This week</th></tr></thead>
              <tbody>
                {hashtags.map((h) => (
                  <tr key={h.tag}>
                    <td className={cn(td, "font-medium", h.intent === "critical" && "text-bad")}>{h.tag}</td>
                    <td className={cn(td, "text-right")}>{h.vol}</td>
                    <td className={cn(td, "hidden text-right sm:table-cell")}>{h.reach}</td>
                    <td className={cn(td, "text-right text-muted")}>{inWords(h.change)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <Skeleton className="h-60" />}
        </Section>
      </div>

      <Section title="Creators talking about Vela">
        {creators ? (
          <table className="w-full">
            <thead><tr><th className={th}>Creator</th><th className={cn(th, "hidden sm:table-cell")}>Platform</th><th className={cn(th, "text-right")}>Reach</th><th className={th + " pl-5"}>Tone</th><th className={cn(th, "hidden text-right sm:table-cell")}>Impact score</th></tr></thead>
            <tbody>
              {creators.map((c) => (
                <tr key={c.handle}>
                  <td className={td}><span className="block font-medium">{c.name}</span><span className="text-sm text-muted">{c.handle}</span></td>
                  <td className={cn(td, "hidden sm:table-cell")}>{c.platform}</td>
                  <td className={cn(td, "text-right")}>{c.reach}</td>
                  <td className={td + " pl-5"}><SentimentText value={c.sentiment} /></td>
                  <td className={cn(td, "hidden text-right font-semibold sm:table-cell")}>{c.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Skeleton className="h-60" />}
      </Section>
    </PageContainer>
  );
}
