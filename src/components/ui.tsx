export const th =
  "bg-head px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide whitespace-nowrap text-muted";
export const td = "border-b border-line px-3 py-2.5 align-middle";
export const btn =
  "inline-flex items-center justify-center rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-semibold hover:bg-soft disabled:opacity-50 disabled:cursor-not-allowed";
export const btnPrimary =
  "inline-flex items-center justify-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-60";
export const field =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-soft";
export const fieldAuto =
  "w-full rounded-lg border border-line bg-head px-3 py-2 text-sm font-medium text-ink outline-none cursor-default disabled:opacity-100 disabled:text-ink disabled:[-webkit-text-fill-color:var(--ink)]";
export const label = "mb-1 block text-xs font-semibold text-muted";

export function Card({
  title, action, children,
}: { title?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mb-5 min-w-0 rounded-xl border border-line bg-surface p-5">
      {(title || action) && (
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-[15px] font-bold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Table({ children, compact = false }: { children: React.ReactNode; compact?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${compact ? "" : "min-w-[560px]"} border-collapse text-[13px] [&_tbody_tr:nth-child(even)]:bg-head/40`}>
        {children}
      </table>
    </div>
  );
}

export function Empty({ cols, children }: { cols: number; children: React.ReactNode }) {
  return (
    <tr><td colSpan={cols} className={`${td} text-muted`}>{children}</td></tr>
  );
}
