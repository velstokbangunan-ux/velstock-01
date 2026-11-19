"use client";

import { useState, useTransition } from "react";
import { tambahBarang } from "./actions";
import { btn, btnPrimary, field, label } from "@/components/ui";

type Opsi = { id: number; nama: string };

export default function TambahBarang({ kategori, satuan, rak }: { kategori: Opsi[]; satuan: Opsi[]; rak: Opsi[] }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await tambahBarang(fd);
      if (r && r.error) setError(r.error);
      else { setOpen(false); setError(undefined); }
    });
  }

  const select = (name: string, list: Opsi[]) => (
    <select name={name} required defaultValue="" className={field}>
      <option value="" disabled>Pilih...</option>
      {list.map((o) => <option key={o.id} value={o.id}>{o.nama}</option>)}
    </select>
  );

  return (
    <>
      <button className={btnPrimary} onClick={() => setOpen(true)}>Tambah</button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#07122a]/55 p-4" onClick={() => setOpen(false)}>
          <form onSubmit={onSubmit} onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-xl bg-surface p-6">
            <h3 className="mb-4 text-lg font-bold">Tambah Data Barang</h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div><label className={label}>Kode</label><input name="kode" required className={field} /></div>
              <div><label className={label}>Harga Beli</label><input name="harga_beli" type="number" min="0" required className={field} /></div>
              <div><label className={label}>Nama Barang</label><input name="nama" required className={field} /></div>
              <div><label className={label}>Harga Jual</label><input name="harga_jual" type="number" min="0" required className={field} /></div>
              <div><label className={label}>Kategori</label>{select("id_kategori", kategori)}</div>
              <div><label className={label}>Lokasi Rak</label>{select("id_rak", rak)}</div>
              <div><label className={label}>Satuan</label>{select("id_satuan", satuan)}</div>
              <div>
                <label className={label}>Status</label>
                <select name="aktif" defaultValue="true" className={field}>
                  <option value="true">Aktif</option><option value="false">Nonaktif</option>
                </select>
              </div>
              <div><label className={label}>Stok Awal</label><input name="stok_awal" type="number" min="0" defaultValue={0} className={field} /></div>
              <div><label className={label}>Stok Minimum</label><input name="stok_minimum" type="number" min="0" defaultValue={0} className={field} /></div>
            </div>
            {error && <p role="alert" className="mt-3 rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">{error}</p>}
            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" className={btn} onClick={() => setOpen(false)} disabled={pending}>Batal</button>
              <button type="submit" className={btnPrimary} disabled={pending}>{pending ? "Menyimpan..." : "Simpan"}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
