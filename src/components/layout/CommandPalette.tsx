"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUI } from "@/lib/store";
import { allNavItems } from "./nav";

export function CommandPalette() {
  const router = useRouter();
  const { paletteOpen, setPaletteOpen, togglePalette } = useUI();
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePalette();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePalette]);

  useEffect(() => {
    if (paletteOpen) { setQuery(""); ref.current?.showModal(); } else ref.current?.close();
  }, [paletteOpen]);

  const q = query.trim();
  const results = [
    ...allNavItems.filter((i) => i.label.toLowerCase().includes(q.toLowerCase())),
    ...(q ? [
      { href: `/mentions?q=${encodeURIComponent(q)}`, label: `Search mentions for “${q}”` },
      { href: `/assistant?q=${encodeURIComponent(q)}`, label: `Ask the data “${q}”` },
    ] : []),
  ];

  function go(href: string) {
    router.push(href);
    setPaletteOpen(false);
  }

  return (
    <dialog
      ref={ref}
      onClose={() => setPaletteOpen(false)}
      onClick={(e) => e.target === ref.current && setPaletteOpen(false)}
      aria-label="Search"
      className="mx-auto mt-[12vh] w-[560px] max-w-[92vw] rounded-xl bg-surface text-ink backdrop:bg-black/40"
    >
      <form onSubmit={(e) => { e.preventDefault(); if (results[0]) go(results[0].href); }} className="border-b p-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search" placeholder="Go to a page, search mentions or ask a question" className="input" />
      </form>
      <ul className="max-h-[50vh] overflow-y-auto p-2">
        {results.map((r) => (
          <li key={r.href}><button type="button" onClick={() => go(r.href)} className="min-h-11 w-full rounded-lg px-3 text-left hover:bg-canvas">{r.label}</button></li>
        ))}
      </ul>
    </dialog>
  );
}
