"use client";

import { btn, btnPrimary } from "./ui";

export default function ConfirmDialog({
  open, title, children, confirmLabel = "Ya", cancelLabel = "Tidak", pending, error, onConfirm, onCancel,
}: {
  open: boolean; title: string; children: React.ReactNode; confirmLabel?: string; cancelLabel?: string;
  pending?: boolean; error?: string; onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#07122a]/55 p-4" onClick={onCancel}>
      <div className="w-full max-w-md rounded-xl bg-surface p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-2 text-lg font-bold">{title}</h3>
        <div className="text-sm text-muted">{children}</div>
        {error && <p className="mt-3 rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">{error}</p>}
        <div className="mt-5 flex justify-end gap-2.5">
          <button className={btn} onClick={onCancel} disabled={pending}>{cancelLabel}</button>
          <button className={btnPrimary} onClick={onConfirm} disabled={pending}>
            {pending ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
