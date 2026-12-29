import { cn } from "@/lib/utils";

export function PageContainer({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("w-full max-w-[1240px] space-y-9 px-[18px] pb-14 pt-6 sm:px-10", className)} {...props} />;
}

export function PageHeading({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div>
      <h1 className="max-w-[21em]">{title}</h1>
      {description && <p className="mt-2.5 max-w-[62ch] text-lg text-muted">{description}</p>}
      {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
