"use client";

import { useState } from "react";
import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { Section } from "@/components/ui/Data";
import { Avatar } from "@/components/ui/Avatar";
import { Field, Skeleton, Tabs } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/Sheet";
import { useAuditLogs, useIntegrations, useInviteTeamMember, useTeam, useUpdateIntegration } from "@/lib/queries";
import { downloadCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";
import { ROLE_LABELS, type Integration, type Role } from "@/lib/types";

const TABS = [{ value: "users", label: "People" }, { value: "integrations", label: "Platforms" }, { value: "audit", label: "Activity log" }] as const;
type Tab = (typeof TABS)[number]["value"];
const STATUS: Record<Integration["status"], { label: string; button: string }> = {
  connected: { label: "Connected", button: "Manage" },
  error: { label: "Needs attention", button: "Reconnect" },
  disconnected: { label: "Not connected", button: "Connect" },
};
const EMPTY = { name: "", email: "", role: "analyst" as Role };

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("users");
  const { data: team } = useTeam();
  const { data: integrations } = useIntegrations();
  const { data: audit } = useAuditLogs();
  const inviteMutation = useInviteTeamMember();
  const updateIntegration = useUpdateIntegration();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState(EMPTY);
  const [managing, setManaging] = useState<Integration | null>(null);

  function submitInvite(e: React.FormEvent) {
    e.preventDefault();
    inviteMutation.mutate(invite, { onSuccess: () => { setInvite(EMPTY); setInviteOpen(false); } });
  }
  function disconnect(i: Integration) {
    updateIntegration.mutate({ id: i.id, patch: { status: "disconnected", detail: "Connect to track mentions" } });
    setManaging(null);
  }

  return (
    <PageContainer>
      <div className="space-y-4">
        <PageHeading title="Admin" />
        <Tabs label="Admin sections" options={TABS} value={tab} onChange={setTab} />
      </div>

      {tab === "users" && (
        <Section title={team ? `${team.length} people` : "People"} action={<button type="button" onClick={() => setInviteOpen(true)} className="btn btn-main">Invite someone</button>}>
          {team ? (
            <ul className="border-t">
              {team.map((u) => (
                <li key={u.id} className="grid grid-cols-[36px_1fr_auto] items-center gap-x-3 border-b py-3.5 sm:grid-cols-[36px_1.5fr_1fr_auto]">
                  <Avatar initials={u.initials} />
                  <div className="min-w-0"><p className="truncate font-semibold">{u.name}</p><p className="truncate text-muted">{u.email}</p><p className="text-sm text-muted sm:hidden">{ROLE_LABELS[u.role]}</p></div>
                  <span className="hidden sm:block">{ROLE_LABELS[u.role]}</span>
                  <span className={cn("text-right capitalize", u.status === "suspended" ? "text-bad" : "text-muted")}>{u.status}</span>
                </li>
              ))}
            </ul>
          ) : <Skeleton className="h-72" />}
        </Section>
      )}

      {tab === "integrations" && (
        <Section title="Platforms Vela is tracked on">
          {integrations ? (
            <ul className="border-t">
              {integrations.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-5 border-b py-3.5">
                  <div className="min-w-0">
                    <p className="font-semibold">{i.name}</p>
                    <p className="text-muted"><span className={cn(i.status === "error" && "font-semibold text-bad")}>{STATUS[i.status].label}</span>, {[i.account, i.detail].filter((t) => t && t !== "—").join(", ")}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`${STATUS[i.status].button} ${i.name}`}
                    onClick={() => i.status === "connected" ? setManaging(i) : updateIntegration.mutate({ id: i.id, patch: { status: "connected", detail: "connected just now" } })}
                    disabled={updateIntegration.isPending}
                    className="btn shrink-0"
                  >
                    {STATUS[i.status].button}
                  </button>
                </li>
              ))}
            </ul>
          ) : <Skeleton className="h-72" />}
        </Section>
      )}

      {tab === "audit" && (
        <Section title="Activity log" action={<button type="button" disabled={!audit?.length} onClick={() => downloadCsv("audit-log", (audit ?? []).map((l) => ({ who: l.who, action: l.action, target: l.target, category: l.category, time: l.time })))} className="btn">Export CSV</button>}>
          {audit ? (
            <ul className="border-t">
              {audit.map((l) => (
                <li key={l.id} className="flex justify-between gap-5 border-b py-3.5">
                  <p><span className="font-semibold">{l.who}</span> {l.action}: {l.target}</p>
                  <span className="shrink-0 text-muted">{l.time}</span>
                </li>
              ))}
            </ul>
          ) : <Skeleton className="h-72" />}
        </Section>
      )}

      <Sheet open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite someone">
        <form onSubmit={submitInvite} className="space-y-4">
          <Field label="Full name"><input required value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} className="input" /></Field>
          <Field label="Work email"><input required type="email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} className="input" /></Field>
          <Field label="Role">
            <select value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value as Role })} className="input">
              {(Object.keys(ROLE_LABELS) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
            </select>
          </Field>
          {inviteMutation.isError && <p role="alert" className="text-bad">{inviteMutation.error.message}</p>}
          <button type="submit" disabled={inviteMutation.isPending} className="btn btn-main w-full">Add to the team as invited</button>
        </form>
      </Sheet>

      <Sheet open={!!managing} onClose={() => setManaging(null)} title={managing?.name ?? ""}>
        {managing && (
          <>
            <p>{managing.account}, {managing.detail}</p>
            <button type="button" onClick={() => disconnect(managing)} className="btn btn-bad">Disconnect</button>
          </>
        )}
      </Sheet>
    </PageContainer>
  );
}
