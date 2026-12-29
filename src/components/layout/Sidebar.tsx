"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { navGroups } from "./nav";
import { useUI } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useAlerts, useCrises, useMe } from "@/lib/queries";

function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const landingScreen = useUI((s) => s.landingScreen);
  const { data: me } = useMe();
  const openIncidents = useCrises().data?.filter((c) => c.status !== "resolved").length;
  const activeAlerts = useAlerts().data?.filter((a) => a.status === "active").length;
  const counts: Record<string, string | undefined> = {
    "/crisis": openIncidents ? `${openIncidents} open` : undefined,
    "/alerts": activeAlerts ? `${activeAlerts}` : undefined,
  };

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const item = "flex min-h-10 items-center justify-between rounded-lg px-2.5 font-medium";
  return (
    <div className="flex min-h-full flex-col">
      <Link href={landingScreen} className="px-2.5 pb-5 text-[19px] font-bold tracking-[-0.02em]">socialNET</Link>
      <nav aria-label="Main" className="space-y-5">
        {navGroups.map((group, i) => (
          <ul key={i} className="space-y-0.5">
            {group.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <li key={href}>
                  <Link href={href} aria-current={active ? "page" : undefined} className={cn(item, active ? "bg-ink text-on-ink" : "text-muted hover:text-ink")}>
                    {label}
                    {counts[href] && <span className={cn("font-semibold", active ? "text-on-ink" : "text-bad")}>{counts[href]}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
      </nav>
      <div className="mt-auto pt-8">
        <Link href="/profile" aria-current={pathname === "/profile" ? "page" : undefined} className={cn(item, pathname === "/profile" ? "bg-ink text-on-ink" : "text-ink")}>{me?.name ?? "Profile"}</Link>
        <button type="button" onClick={signOut} className={cn(item, "w-full text-muted hover:text-ink")}>Sign out</button>
      </div>
    </div>
  );
}

export function Sidebar({ mobileOpen, onMobileClose }: { mobileOpen: boolean; onMobileClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (mobileOpen) ref.current?.showModal();
    else ref.current?.close();
  }, [mobileOpen]);

  // Close the phone menu once a link has changed the page.
  useEffect(() => { onMobileClose(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-[208px] shrink-0 overflow-y-auto px-3.5 pb-4 pt-[22px] lg:block"><Nav /></aside>
      <dialog ref={ref} onClose={onMobileClose} onClick={(e) => e.target === ref.current && onMobileClose()} aria-label="Menu" className="m-0 h-dvh max-h-none w-[280px] bg-canvas text-ink backdrop:bg-black/40">
        <div className="relative min-h-full px-4 pb-5 pt-5">
          <button type="button" onClick={onMobileClose} className="absolute right-4 top-3 min-h-11 px-2 font-semibold">Close</button>
          <Nav />
        </div>
      </dialog>
    </>
  );
}
