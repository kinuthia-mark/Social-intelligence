import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="-m-2 shrink-0 p-2"
    >
      <span className={cn("relative block h-7 w-12 rounded-full transition-colors", checked ? "bg-ink" : "bg-line-strong")}>
        <span className={cn("absolute left-1 top-1 h-5 w-5 rounded-full bg-surface transition-transform", checked && "translate-x-5")} />
      </span>
    </button>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-bad">{error}</span>}
    </label>
  );
}

/** Text tabs: filters on Mentions, sections on Admin, the date range. */
export function Tabs<T extends string>({ label, options, value, onChange, className }: {
  label: string; options: readonly { value: T; label: string }[]; value: T; onChange: (v: T) => void; className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-x-5", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("min-h-10 border-b-2 pt-0.5", value === o.value ? "border-ink font-semibold text-ink" : "border-transparent text-muted hover:text-ink")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
