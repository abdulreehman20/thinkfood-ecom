import { AdminPageHeader } from "@/components/admin/admin-page-header";

type AdminPlaceholderProps = {
  title: string;
  description: string;
  message?: string;
};

export function AdminPlaceholder({
  title,
  description,
  message = "Complete this page after authentication.",
}: AdminPlaceholderProps) {
  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader title={title} description={description} />
      <div className="flex min-h-64 items-center justify-center rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-12 text-center">
        <p className="max-w-md text-sm font-medium text-muted-foreground sm:text-base">
          {message}
        </p>
      </div>
    </div>
  );
}
