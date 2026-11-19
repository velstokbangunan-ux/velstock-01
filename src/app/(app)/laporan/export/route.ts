import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ambilLaporan } from "@/lib/laporan";
import { tglSaja } from "@/lib/format";

const esc = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;

export async function GET(request: Request) {
  await requireOwner();
  const p = new URL(request.url).searchParams;
  const supabase = await createClient();
  const { rows } = await ambilLaporan(supabase, {
    dari: p.get("dari") || undefined, sampai: p.get("sampai") || undefined, jenis: p.get("jenis") || undefined,
  });
  const baris = [
    ["Tanggal", "Kode Transaksi", "Barang", "Keterangan", "Masuk", "Keluar", "Satuan", "Petugas"].map(esc).join(";"),
    ...rows.map((r) =>
      [tglSaja(r.tanggal), r.kode, r.barang, r.keterangan, r.masuk || "", r.keluar || "", r.satuan, r.petugas].map(esc).join(";")
    ),
  ];
  return new Response("\uFEFF" + baris.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="laporan-velstock.csv"',
    },
  });
}
