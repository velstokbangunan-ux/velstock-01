"use client";

import { useState, useTransition } from "react";
import { simpanSupplier } from "./actions";
import { btn, btnPrimary, field, label } from "@/components/ui";

type S = { id: number; nama: string; kontak: string | null; telepon: string | null; aktif: boolean };

export default function SupplierForm({ supplier }: { supplier?: S }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    start(async () => {
      const r = await simpanSupplier({
        id: supplier?.id, nama: String(f.get("nama")), kontak: String(f.get("kontak")),
        telepon: String(f.get("telepon")), aktif: f.get("aktif") === "true",
      });
      if (r && r.error) setError(r.error);
      else { setOpen(false); setError(undefined); }
    });
  }

  return (
    <>
      <button className={supplier ? `${btn} !px-3 !py-1 text-xs` : btnPrimary} onClick={() => setOpen(true)}>
        {supplier ? "Edit" : "Tambah"}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#07122a]/55 p-4" onClick={() => setOpen(false)}>
          <form onSubmit={onSubmit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-xl bg-surface p-6">
            <h3 className="mb-4 text-lg font-bold">{supplier ? "Edit Supplier" : "Tambah Supplier"}</h3>
            <div className="space-y-3">
              <div><label className={label}>Nama</label><input name="nama" required defaultValue={supplier?.nama} className={field} /></div>
              <div><label className={label}>Kontak</label><input name="kontak" defaultValue={supplier?.kontak ?? ""} className={field} /></div>
              <div><label className={label}>Telepon</label><input name="telepon" defaultValue={supplier?.telepon ?? ""} className={field} /></div>
              <div>
                <label className={label}>Status</label>
                <select name="aktif" defaultValue={String(supplier?.aktif ?? true)} className={field}>
                  <option value="true">Aktif</option><option value="false">Non Aktif</option>
                </select>
              </div>
            </div>
            {error && <p role="alert" className="mt-3 rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">{error}</p>}
            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" className={btn} disabled={pending} onClick={() => setOpen(false)}>Batal</button>
              <button type="submit" className={btnPrimary} disabled={pending}>{pending ? "Menyimpan..." : "Simpan"}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
