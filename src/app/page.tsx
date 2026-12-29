import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import overview from "../../docs/screenshots/dashboard.png";
import mentions from "../../docs/screenshots/mentions.png";
import crisis from "../../docs/screenshots/crisis.png";
import check from "../../docs/screenshots/post-analysis.png";

const PARTS: { title: string; text: string; shot: StaticImageData; alt: string }[] = [
  { title: "Read every post in one list.", text: "Filter by tone or urgency, assign a post to someone, and start from a suggested reply.", shot: mentions, alt: "The mentions list beside one open post and its suggested reply" },
  { title: "Handle a bad day together.", text: "An incident keeps its warning signs, its timeline, the people on it and the next steps on one page.", shot: crisis, alt: "The crisis page for a recall rumour, with a score of 68 out of 100" },
  { title: "Check a post before you react.", text: "Paste any text to see how it reads, which words are risky and what to do about it.", shot: check, alt: "A post being checked, shown as mostly negative" },
];

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-surface">
      <header className="mx-auto flex max-w-[1240px] items-center justify-between px-[18px] py-4 sm:px-10">
        <span className="text-[19px] font-bold tracking-[-0.02em]">socialNET</span>
        <Link href="/login" className="btn">Sign in</Link>
      </header>
      <main>
        <section className="mx-auto max-w-[1240px] px-[18px] pt-10 sm:px-10 sm:pt-16">
          <h1 className="max-w-[15em] text-[clamp(38px,6vw,68px)] leading-[1.03]">See what people say about your brand, and what changed.</h1>
          <p className="mt-5 max-w-[54ch] text-[19px] leading-[1.45] text-muted">socialNET reads posts from five platforms, works out how people feel, and opens with the one thing you need to know today.</p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link href="/dashboard" className="btn btn-main">Open the dashboard</Link>
            <Link href="/register" className="btn">Create an account</Link>
          </div>
        </section>
        <div className="mt-12 bg-canvas pt-8 sm:pt-14">
          <div className="mx-auto h-[300px] max-w-[1240px] overflow-hidden px-[18px] sm:h-[620px] sm:px-10">
            <Image src={overview} alt="The overview page: negative posts jumped, mostly about a recall rumour" priority sizes="(min-width: 1240px) 1160px, 200vw" className="w-[860px] max-w-none rounded-t-xl border sm:w-full sm:max-w-full" />
          </div>
        </div>
        <div className="mx-auto max-w-[1240px] space-y-16 px-[18px] py-16 sm:space-y-24 sm:px-10 sm:py-24">
          {PARTS.map((p) => (
            <section key={p.title} className="grid items-start gap-6 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
              <div>
                <h2 className="text-[clamp(26px,3vw,34px)] leading-[1.12] tracking-[-0.025em]">{p.title}</h2>
                <p className="mt-3 max-w-[40ch] text-lg text-muted">{p.text}</p>
              </div>
              <div className="h-[260px] overflow-hidden rounded-xl border sm:h-auto">
                <Image src={p.shot} alt={p.alt} sizes="(min-width: 1024px) 760px, 200vw" className="w-[720px] max-w-none sm:w-full sm:max-w-full" />
              </div>
            </section>
          ))}
        </div>
      </main>
      <footer className="border-t bg-canvas">
        <p className="mx-auto max-w-[1240px] px-[18px] py-8 text-muted sm:px-10">A portfolio project by Mark Kinuthia. Vela is a made-up drinks brand and its posts are generated, not collected from real people. <a href="https://github.com/kinuthia-mark/Social-intelligence" className="link text-ink">See the code</a></p>
      </footer>
    </div>
  );
}
