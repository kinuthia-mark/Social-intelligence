import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh content-center justify-items-start gap-5 bg-surface px-6 sm:px-[12vw]">
      <h1>This page doesn’t exist.</h1>
      <p className="text-lg text-muted">The link may be old or mistyped.</p>
      <Link href="/dashboard" className="btn btn-main">Go to the overview</Link>
    </main>
  );
}
