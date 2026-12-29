import { cn } from "@/lib/utils";

export function Avatar({ initials, large = false }: { initials: string; large?: boolean }) {
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full border border-line-strong bg-canvas font-semibold text-ink", large ? "h-14 w-14 text-lg" : "h-9 w-9 text-[13px]")}>
      {initials}
    </span>
  );
}
