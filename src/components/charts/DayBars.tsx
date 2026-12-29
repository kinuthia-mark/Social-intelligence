import { cn } from "@/lib/utils";

export interface Bar { label: string; up: number; down?: number }

const fmt = (n: number) => (n >= 1000 ? new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n) : `${n}`);

/** Bars above a shared line, and optionally below it. Both halves use one
    scale, so a red bar as tall as a teal one means the same number of posts. */
export function DayBars({ data, up, down, height = 260, plain = false }: {
  data: Bar[]; up: string; down?: string; height?: number; plain?: boolean;
}) {
  const maxUp = Math.max(1, ...data.map((d) => d.up));
  const maxDown = down ? Math.max(1, ...data.map((d) => d.down ?? 0)) : 0;
  const px = (n: number) => (n / (maxUp + maxDown)) * height;
  const crowded = data.length > 10;
  const every = Math.ceil(data.length / 6);
  const last = data[data.length - 1];

  return (
    <figure>
      <figcaption className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium">
        <span className="flex items-center gap-2"><i className={cn("h-3 w-3 rounded-[3px]", plain ? "bg-ink" : "bg-good")} />{up}</span>
        {down && <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-[3px] bg-bad" />{down}</span>}
      </figcaption>
      <div
        role="img"
        aria-label={last ? `${up}${down ? ` and ${down.toLowerCase()}` : ""} from ${data[0].label} to ${last.label}. Latest: ${last.up}${down ? ` and ${last.down}` : ""}.` : up}
        className={cn("mt-3 flex", crowded ? "gap-[3px]" : "gap-2 sm:gap-6 lg:gap-9")}
      >
        {data.map((d, i) => (
          <div key={d.label} title={`${d.label}: ${d.up.toLocaleString()} ${up.toLowerCase()}${down ? `, ${d.down?.toLocaleString()} ${down.toLowerCase()}` : ""}`} className="flex min-w-0 flex-1 flex-col text-center text-sm text-muted">
            <div className="flex flex-col justify-end" style={{ height: px(maxUp) + (crowded ? 0 : 24) }}>
              {!crowded && <span className="leading-6">{fmt(d.up)}</span>}
              <div className={cn("shrink-0 rounded-[4px]", plain ? "bg-ink" : "bg-good")} style={{ height: px(d.up) }} />
            </div>
            {down && (
              <div className="mt-[3px]" style={{ height: px(maxDown) + (crowded ? 0 : 24) }}>
                <div className="rounded-[4px] bg-bad" style={{ height: px(d.down ?? 0) }} />
                {!crowded && <span className="font-semibold leading-6 text-bad">{d.down}</span>}
              </div>
            )}
            <span className="mt-1 flex h-6 justify-center whitespace-nowrap">{crowded ? ((data.length - 1 - i) % every === 0 ? d.label : "") : <><span className="hidden sm:inline">{d.label}</span><span className="sm:hidden">{d.label.split(" ").pop()}</span></>}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
