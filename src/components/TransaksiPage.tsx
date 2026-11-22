import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { angka, rupiah, tglSaja } from "@/lib/format";
import { hariIni } from "@/lib/tanggal";
import { Card, Empty, Table, btn, btnPrimary, field, td, th } from "./ui";
import TabelRingkas from "./TabelRingkas";
import TransaksiForm, { type BarangOpt, type Initial, type SupplierOpt } from "./TransaksiForm";
import { koreksiKeluar, koreksiMasuk, simpanKeluar, simpanMasuk } from "@/lib/transaksi-actions";

export type TransaksiSearch = { q?: string; detail?: string; koreksi?: string; tambah?: string };

type Raw = {
  id_barang_masuk?: number; id_barang_keluar?: number; kode: string; tanggal: string; id_user: string;
  id_supplier?: number | null; no_faktur?: string | null; stok_awal?: boolean;
  alasan?: string; referensi?: string; supplier?: { nama: string } | { nama: string }[] | null;
};
type Row = {
  id: number; kode: string; tanggal: string; petugas: string; pihak: string; ref: string;
  stokAwal: boolean; supplierId: number | null; alasan: string; referensi: string;
};
type DetailRaw = { nama_barang: string; satuan: string; jumlah: number; harga_beli?: number | null; harga_jual?: number | null };

export default async function TransaksiPage({
  tipe, searchParams,
}: { tipe: "masuk" | "keluar"; searchParams: Promise<TransaksiSearch> }) {
  const sp = await searchParams;
  const profile = await requireProfile();
  const owner = profile.role === "owner";
  const masuk = tipe === "masuk";
  const base = masuk ? "/barang-masuk" : "/barang-keluar";
  const supabase = await createClient();

  const sel = masuk
    ? "id_barang_masuk,kode,tanggal,created_at,id_supplier,no_faktur,stok_awal,id_user,supplier(nama)"
    : "id_barang_keluar,kode,tanggal,created_at,alasan,referensi,id_user";
  const [{ data: head }, { data: pt }] = await Promise.all([
    supabase.from(masuk ? "barang_masuk" : "barang_keluar").select(sel)
      .order("tanggal", { ascending: false }).order("created_at", { ascending: false }).limit(300),
    supabase.from("v_petugas").select("id,nama"),
  ]);
  const petugas = new Map(((pt ?? []) as { id: string; nama: string }[]).map((p) => [p.id, p.nama]));

  const semua: Row[] = ((head ?? []) as unknown as Raw[]).map((r) => {
    const sup = Array.isArray(r.supplier) ? r.supplier[0] : r.supplier;
    return {
      id: (masuk ? r.id_barang_masuk : r.id_barang_keluar) ?? 0,
      kode: r.kode, tanggal: r.tanggal, petugas: petugas.get(r.id_user) ?? "-",
      stokAwal: !!r.stok_awal, supplierId: r.id_supplier ?? null,
      alasan: r.alasan ?? "", referensi: r.referensi ?? "",
      pihak: masuk ? (r.stok_awal ? "-" : sup?.nama ?? "-") : (r.alasan ?? "").replace(/^./, (c) => c.toUpperCase()),
      ref: masuk ? (r.stok_awal ? "Stok awal" : r.no_faktur ?? "-") : r.referensi ?? "-",
    };
  });

  const q = (sp.q ?? "").trim().toLowerCase();
  const rows = q ? semua.filter((r) => [r.kode, r.pihak, r.ref, r.petugas].join(" ").toLowerCase().includes(q)) : semua;

  const koreksiId = owner ? Number(sp.koreksi) || 0 : 0;
  const barisKoreksi = koreksiId ? semua.find((r) => r.id === koreksiId && !r.stokAwal) : undefined;
  const tampilForm = sp.tambah === "1" || !!barisKoreksi;

  // ---- data form ----
  let barangOpt: BarangOpt[] = [];
  let supplierOpt: SupplierOpt[] = [];
  let initial: Initial | undefined;
  if (tampilForm) {
    const hargaCol = masuk ? "harga_beli" : "harga_jual";
    const { data: b } = await supabase.from("v_barang_transaksi").select(`id_barang,nama,satuan,stok,aktif,${hargaCol}`).order("nama");
    barangOpt = ((b ?? []) as unknown as Record<string, unknown>[]).map((x) => ({
      id: Number(x.id_barang), nama: String(x.nama), satuan: String(x.satuan), stok: Number(x.stok),
      aktif: Boolean(x.aktif), harga: x[hargaCol] == null ? null : Number(x[hargaCol]),
    }));
    if (masuk) {
      const [{ data: s }, { data: sb }] = await Promise.all([
        supabase.from("supplier").select("id_supplier,nama,aktif").order("nama"),
        supabase.from("supplier_barang").select("id_supplier,id_barang"),
      ]);
      const peta = (sb ?? []) as { id_supplier: number; id_barang: number }[];
      supplierOpt = ((s ?? []) as { id_supplier: number; nama: string; aktif: boolean }[]).map((x) => ({
        id: x.id_supplier, nama: x.nama, aktif: x.aktif,
        barangIds: peta.filter((p) => p.id_supplier === x.id_supplier).map((p) => p.id_barang),
      }));
    }
    if (barisKoreksi) {
      const { data: d } = await supabase
        .from(masuk ? "detail_barang_masuk" : "detail_barang_keluar")
        .select(masuk ? "id_barang,jumlah,harga_beli" : "id_barang,jumlah,harga_jual")
        .eq(masuk ? "id_barang_masuk" : "id_barang_keluar", koreksiId);
      initial = {
        kode: barisKoreksi.kode, tanggal: barisKoreksi.tanggal,
        supplierId: barisKoreksi.supplierId ?? undefined, alasan: barisKoreksi.alasan,
        ref: masuk ? barisKoreksi.ref : barisKoreksi.referensi,
        lines: ((d ?? []) as unknown as Record<string, unknown>[]).map((x) => ({
          id: Number(x.id_barang), jumlah: Number(x.jumlah),
          harga: Number(masuk ? x.harga_beli : x.harga_jual),
        })),
      };
    }
  }

  const onSave = masuk
    ? koreksiId && barisKoreksi ? koreksiMasuk.bind(null, koreksiId) : simpanMasuk
    : koreksiId && barisKoreksi ? koreksiKeluar.bind(null, koreksiId) : simpanKeluar;

  // ---- detail ----
  const detailId = Number(sp.detail) || 0;
  const barisDetail = detailId ? semua.find((r) => r.id === detailId) : undefined;
  let detail: DetailRaw[] = [];
  if (barisDetail) {
    const { data } = await supabase.from(masuk ? "v_detail_masuk" : "v_detail_keluar").select("*")
      .eq(masuk ? "id_barang_masuk" : "id_barang_keluar", detailId);
    detail = (data ?? []) as unknown as DetailRaw[];
  }
  const hargaDetail = (d: DetailRaw) => (masuk ? d.harga_beli : d.harga_jual);
  const totalDetail = detail.reduce((a, d) => a + Number(d.jumlah) * Number(hargaDetail(d) ?? 0), 0);

  return (
    <>
      {!tampilForm && (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form action={base} className="flex gap-2">
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Cari transaksi" className={`${field} w-64`} />
          <button className={btn}>Cari</button>
        </form>
        <Link href={`${base}?tambah=1`} className={btnPrimary}>Tambah</Link>
      </div>
      )}

      {tampilForm && (
        <TransaksiForm
          key={barisKoreksi ? `k${barisKoreksi.id}` : "baru"}
          tipe={tipe} barang={barangOpt} suppliers={supplierOpt} initial={initial}
          hariIni={hariIni()} lihatHarga backHref={base} onSave={onSave}
        />
      )}

      <Card>
        <TabelRingkas ringkas={!!barisDetail} kunci={detailId}>
        <table className={`w-full min-w-[560px] border-collapse text-[13px] [&_tbody_tr:nth-child(even)]:bg-head/40 ${barisDetail ? "[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-[1]" : ""}`}>
          <thead>
            <tr>
              <th className={th}>Kode</th><th className={th}>Tanggal</th>
              <th className={th}>{masuk ? "Supplier" : "Alasan"}</th>
              <th className={th}>{masuk ? "No. Faktur" : "Referensi"}</th>
              <th className={th}>Petugas</th><th className={th}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <Empty cols={6}>Belum ada transaksi.</Empty>}
            {rows.map((r) => (
              <tr key={r.id} data-aktif={r.id === detailId ? "true" : undefined} className={r.id === detailId ? "!bg-soft" : ""}>
                <td className={`${td} font-medium`}>{r.kode}</td>
                <td className={td}>{tglSaja(r.tanggal)}</td>
                <td className={td}>{r.pihak}</td>
                <td className={td}>{r.ref}</td>
                <td className={td}>{r.petugas}</td>
                <td className={td}>
                  <div className="flex gap-2">
                    <Link href={`${base}?detail=${r.id}`} className={`${btn} !px-3 !py-1 text-xs`}>Detail</Link>
                    {owner && !r.stokAwal && (
                      <Link href={`${base}?koreksi=${r.id}`} className={`${btn} !px-3 !py-1 text-xs`}>Koreksi</Link>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </TabelRingkas>
      </Card>

      {barisDetail && (
        <Card
          title={`Detail ${barisDetail.kode}`}
          action={<Link href={base} className={`${btn} !px-3 !py-1 text-xs`}>Tutup</Link>}
        >
          <p className="mb-3 text-sm text-muted">
            {tglSaja(barisDetail.tanggal)} · {barisDetail.pihak} · {barisDetail.ref} · Petugas {barisDetail.petugas}
          </p>
          <Table>
            <thead>
              <tr>
                <th className={th}>Barang</th><th className={`${th} text-right`}>Jumlah</th>
                <th className={`${th} text-right`}>{masuk ? "Harga Beli" : "Harga Jual"}</th><th className={`${th} text-right`}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {detail.map((d, i) => (
                <tr key={i}>
                  <td className={td}>{d.nama_barang}</td>
                  <td className={`${td} text-right`}>{angka(d.jumlah)} {d.satuan}</td>
                  <>
                    <td className={`${td} text-right`}>{rupiah(hargaDetail(d))}</td>
                    <td className={`${td} text-right`}>{rupiah(Number(d.jumlah) * Number(hargaDetail(d) ?? 0))}</td>
                  </>
                </tr>
              ))}
            </tbody>
          </Table>
          <div className="mt-3 text-right text-sm text-muted">Total: <b className="ml-2 text-xl text-ink">{rupiah(totalDetail)}</b></div>
        </Card>
      )}
    </>
  );
}
