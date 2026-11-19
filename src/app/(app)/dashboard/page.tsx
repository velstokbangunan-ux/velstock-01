import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Placeholder tahap 2: memastikan login, hak akses, dan koneksi database berfungsi.
// Dashboard lengkap (kartu ringkasan + tabel stok minimum) dibuat di tahap 3.
export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();
  const { count, error } = await supabase.from("v_barang").select("*", { count: "exact", head: true });

  return (
    <div className="space-y-5">
      <p className="text-muted">Selamat datang, <b className="text-ink">{profile.nama}</b>.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-line border-t-[3px] border-t-brand bg-surface p-5">
          <div className="text-sm text-muted">Jenis Barang</div>
          <div className="mt-1 text-3xl font-bold">{error ? "-" : count ?? 0}</div>
        </div>
      </div>
      {error ? (
        <p className="rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">Koneksi database gagal: {error.message}</p>
      ) : (
        <p className="rounded-lg bg-ok-bg px-3 py-2 text-sm text-ok">Koneksi ke Supabase berhasil.</p>
      )}
    </div>
  );
}
