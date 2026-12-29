"use client";

import { useState } from "react";
import { PageContainer } from "@/components/layout/PageHeading";
import { Section } from "@/components/ui/Data";
import { Avatar } from "@/components/ui/Avatar";
import { Field, Skeleton, Switch, Tabs } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/Sheet";
import { LANDING_SCREENS, NOTIFICATION_PREFS, useUI, type Density } from "@/lib/store";
import { useMe, useUpdateMe } from "@/lib/queries";
import { ROLE_LABELS } from "@/lib/types";

export default function ProfilePage() {
  const { theme, setTheme, density, setDensity, landingScreen, setLandingScreen, notificationPrefs, setNotificationPref } = useUI();
  const { data: me } = useMe();
  const updateMe = useUpdateMe();
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "" });

  if (!me) return <PageContainer><Skeleton className="h-96" /></PageContainer>;

  function openEdit() {
    if (!me) return;
    setForm({ name: me.name, email: me.email });
    updateMe.reset();
    setEditOpen(true);
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    updateMe.mutate(form, { onSuccess: () => setEditOpen(false) });
  }

  return (
    <PageContainer className="max-w-[860px]">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar initials={me.initials} large />
        <div className="min-w-0 flex-1">
          <h1>{me.name}</h1>
          <p className="truncate text-lg text-muted">{ROLE_LABELS[me.role]}, {me.email}</p>
        </div>
        <button type="button" onClick={openEdit} className="btn">Edit profile</button>
      </div>

      <Section title="How it looks and opens">
        <ul className="border-t">
          <Pref label="Theme"><Tabs label="Theme" options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }] as const} value={theme} onChange={setTheme} /></Pref>
          <Pref label="First page after signing in">
            <select aria-label="First page after signing in" value={landingScreen} onChange={(e) => setLandingScreen(e.target.value)} className="input w-auto">
              {LANDING_SCREENS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </Pref>
          <Pref label="Size">
            <select aria-label="Size" value={density} onChange={(e) => setDensity(e.target.value as Density)} className="input w-auto">
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </Pref>
        </ul>
      </Section>

      <Section title="Tell me about">
        <ul className="border-t">
          {NOTIFICATION_PREFS.map((n) => (
            <Pref key={n.key} label={n.label} sub={n.sub}>
              <Switch label={n.label} checked={notificationPrefs[n.key] ?? false} onChange={(on) => setNotificationPref(n.key, on)} />
            </Pref>
          ))}
        </ul>
      </Section>

      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit profile">
        <form onSubmit={submit} className="space-y-4">
          <Field label="Full name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></Field>
          <Field label="Email"><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" /></Field>
          {updateMe.isError && <p role="alert" className="text-bad">{updateMe.error.message}</p>}
          <button type="submit" disabled={updateMe.isPending} className="btn btn-main w-full">Save changes</button>
        </form>
      </Sheet>
    </PageContainer>
  );
}

function Pref({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <li className="flex min-h-16 items-center justify-between gap-5 border-b py-2.5">
      <div><p className="font-medium">{label}</p>{sub && <p className="text-sm text-muted">{sub}</p>}</div>
      {children}
    </li>
  );
}
