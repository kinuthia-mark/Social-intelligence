"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Search, Sun } from "lucide-react";
import { Tabs } from "@/components/ui/misc";
import { useUI, RANGE_LABELS } from "@/lib/store";
import type { DateRange } from "@/lib/types";

const RANGES = (Object.keys(RANGE_LABELS) as DateRange[]).map((value) => ({ value, label: RANGE_LABELS[value] }));
const WITH_RANGE = ["/dashboard", "/analytics", "/engagement"];
const iconBtn = "grid h-11 w-11 place-items-center rounded-lg text-muted hover:text-ink";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const { range, setRange, theme, toggleTheme, setPaletteOpen } = useUI();

  return (
    <>
      <header className="flex h-14 shrink-0 items-center border-b bg-canvas px-[18px] sm:px-10 lg:h-auto lg:border-0 lg:bg-transparent lg:pt-4">
        <Link href="/dashboard" className="text-[19px] font-bold tracking-[-0.02em] lg:hidden">socialNET</Link>
        <span className="hidden text-muted lg:block">Vela, all platforms</span>
        <div className="-mr-2.5 ml-auto flex items-center">
          <button type="button" onClick={() => setPaletteOpen(true)} className={`${iconBtn} lg:flex lg:w-auto lg:gap-2 lg:px-3`}>
            <Search className="h-[18px] w-[18px]" /><span className="sr-only lg:not-sr-only">Search</span>
            <kbd className="hidden rounded border px-1.5 font-sans text-[13px] lg:inline">Ctrl K</kbd>
          </button>
          <button type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"} className={iconBtn}>
            {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <button type="button" onClick={onMenu} className="min-h-11 px-2.5 font-semibold lg:hidden">Menu</button>
        </div>
      </header>
      {WITH_RANGE.includes(pathname) && <Tabs label="Date range" options={RANGES} value={range} onChange={setRange} className="px-[18px] pt-3 sm:px-10" />}
    </>
  );
}
