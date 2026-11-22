"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { btn, btnPrimary, field, fieldAuto, label } from "./ui";
import { angka, rupiah } from "@/lib/format";

export type BarangOpt = { id: number; nama: string; satuan: string; stok: number; aktif: boolean; harga: number | null };
export type SupplierOpt = { id: number; nama: string; aktif: boolean; barangIds: number[] };
export type Initial = {
  kode: string; tanggal: string; supplierId?: number; alasan?: string; ref: string;
  lines: { id: number; jumlah: number; harga: number | null }[];
};
type Payload = { tanggal: string; pihak: string; ref: string; lines: { id_barang: number; jumlah: number }[] };
type Line = { id: number; jumlah: string };

export default function TransaksiForm({
  tipe, barang, suppliers, initial, hariIni, lihatHarga, backHref, onSave,
}: {
  tipe: "masuk" | "keluar"; barang: BarangOpt[]; suppliers: SupplierOpt[]; initial?: Initial;
  hariIni: string; lihatHarga: boolean; backHref: string;
  onSave: (p: Payload) => Promise<{ error?: string } | void>;
}) {
  const router = useRouter();
  const masuk = tipe === "masuk";
  const edit = !!initial;
  const initIds = new Set(initial?.lines.map((l) => l.id) ?? []);

  const pilihan = (excl: number[], sup: string) => {
    const s = suppliers.find((x) => String(x.id) === sup);
    const supSama = !masuk || String(initial?.supplierId) === sup;
    return barang.filter(
      (b) => !excl.includes(b.id) &&
        ((edit && supSama && initIds.has(b.id)) || (b.aktif && (!masuk || !!s?.barangIds.includes(b.id))))
    );
  };

  const pihakAwal = initial
    ? masuk ? String(initial.supplierId) : String(initial.alasan)
    : masuk ? String(suppliers.find((s) => s.aktif)?.id ?? "") : "penjualan";

  const [tanggal, setTanggal] = useState(initial?.tanggal ?? hariIni);
  const [pihak, setPihak] = useState(pihakAwal);
  const [ref, setRef] = useState(initial?.ref ?? "");
  const [lines, setLines] = useState<Line[]>(() => {
    if (initial) return initial.lines.map((l) => ({ id: l.id, jumlah: String(l.jumlah) }));
    const f = pilihan([], pihakAwal)[0];
    return f ? [{ id: f.id, jumlah: "" }] : [];
  });
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const info = (id: number) => barang.find((b) => b.id === id);
  const awal = (id: number) => initial?.lines.find((l) => l.id === id);
  const harga = (id: number) => awal(id)?.harga ?? info(id)?.harga ?? null;
  const tersedia = (id: number) => (info(id)?.stok ?? 0) + (awal(id)?.jumlah ?? 0);
  const total = lines.reduce((a, l) => a + (harga(l.id) ?? 0) * (Number(l.jumlah) || 0), 0);

  function ubahPihak(v: string) {
    setPihak(v);
    if (masuk) {
      const f = pilihan([], v)[0];
      setLines(f ? [{ id: f.id, jumlah: "" }] : []);
    }
  }
  function tambahBaris() {
    const f = pilihan(lines.map((l) => l.id), pihak)[0];
    if (f) setLines([...lines, { id: f.id, jumlah: "" }]);
  }
  function hapusBaris(k: number) {
    const sisa = lines.filter((_, i) => i !== k);
    if (sisa.length) return setLines(sisa);
    const f = pilihan([], pihak)[0];
    setLines(f ? [{ id: f.id, jumlah: "" }] : []);
  }

  function simpan() {
    setError(undefined);
    const isi = lines.filter((l) => Number(l.jumlah) > 0).map((l) => ({ id_barang: l.id, jumlah: Number(l.jumlah) }));
    if (!ref.trim()) return setError(masuk ? "No. faktur wajib diisi." : "Referensi wajib diisi.");
    if (!isi.length) return setError("Isi jumlah minimal satu barang.");
    start(async () => {
      const r = await onSave({ tanggal, pihak, ref: ref.trim(), lines: isi });
      if (r && r.error) setError(r.error);
      else { router.push(backHref); router.refresh(); }
    });
  }

  const grid = lihatHarga
    ? "sm:grid-cols-[2fr_.8fr_.8fr_1fr_1fr_36px]"
    : "sm:grid-cols-[2fr_.8fr_.8fr_36px]";
  const kode = initial?.kode ?? `${masuk ? "BM" : "BK"}-${tanggal.replaceAll("-", "")}-`;
  const sup = suppliers.find((s) => String(s.id) === pihak);
  const sisa = pilihan(lines.map((l) => l.id), pihak).length;

  return (
    <section className="mb-5 rounded-xl border border-line bg-surface p-5">
      <h2 className="mb-4 text-[15px] font-bold">
        {edit ? "Koreksi" : "Tambah"} {masuk ? "Barang Masuk" : "Barang Keluar"}
      </h2>

      <div className="mb-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className={label}>Kode Transaksi</label><input readOnly tabIndex={-1} value={kode} className={fieldAuto} /></div>
        <div>
          <label className={label}>Tanggal{edit ? " (tidak dapat diubah)" : ""}</label>
          <input type="date" value={tanggal} max={hariIni} disabled={edit} onChange={(e) => setTanggal(e.target.value)} className={edit ? fieldAuto : field} />
        </div>
        <div>
          <label className={label}>{masuk ? "Supplier" : "Alasan"}</label>
          <select value={pihak} onChange={(e) => ubahPihak(e.target.value)} className={field}>
            {masuk
              ? suppliers.filter((s) => s.aktif || String(s.id) === pihak).map((s) => <option key={s.id} value={s.id}>{s.nama}</option>)
              : [["penjualan", "Penjualan"], ["rusak", "Rusak"], ["pemakaian", "Pemakaian"]].map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>{masuk ? "No. Faktur" : "Referensi"}</label>
          <input value={ref} onChange={(e) => setRef(e.target.value)} className={field}
            placeholder={masuk ? "SJ-0001" : "Contoh: Bu Sari (Nota 118)"} />
        </div>
      </div>

      {lines.length === 0 ? (
        <p className="mb-3 rounded-lg bg-head px-3 py-2 text-sm text-muted">
          {masuk ? `${sup?.nama ?? "Supplier ini"} belum memiliki barang aktif. Tambahkan barang pada menu Supplier.` : "Belum ada barang aktif."}
        </p>
      ) : (
        lines.map((l, k) => {
          const h = harga(l.id);
          return (
            <div key={k} className={`mb-2.5 grid grid-cols-2 items-end gap-2.5 ${grid}`}>
              <div className="col-span-2 sm:col-span-1">
                <label className={label}>{k === 0 ? "Barang" : "\u00a0"}</label>
                <select value={l.id} onChange={(e) => setLines(lines.map((x, i) => (i === k ? { ...x, id: Number(e.target.value) } : x)))} className={field}>
                  {pilihan(lines.filter((_, i) => i !== k).map((x) => x.id), pihak).map((b) => (
                    <option key={b.id} value={b.id}>{b.nama}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={label}>{k === 0 ? (masuk ? "Satuan" : "Stok Tersedia") : "\u00a0"}</label>
                <input readOnly tabIndex={-1} className={fieldAuto}
                  value={masuk ? info(l.id)?.satuan ?? "" : `${angka(tersedia(l.id))} ${info(l.id)?.satuan ?? ""}`} />
              </div>
              <div>
                <label className={label}>{k === 0 ? "Jumlah" : "\u00a0"}</label>
                <input type="number" min="0" value={l.jumlah} className={field}
                  onChange={(e) => setLines(lines.map((x, i) => (i === k ? { ...x, jumlah: e.target.value } : x)))} />
              </div>
              {lihatHarga && (
                <>
                  <div>
                    <label className={label}>{k === 0 ? (masuk ? "Harga Beli" : "Harga Jual") : "\u00a0"}</label>
                    <input readOnly tabIndex={-1} value={rupiah(h)} className={fieldAuto} />
                  </div>
                  <div>
                    <label className={label}>{k === 0 ? "Subtotal" : "\u00a0"}</label>
                    <input readOnly tabIndex={-1} value={rupiah((h ?? 0) * (Number(l.jumlah) || 0))} className={fieldAuto} />
                  </div>
                </>
              )}
              <button type="button" onClick={() => hapusBaris(k)} aria-label="Hapus baris"
                className="h-[38px] rounded-lg border border-line text-sm hover:bg-soft">✕</button>
            </div>
          );
        })
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={btn} onClick={tambahBaris} disabled={sisa === 0}>+ Tambah Barang</button>
        {lihatHarga && <div className="text-sm text-muted">Total: <b className="ml-2 text-2xl text-ink">{rupiah(total)}</b></div>}
      </div>

      {sisa === 0 && lines.length > 0 && (
        <p className="mt-2 text-xs text-muted">
          {masuk
            ? `Semua barang milik ${sup?.nama ?? "supplier ini"} sudah ditambahkan. Untuk menambah barang lain, daftarkan dulu barangnya pada menu Supplier.`
            : "Semua barang aktif sudah ditambahkan."}
        </p>
      )}

      {error && <p role="alert" className="mt-3 rounded-lg bg-bad-bg px-3 py-2 text-sm font-medium text-bad">{error}</p>}
      <div className="mt-4 flex justify-end gap-2.5">
        <button type="button" className={btn} disabled={pending} onClick={() => router.push(backHref)}>Batal</button>
        <button type="button" className={btnPrimary} disabled={pending} onClick={simpan}>{pending ? "Menyimpan..." : "Simpan"}</button>
      </div>
    </section>
  );
}
