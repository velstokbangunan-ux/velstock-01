"use client";

import { useState, useTransition } from "react";
import { hapusMaster, tambahMaster, ubahMaster } from "./actions";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Empty, Table, btn, btnPrimary, field, td, th } from "@/components/ui";

type Jenis = "kategori" | "satuan" | "rak";
type Item = { id: number; nama: string };

export default function MasterCard({ judul, jenis, items }: { judul: string; jenis: Jenis; items: Item[] }) {
  const [baru, setBaru] = useState("");
  const [edit, setEdit] = useState<Item | null>(null);
  const [namaEdit, setNamaEdit] = useState("");
  const [hapus, setHapus] = useState<Item | null>(null);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const jalan = (fn: () => Promise<{ error?: string } | void>, selesai: () => void) =>
    start(async () => {
      const r = await fn();
      if (r && r.error) setError(r.error);
      else { setError(undefined); selesai(); }
    });

  return (
    <section className="min-w-0 rounded-xl border border-line bg-surface p-5">
      <h2 className="mb-3.5 text-[15px] font-bold">{judul}</h2>
      <div className="mb-3.5 flex gap-2">
        <input value={baru} onChange={(e) => setBaru(e.target.value)} placeholder={`Nama ${judul}`} className={field}
          onKeyDown={(e) => { if (e.key === "Enter") jalan(() => tambahMaster(jenis, baru), () => setBaru("")); }} />
        <button className={btnPrimary} disabled={pending} onClick={() => jalan(() => tambahMaster(jenis, baru), () => setBaru(""))}>Simpan</button>
      </div>
      {error && !edit && !hapus && <p className="mb-3 rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">{error}</p>}
      <Table compact>
        <thead><tr><th className={th}>Nama {judul}</th><th className={th}>Aksi</th></tr></thead>
        <tbody>
          {items.length === 0 && <Empty cols={2}>Belum ada data.</Empty>}
          {items.map((it) => (
            <tr key={it.id}>
              <td className={td}>{it.nama}</td>
              <td className={td}>
                <div className="flex gap-2">
                  <button className={`${btn} !px-3 !py-1 text-xs`} onClick={() => { setEdit(it); setNamaEdit(it.nama); setError(undefined); }}>Edit</button>
                  <button className={`${btn} !px-3 !py-1 text-xs`} onClick={() => { setHapus(it); setError(undefined); }}>Hapus</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <ConfirmDialog open={!!edit} title={`Edit ${judul}`} confirmLabel="Simpan" cancelLabel="Batal" pending={pending} error={error}
        onCancel={() => { setEdit(null); setError(undefined); }}
        onConfirm={() => edit && jalan(() => ubahMaster(jenis, edit.id, namaEdit), () => setEdit(null))}>
        <input value={namaEdit} onChange={(e) => setNamaEdit(e.target.value)} className={field} autoFocus />
      </ConfirmDialog>

      <ConfirmDialog open={!!hapus} title={`Hapus ${judul}?`} confirmLabel="Ya, hapus" pending={pending} error={error}
        onCancel={() => { setHapus(null); setError(undefined); }}
        onConfirm={() => hapus && jalan(() => hapusMaster(jenis, hapus.id), () => setHapus(null))}>
        Anda akan menghapus <b className="text-ink">{hapus?.nama}</b>.
      </ConfirmDialog>
    </section>
  );
}
