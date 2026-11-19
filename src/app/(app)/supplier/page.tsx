import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card, Empty, Table, btn, td, th } from "@/components/ui";
import SupplierForm from "./SupplierForm";
import BarangSupplier from "./BarangSupplier";

type S = { id_supplier: number; nama: string; kontak: string | null; telepon: string | null; aktif: boolean };

export default async function SupplierPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  await requireOwner();
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("supplier").select("id_supplier,nama,kontak,telepon,aktif").order("nama");
  const list = (data ?? []) as S[];
  const terpilih = list.find((x) => x.id_supplier === Number(sp.s) && x.aktif) ?? list.find((x) => x.aktif);

  let terhubung: { id: number; nama: string }[] = [];
  let tersedia: { id: number; nama: string }[] = [];
  if (terpilih) {
    const [{ data: sb }, { data: br }] = await Promise.all([
      supabase.from("supplier_barang").select("id_barang").eq("id_supplier", terpilih.id_supplier),
      supabase.from("barang").select("id_barang,nama,aktif").order("nama"),
    ]);
    const ids = new Set(((sb ?? []) as { id_barang: number }[]).map((x) => x.id_barang));
    const semua = (br ?? []) as { id_barang: number; nama: string; aktif: boolean }[];
    terhubung = semua.filter((b) => ids.has(b.id_barang)).map((b) => ({ id: b.id_barang, nama: b.nama }));
    tersedia = semua.filter((b) => !ids.has(b.id_barang) && b.aktif).map((b) => ({ id: b.id_barang, nama: b.nama }));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Card title="Data Supplier" action={<SupplierForm />}>
        <Table>
          <thead>
            <tr><th className={th}>Nama</th><th className={th}>Kontak</th><th className={th}>Telepon</th><th className={th}>Status</th><th className={th}>Aksi</th></tr>
          </thead>
          <tbody>
            {list.length === 0 && <Empty cols={5}>Belum ada supplier.</Empty>}
            {list.map((x) => (
              <tr key={x.id_supplier} className={terpilih?.id_supplier === x.id_supplier ? "!bg-soft" : ""}>
                <td className={`${td} font-medium`}>{x.nama}</td>
                <td className={td}>{x.kontak ?? "-"}</td>
                <td className={td}>{x.telepon ?? "-"}</td>
                <td className={td}>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${x.aktif ? "bg-ok-bg text-ok" : "bg-bad-bg text-bad"}`}>
                    {x.aktif ? "Aktif" : "Non Aktif"}
                  </span>
                </td>
                <td className={td}>
                  <div className="flex gap-2">
                    {x.aktif ? (
                      <Link href={`/supplier?s=${x.id_supplier}`} className={`${btn} !px-3 !py-1 text-xs`}>Pilih</Link>
                    ) : (
                      <button disabled className={`${btn} !px-3 !py-1 text-xs`}>Pilih</button>
                    )}
                    <SupplierForm supplier={{ id: x.id_supplier, nama: x.nama, kontak: x.kontak, telepon: x.telepon, aktif: x.aktif }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Card title={terpilih ? `Barang dari ${terpilih.nama}` : "Barang Supplier"}>
        {terpilih ? (
          <BarangSupplier key={terpilih.id_supplier} supplierId={terpilih.id_supplier} tersedia={tersedia} terhubung={terhubung} />
        ) : (
          <p className="text-sm text-muted">Belum ada supplier aktif.</p>
        )}
      </Card>
    </div>
  );
}
