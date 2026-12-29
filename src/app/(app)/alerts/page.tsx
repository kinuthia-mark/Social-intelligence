"use client";

import { useState } from "react";
import Link from "next/link";
import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { Section } from "@/components/ui/Data";
import { Field, Skeleton, Switch } from "@/components/ui/misc";
import { useAddAlertRule, useAlertRules, useAlerts, useUpdateAlertRule } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { Alert } from "@/lib/types";

const WHERE: Record<Alert["type"], { href: string; label: string }> = {
  crisis: { href: "/crisis", label: "Open the incident" },
  sentiment: { href: "/mentions?show=Negative", label: "Read negative posts" },
  unanswered: { href: "/mentions?show=Unassigned", label: "See unassigned posts" },
  viral: { href: "/engagement", label: "See top posts" },
  influencer: { href: "/analytics", label: "See creators" },
  spike: { href: "/analytics", label: "See mention volume" },
};
const EMPTY = { name: "", condition: "", channels: "" };

export default function AlertsPage() {
  const { data: alerts } = useAlerts();
  const { data: rules } = useAlertRules();
  const addRule = useAddAlertRule();
  const updateRule = useUpdateAlertRule();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const active = alerts?.filter((a) => a.status === "active").length ?? 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    addRule.mutate(form, { onSuccess: () => { setForm(EMPTY); setOpen(false); } });
  }
  const bind = (key: keyof typeof EMPTY) => ({ value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value })), className: "input" });

  return (
    <PageContainer>
      {alerts ? <PageHeading title={active ? `${active} alert${active === 1 ? " needs" : "s need"} attention.` : "No alerts need attention."} /> : <Skeleton className="h-12" />}
      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <Section title="Alerts">
          {alerts ? (
            <ul className="border-t">
              {alerts.map((a) => (
                <li key={a.id} className="relative border-b py-4 pl-4">
                  <span className={cn("absolute inset-y-4 left-0 w-1 rounded-full", a.severity === "critical" && a.status !== "resolved" ? "bg-bad" : "bg-line-strong")} />
                  <p className="text-lg font-semibold">{a.title}</p>
                  <p>{a.description}</p>
                  <div className="mt-1.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-sm text-muted"><span className={cn("capitalize", a.severity === "critical" && a.status !== "resolved" && "font-semibold text-bad")}>{a.severity}</span>, {a.status}, {a.time}</span>
                    <Link href={WHERE[a.type].href} className="link">{WHERE[a.type].label}</Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Skeleton className="h-96" />}
        </Section>

        <Section title="Rules" action={<button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="link">{open ? "Cancel" : "Add a rule"}</button>}>
          {open && (
            <form onSubmit={submit} className="panel mb-4 space-y-3">
              <Field label="Name"><input required {...bind("name")} /></Field>
              <Field label="Alert me when"><input required placeholder="Mentions +100% in 1h" {...bind("condition")} /></Field>
              <Field label="Tell me by"><input required placeholder="In-app, Email" {...bind("channels")} /></Field>
              <button type="submit" disabled={addRule.isPending} className="btn btn-main">Add rule</button>
            </form>
          )}
          {rules ? (
            <ul className="border-t">
              {rules.map((r) => (
                <li key={r.id} className="flex items-center gap-4 border-b py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{r.name}</p>
                    <p>{r.condition}</p>
                    <p className="text-sm text-muted">{r.channels}</p>
                  </div>
                  <Switch label={r.name} checked={r.on} onChange={(on) => updateRule.mutate({ id: r.id, patch: { on } })} />
                </li>
              ))}
            </ul>
          ) : <Skeleton className="h-60" />}
        </Section>
      </div>
    </PageContainer>
  );
}
