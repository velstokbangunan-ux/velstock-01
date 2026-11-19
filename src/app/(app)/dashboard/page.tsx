import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { angka, rupiah } from "@/lib/format";
import { Card, Empty, Table, td, th } from "@/components/ui";

type Rendah = { id_barang: number; nama: string; stok: number; stok_minimum: number; satuan: string; rak: string };

function Stat({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-line border-t-[3px] border-t-brand bg-surface p-5">
      <div className="text-[13px] text-muted">{title}</div>
      <div className="mt-1 text-3xl font-bold">{value}</div>
    </div>
  );
}

export default async function DashboardPage() {
  const profile = await requireProfile();
  const owner = profile.role === "owner";
  const supabase = await createClient();

  const [jenis, hampir, rendah, pendapatan] = await Promise.all([
    supabase.from("v_barang").select("*", { count: "exact", head: true }),
    supabase.from("v_barang").select("*", { count: "exact", head: true }).eq("hampir_habis", true).eq("aktif", true),
    supabase.from("v_barang").select("id_barang,nama,stok,stok_minimum,satuan,rak")
      .eq("hampir_habis", true).eq("aktif", true).order("nama"),
    owner ? supabase.rpc("total_pendapatan") : Promise.resolve({ data: null }),
  ]);
  const low = (rendah.data ?? []) as Rendah[];

  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat title="Jenis Barang" value={jenis.count ?? 0} />
        <Stat title="Stok Hampir Habis" value={hampir.count ?? 0} />
        {owner && <Stat title="Total Pendapatan" value={rupiah(pendapatan.data as number | null)} />}
      </div>
      <Card title="Stok di Bawah Minimum">
        <Table>
          <thead>
            <tr>
              <th className={th}>Barang</th><th className={`${th} text-right`}>Stok</th>
              <th className={`${th} text-right`}>Minimum</th><th className={th}>Lokasi Rak</th>
            </tr>
          </thead>
          <tbody>
            {low.length === 0 && <Empty cols={4}>Semua stok aman.</Empty>}
            {low.map((b) => (
              <tr key={b.id_barang}>
                <td className={`${td} font-medium`}>{b.nama}</td>
                <td className={`${td} text-right font-bold text-bad`}>{angka(b.stok)} {b.satuan}</td>
                <td className={`${td} text-right`}>{angka(b.stok_minimum)} {b.satuan}</td>
                <td className={td}>{b.rak}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
