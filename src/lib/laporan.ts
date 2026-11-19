import type { SupabaseClient } from "@supabase/supabase-js";

export type LapRow = {
  urut: string; tanggal: string; kode: string; barang: string; satuan: string;
  keterangan: string; masuk: number; keluar: number; petugas: string;
};
type Filter = { dari?: string; sampai?: string; jenis?: string };

type HeadRaw = {
  id_barang_masuk?: number; id_barang_keluar?: number; kode: string; tanggal: string; created_at: string; id_user: string;
  no_faktur?: string | null; stok_awal?: boolean; alasan?: string; referensi?: string;
  supplier?: { nama: string } | { nama: string }[] | null;
};
type Det = { fk: number; id_barang: number; jumlah: number };

const chunk = <T,>(a: T[], n: number) =>
  Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

async function ambilDetail(supabase: SupabaseClient, tabel: string, fk: string, ids: number[]) {
  const out: Det[] = [];
  let err: string | undefined;
  await Promise.all(
    chunk(ids, 150).map(async (c) => {
      const { data, error } = await supabase.from(tabel).select(`${fk},id_barang,jumlah`).in(fk, c);
      if (error) err = error.message;
      else for (const d of (data ?? []) as unknown as Record<string, number>[])
        out.push({ fk: Number(d[fk]), id_barang: Number(d.id_barang), jumlah: Number(d.jumlah) });
    })
  );
  return { out, err };
}

export async function ambilLaporan(
  supabase: SupabaseClient, f: Filter
): Promise<{ rows: LapRow[]; error?: string }> {
  const jenis = f.jenis ?? "semua";
  const galat: string[] = [];

  const [pf, br] = await Promise.all([
    supabase.from("profiles").select("id,nama"),
    supabase.from("v_barang").select("id_barang,nama,satuan"),
  ]);
  const petugas = new Map(((pf.data ?? []) as { id: string; nama: string }[]).map((p) => [p.id, p.nama]));
  const barang = new Map(((br.data ?? []) as { id_barang: number; nama: string; satuan: string }[]).map((b) => [b.id_barang, b]));
  const hasil: LapRow[] = [];

  async function proses(masuk: boolean) {
    const tabel = masuk ? "barang_masuk" : "barang_keluar";
    const idCol = masuk ? "id_barang_masuk" : "id_barang_keluar";
    const sel = masuk
      ? "id_barang_masuk,kode,tanggal,created_at,no_faktur,stok_awal,id_user,supplier(nama)"
      : "id_barang_keluar,kode,tanggal,created_at,alasan,referensi,id_user";
    let q = supabase.from(tabel).select(sel).order("tanggal", { ascending: false }).limit(600);
    if (f.dari) q = q.gte("tanggal", f.dari);
    if (f.sampai) q = q.lte("tanggal", f.sampai);
    const { data, error } = await q;
    if (error) { galat.push(error.message); return; }
    const heads = (data ?? []) as unknown as HeadRaw[];
    if (heads.length === 0) return;
    const ids = heads.map((h) => Number(masuk ? h.id_barang_masuk : h.id_barang_keluar));
    const { out, err } = await ambilDetail(supabase, masuk ? "detail_barang_masuk" : "detail_barang_keluar", idCol, ids);
    if (err) galat.push(err);
    const peta = new Map(heads.map((h) => [Number(masuk ? h.id_barang_masuk : h.id_barang_keluar), h]));
    for (const d of out) {
      const h = peta.get(d.fk);
      if (!h) continue;
      const b = barang.get(d.id_barang);
      const sup = Array.isArray(h.supplier) ? h.supplier[0] : h.supplier;
      hasil.push({
        urut: h.tanggal + h.created_at, tanggal: h.tanggal, kode: h.kode,
        barang: b?.nama ?? "-", satuan: b?.satuan ?? "",
        keterangan: masuk
          ? h.stok_awal ? "Stok awal" : `Beli dari ${sup?.nama ?? "-"} (${h.no_faktur ?? "-"})`
          : `${(h.alasan ?? "").replace(/^./, (c) => c.toUpperCase())}: ${h.referensi ?? "-"}`,
        masuk: masuk ? d.jumlah : 0, keluar: masuk ? 0 : d.jumlah, petugas: petugas.get(h.id_user) ?? "-",
      });
    }
  }

  await Promise.all([jenis !== "keluar" ? proses(true) : null, jenis !== "masuk" ? proses(false) : null]);
  hasil.sort((a, b) => (a.urut < b.urut ? 1 : -1));
  return { rows: hasil, error: galat[0] };
}
