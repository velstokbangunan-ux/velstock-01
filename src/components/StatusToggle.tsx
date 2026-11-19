"use client";

import { useState, useTransition } from "react";
import ConfirmDialog from "./ConfirmDialog";

/**
 * Tombol status Aktif (hijau) / Nonaktif (merah) dengan dialog konfirmasi.
 * Dipakai ulang untuk barang, user, dan supplier. onToggle menerima status baru.
 */
export default function StatusToggle({
  aktif, kind, name, note, canEdit = true, onToggle,
}: {
  aktif: boolean; kind: string; name: string; note?: string; canEdit?: boolean;
  onToggle: (next: boolean) => Promise<{ error?: string } | void>;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const tone = aktif ? "bg-ok-bg text-ok" : "bg-bad-bg text-bad";
  const base = `rounded-full px-3.5 py-0.5 text-xs font-semibold ${tone}`;

  if (!canEdit) return <span className={base}>{aktif ? "Aktif" : "Nonaktif"}</span>;

  function confirm() {
    start(async () => {
      const r = await onToggle(!aktif);
      if (r && r.error) setError(r.error);
      else { setOpen(false); setError(undefined); }
    });
  }

  return (
    <>
      <button type="button" className={`${base} cursor-pointer hover:opacity-80`} onClick={() => setOpen(true)}>
        {aktif ? "Aktif" : "Nonaktif"}
      </button>
      <ConfirmDialog
        open={open}
        title={aktif ? `Nonaktifkan ${kind}?` : `Aktifkan ${kind}?`}
        pending={pending} error={error} confirmLabel={aktif ? "Ya, nonaktifkan" : "Ya, aktifkan"}
        onConfirm={confirm} onCancel={() => { setOpen(false); setError(undefined); }}
      >
        {aktif ? <>Anda akan menonaktifkan <b className="text-ink">{name}</b>. {note}</> : <>Aktifkan kembali <b className="text-ink">{name}</b>?</>}
      </ConfirmDialog>
    </>
  );
}
