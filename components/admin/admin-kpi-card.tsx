import { cn } from "@/lib/utils";

type AdminKpiCardProps = {
  title: string;
  value: React.ReactNode;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

export function AdminKpiCard({
  title,
  value,
  description,
  icon,
  className,
  children,
}: AdminKpiCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {icon ? (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/20 text-foreground [&_svg]:size-6">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
        {value}
      </p>
      {description ? (
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          {description}
        </p>
      ) : null}
      {children}
    </div>
  );
}
