"use client";

import { useState } from "react";
import { PageContainer, PageHeading } from "@/components/layout/PageHeading";
import { Section } from "@/components/ui/Data";
import { Field, Skeleton, Switch } from "@/components/ui/misc";
import { useAddScheduledReport, useGenerateReport, useReportTypes, useReports, useScheduledReports, useUpdateScheduledReport } from "@/lib/queries";
import { reportDownloadUrl } from "@/lib/api";

const EMPTY = { name: "", freq: "", recipients: "" };

export default function ReportsPage() {
  const { data: reports } = useReports();
  const { data: types } = useReportTypes();
  const { data: scheduled } = useScheduledReports();
  const generate = useGenerateReport();
  const addSchedule = useAddScheduledReport();
  const updateSchedule = useUpdateScheduledReport();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    addSchedule.mutate(form, { onSuccess: () => { setForm(EMPTY); setOpen(false); } });
  }
  const bind = (key: keyof typeof EMPTY) => ({ value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value })), className: "input" });

  return (
    <PageContainer>
      <PageHeading title="Reports" description="Make one now, download an earlier one, or have it made on a schedule." />

      <Section title="Make a report">
        {types ? (
          <ul className="border-t">
            {types.map((t) => (
              <li key={t.title} className="flex items-center justify-between gap-5 border-b py-3.5">
                <div className="min-w-0"><p className="font-semibold">{t.title}</p><p className="text-muted">{t.desc}</p></div>
                <button type="button" aria-label={`Make ${t.title}`} onClick={() => generate.mutate({ title: t.title, type: t.type, period: "On demand" })} disabled={generate.isPending} className="btn shrink-0">Make</button>
              </li>
            ))}
          </ul>
        ) : <Skeleton className="h-60" />}
        <p role="status" className="mt-3 text-good">{generate.isSuccess && `${generate.data.title} is ready in the list below.`}</p>
      </Section>

      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
        <Section title="Finished reports">
          {reports ? (
            <ul className="border-t">
              {reports.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-5 border-b py-3.5">
                  <div className="min-w-0">
                    <p className="font-semibold">{r.title}</p>
                    <p className="text-sm text-muted">{r.period}{r.status === "ready" && `, made ${r.generated}`}</p>
                  </div>
                  {r.status === "ready"
                    ? <a href={reportDownloadUrl(r.id)} aria-label={`Download ${r.title} as PDF`} className="link shrink-0">Download PDF</a>
                    : <span className="shrink-0 text-muted">Being made</span>}
                </li>
              ))}
            </ul>
          ) : <Skeleton className="h-72" />}
        </Section>

        <Section title="Scheduled" action={<button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="link">{open ? "Cancel" : "Add a schedule"}</button>}>
          {open && (
            <form onSubmit={submit} className="panel mb-4 space-y-3">
              <Field label="Report name"><input required {...bind("name")} /></Field>
              <Field label="How often"><input required placeholder="Weekly, Monday, 8:00 AM" {...bind("freq")} /></Field>
              <Field label="Who gets it"><input required {...bind("recipients")} /></Field>
              <button type="submit" disabled={addSchedule.isPending} className="btn btn-main">Add schedule</button>
            </form>
          )}
          {scheduled ? (
            <ul className="border-t">
              {scheduled.map((s) => (
                <li key={s.id} className="flex items-center gap-4 border-b py-3.5">
                  <div className="min-w-0 flex-1"><p className="font-semibold">{s.name}</p><p>{s.freq}</p>{s.recipients && <p className="text-sm text-muted">To {s.recipients}</p>}</div>
                  <Switch label={s.name} checked={s.on} onChange={(on) => updateSchedule.mutate({ id: s.id, patch: { on } })} />
                </li>
              ))}
            </ul>
          ) : <Skeleton className="h-60" />}
        </Section>
      </div>
    </PageContainer>
  );
}
