import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ambilLaporan } from "@/lib/laporan";
import { angka, tglSaja } from "@/lib/format";
import { Card, Empty, Table, btn, btnPrimary, field, label, td, th } from "@/components/ui";

export default async function LaporanPage({
  searchParams,
}: { searchParams: Promise<{ dari?: string; sampai?: string; jenis?: string }> }) {
  await requireOwner();
  const sp = await searchParams;
  const jenis = ["semua", "masuk", "keluar"].includes(sp.jenis ?? "") ? sp.jenis! : "semua";
  const supabase = await createClient();
  const { rows, error } = await ambilLaporan(supabase, { dari: sp.dari || undefined, sampai: sp.sampai || undefined, jenis });
  const unduh = new URLSearchParams({ jenis, ...(sp.dari ? { dari: sp.dari } : {}), ...(sp.sampai ? { sampai: sp.sampai } : {}) });

  return (
    <Card>
      <form action="/laporan" className="mb-4 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
        <div><label className={label}>Dari Tanggal</label><input type="date" name="dari" defaultValue={sp.dari ?? ""} className={field} /></div>
        <div><label className={label}>Sampai Tanggal</label><input type="date" name="sampai" defaultValue={sp.sampai ?? ""} className={field} /></div>
        <div>
          <label className={label}>Jenis</label>
          <select name="jenis" defaultValue={jenis} className={field}>
            <option value="semua">Semua</option><option value="masuk">Masuk</option><option value="keluar">Keluar</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button className={btnPrimary}>Tampilkan</button>
          <a href={`/laporan/export?${unduh.toString()}`} className={btn}>Ekspor</a>
        </div>
      </form>
      {error && <p className="mb-3 rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">Sebagian data gagal dimuat: {error}</p>}
      <Table>
        <thead>
          <tr>
            <th className={th}>Tanggal</th><th className={th}>Kode Transaksi</th><th className={th}>Barang</th>
            <th className={th}>Keterangan</th><th className={`${th} text-right`}>Masuk</th>
            <th className={`${th} text-right`}>Keluar</th><th className={th}>Petugas</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && <Empty cols={7}>Tidak ada transaksi pada filter ini.</Empty>}
          {rows.map((r, i) => (
            <tr key={i}>
              <td className={td}>{tglSaja(r.tanggal)}</td>
              <td className={`${td} font-medium`}>{r.kode}</td>
              <td className={td}>{r.barang}</td>
              <td className={td}>{r.keterangan}</td>
              <td className={`${td} text-right font-semibold text-ok`}>{r.masuk ? `+${angka(r.masuk)} ${r.satuan}` : ""}</td>
              <td className={`${td} text-right font-semibold text-bad`}>{r.keluar ? `-${angka(r.keluar)} ${r.satuan}` : ""}</td>
              <td className={td}>{r.petugas}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <p className="mt-3 text-xs text-muted">{rows.length} baris. Berkas ekspor berformat CSV. </p>
    </Card>
  );
}
