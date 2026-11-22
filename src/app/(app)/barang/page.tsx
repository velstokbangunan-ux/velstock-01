import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { angka, rupiah, tglWaktu } from "@/lib/format";
import { Card, Empty, Table, btn, field, td, th } from "@/components/ui";
import StatusToggle from "@/components/StatusToggle";
import TambahBarang from "./TambahBarang";
import HargaForm from "./HargaForm";
import TabelBarang from "./TabelBarang";
import { setAktifBarang } from "./actions";

type Barang = {
  id_barang: number; kode: string; nama: string; kategori: string; satuan: string; rak: string;
  stok: number; stok_minimum: number; hampir_habis: boolean; aktif: boolean;
  harga_beli: number | null; harga_jual: number | null;
};
type Kartu = { tanggal: string; waktu: string; kode: string; keterangan: string; masuk: number; keluar: number; saldo: number; petugas: string };
type Riwayat = { tanggal: string; harga_beli: number; harga_jual: number; profiles: { nama: string } | null };

export default async function BarangPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kartu?: string; harga?: string }>;
}) {
  const sp = await searchParams;
  const profile = await requireProfile();
  const owner = profile.role === "owner";
  const q = (sp.q ?? "").replace(/[,()%*]/g, " ").trim();
  const kartuId = Number(sp.kartu) || 0;
  const hargaId = owner ? Number(sp.harga) || 0 : 0;
  const dipilih = kartuId || hargaId;
  const ringkas = dipilih > 0;
  const supabase = await createClient();

  let query = supabase.from("v_barang").select("*").order("nama");
  if (q) query = query.or(`nama.ilike.%${q}%,kode.ilike.%${q}%`);
  const { data: rows } = await query;
  const list = (rows ?? []) as Barang[];

  const href = (extra: Record<string, string | number>) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    Object.entries(extra).forEach(([k, v]) => p.set(k, String(v)));
    return `/barang?${p.toString()}`;
  };

  const opsi = owner
    ? await Promise.all([
        supabase.from("kategori").select("id_kategori,nama").order("nama"),
        supabase.from("satuan").select("id_satuan,nama").order("nama"),
        supabase.from("lokasi_rak").select("id_rak,nama").order("nama"),
      ])
    : null;

  let kartu: Kartu[] = [];
  let terpilih: Barang | undefined;
  if (kartuId || hargaId) {
    const { data } = await supabase.from("v_barang").select("*").eq("id_barang", kartuId || hargaId).single();
    terpilih = (data as Barang | null) ?? undefined;
  }
  if (kartuId) {
    const { data } = await supabase.rpc("kartu_stok", { p_barang: kartuId });
    kartu = (data ?? []) as Kartu[];
  }
  let riwayat: Riwayat[] = [];
  if (hargaId) {
    const { data } = await supabase
      .from("riwayat_harga").select("tanggal,harga_beli,harga_jual,profiles(nama)")
      .eq("id_barang", hargaId).order("tanggal", { ascending: false });
    riwayat = (data ?? []) as unknown as Riwayat[];
  }

  const kolom = 9 + (owner ? 3 : 0);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form action="/barang" className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Cari nama atau kode" className={`${field} w-64`} />
          <button className={btn}>Cari</button>
        </form>
        {owner && opsi && (
          <TambahBarang
            kategori={(opsi[0].data ?? []).map((x) => ({ id: x.id_kategori, nama: x.nama }))}
            satuan={(opsi[1].data ?? []).map((x) => ({ id: x.id_satuan, nama: x.nama }))}
            rak={(opsi[2].data ?? []).map((x) => ({ id: x.id_rak, nama: x.nama }))}
          />
        )}
      </div>

      <Card>
        <TabelBarang ringkas={ringkas} kunci={dipilih}>
        <table className={`w-full min-w-[560px] border-collapse text-[13px] [&_tbody_tr:nth-child(even)]:bg-head/40 ${ringkas ? "[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-[1]" : ""}`}>
          <thead>
            <tr>
              <th className={th}>Kode</th><th className={th}>Nama Barang</th><th className={th}>Kategori</th>
              <th className={th}>Satuan</th><th className={`${th} text-right`}>Stok</th>
              <th className={`${th} text-right`}>Stok Min</th>
              {owner && <><th className={`${th} text-right`}>Harga Beli</th><th className={`${th} text-right`}>Harga Jual</th></>}
              <th className={th}>Rak</th><th className={th}>Status</th><th className={th}>Kartu</th>
              {owner && <th className={th}>Harga</th>}
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && <Empty cols={kolom}>Tidak ada barang.</Empty>}
            {list.map((b) => (
              <tr key={b.id_barang} data-aktif={b.id_barang === dipilih ? "true" : undefined} className={b.id_barang === dipilih ? "!bg-soft" : ""}>
                <td className={td}>{b.kode}</td>
                <td className={`${td} font-medium`}>{b.nama}</td>
                <td className={td}>{b.kategori}</td>
                <td className={td}>{b.satuan}</td>
                <td className={`${td} text-right font-bold ${b.hampir_habis ? "text-bad" : ""}`}>{angka(b.stok)}</td>
                <td className={`${td} text-right`}>{angka(b.stok_minimum)}</td>
                {owner && <><td className={`${td} text-right`}>{rupiah(b.harga_beli)}</td><td className={`${td} text-right`}>{rupiah(b.harga_jual)}</td></>}
                <td className={td}>{b.rak}</td>
                <td className={td}>
                  <StatusToggle
                    aktif={b.aktif} kind="barang" name={b.nama} canEdit={owner}
                    note="Barang nonaktif tidak akan muncul pada transaksi."
                    onToggle={setAktifBarang.bind(null, b.id_barang)}
                  />
                </td>
                <td className={td}><Link href={href({ kartu: b.id_barang })} className={`${btn} !px-3 !py-1 text-xs`}>Kartu</Link></td>
                {owner && <td className={td}><Link href={href({ harga: b.id_barang })} className={`${btn} !px-3 !py-1 text-xs`}>Detail</Link></td>}
              </tr>
            ))}
          </tbody>
        </table>
        </TabelBarang>
      </Card>

      {kartuId > 0 && (
        <Card
          title={`Kartu Stok: ${terpilih?.nama ?? ""}`}
          action={<Link href={href({})} className={`${btn} !px-3 !py-1 text-xs`}>Tutup</Link>}
        >
          <Table>
            <thead>
              <tr>
                <th className={th}>Tanggal</th><th className={th}>Kode</th><th className={th}>Keterangan</th>
                <th className={`${th} text-right`}>Masuk</th><th className={`${th} text-right`}>Keluar</th>
                <th className={`${th} text-right`}>Stok</th><th className={th}>Dicatat Petugas</th>
              </tr>
            </thead>
            <tbody>
              {kartu.length === 0 && <Empty cols={7}>Belum ada mutasi.</Empty>}
              {kartu.map((k, i) => (
                <tr key={i}>
                  <td className={td}>{tglWaktu(k.waktu)}</td><td className={td}>{k.kode}</td><td className={td}>{k.keterangan}</td>
                  <td className={`${td} text-right font-semibold text-ok`}>{Number(k.masuk) ? `+${angka(k.masuk)}` : ""}</td>
                  <td className={`${td} text-right font-semibold text-bad`}>{Number(k.keluar) ? `-${angka(k.keluar)}` : ""}</td>
                  <td className={`${td} text-right`}>{angka(k.saldo)} {terpilih?.satuan}</td>
                  <td className={td}>{k.petugas}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      {hargaId > 0 && terpilih && (
        <Card
          title={`Riwayat Harga: ${terpilih.nama}`}
          action={<Link href={href({})} className={`${btn} !px-3 !py-1 text-xs`}>Tutup</Link>}
        >
          <HargaForm id={terpilih.id_barang} beli={Number(terpilih.harga_beli)} jual={Number(terpilih.harga_jual)} />
          <Table>
            <thead>
              <tr>
                <th className={th}>Tanggal Ubah</th><th className={`${th} text-right`}>Harga Beli</th>
                <th className={`${th} text-right`}>Harga Jual</th><th className={th}>Diubah Oleh</th>
              </tr>
            </thead>
            <tbody>
              {riwayat.length === 0 && <Empty cols={4}>Belum ada riwayat.</Empty>}
              {riwayat.map((r, i) => (
                <tr key={i}>
                  <td className={td}>{tglWaktu(r.tanggal)}</td>
                  <td className={`${td} text-right`}>{rupiah(r.harga_beli)}</td>
                  <td className={`${td} text-right`}>{rupiah(r.harga_jual)}</td>
                  <td className={td}>{r.profiles?.nama ?? "Sistem"}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      {!kartuId && !hargaId && (
        <p className="text-sm text-muted">
          Klik tombol Kartu pada salah satu barang untuk melihat riwayat pergerakan dan saldonya{owner ? ", atau Detail untuk riwayat dan perubahan harga" : ""}.
        </p>
      )}
    </>
  );
}
