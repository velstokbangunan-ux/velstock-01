"use client";

import { useState, useTransition } from "react";
import { hapusBarangSupplier, tambahBarangSupplier } from "./actions";
import { Empty, Table, btn, btnPrimary, field, td, th } from "@/components/ui";

type B = { id: number; nama: string };

export default function BarangSupplier({
  supplierId, tersedia, terhubung,
}: { supplierId: number; tersedia: B[]; terhubung: B[] }) {
  const [pilih, setPilih] = useState("");
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  function tambah() {
    start(async () => {
      const r = await tambahBarangSupplier(supplierId, Number(pilih || tersedia[0]?.id || 0));
      setError(r && r.error ? r.error : undefined);
      setPilih("");
    });
  }
  function hapus(id: number) {
    start(async () => {
      const r = await hapusBarangSupplier(supplierId, id);
      setError(r && r.error ? r.error : undefined);
    });
  }

  return (
    <>
      <div className="mb-3.5 flex gap-2">
        <select value={pilih} onChange={(e) => setPilih(e.target.value)} className={`${field} min-w-0 flex-1 truncate`} disabled={tersedia.length === 0}>
          {tersedia.length === 0 && <option>Semua barang aktif sudah terdaftar</option>}
          {tersedia.map((b) => <option key={b.id} value={b.id}>{b.nama}</option>)}
        </select>
        <button className={`${btnPrimary} shrink-0`} onClick={tambah} disabled={pending || tersedia.length === 0}>Tambah</button>
      </div>
      {error && <p className="mb-3 rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">{error}</p>}
      <Table compact>
        <thead><tr><th className={th}>Barang</th><th className={th}>Aksi</th></tr></thead>
        <tbody>
          {terhubung.length === 0 && <Empty cols={2}>Belum ada barang.</Empty>}
          {terhubung.map((b) => (
            <tr key={b.id}>
              <td className={td}>{b.nama}</td>
              <td className={td}><button className={`${btn} !px-3 !py-1 text-xs`} disabled={pending} onClick={() => hapus(b.id)}>Hapus</button></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
