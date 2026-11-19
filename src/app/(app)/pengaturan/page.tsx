import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import MasterCard from "./MasterCard";

export default async function PengaturanPage() {
  await requireOwner();
  const supabase = await createClient();
  const [k, s, r] = await Promise.all([
    supabase.from("kategori").select("id_kategori,nama").order("nama"),
    supabase.from("satuan").select("id_satuan,nama").order("nama"),
    supabase.from("lokasi_rak").select("id_rak,nama").order("nama"),
  ]);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <MasterCard judul="Kategori" jenis="kategori" items={(k.data ?? []).map((x) => ({ id: x.id_kategori, nama: x.nama }))} />
      <MasterCard judul="Satuan" jenis="satuan" items={(s.data ?? []).map((x) => ({ id: x.id_satuan, nama: x.nama }))} />
      <MasterCard judul="Rak" jenis="rak" items={(r.data ?? []).map((x) => ({ id: x.id_rak, nama: x.nama }))} />
    </div>
  );
}
