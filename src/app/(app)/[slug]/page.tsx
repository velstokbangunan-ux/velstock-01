import { notFound, redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";

// Halaman sementara untuk menu yang belum dibangun. Akan tertimpa otomatis
// begitu folder halaman aslinya (mis. src/app/(app)/barang/page.tsx) dibuat.
const PAGES: Record<string, { title: string; owner: boolean }> = {
  barang: { title: "Data Barang", owner: false },
  "barang-masuk": { title: "Barang Masuk", owner: false },
  "barang-keluar": { title: "Barang Keluar", owner: false },
  supplier: { title: "Supplier", owner: true },
  user: { title: "Kelola User", owner: true },
  laporan: { title: "Laporan", owner: true },
  pengaturan: { title: "Pengaturan", owner: true },
};

export default async function Placeholder({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = PAGES[slug];
  if (!meta) notFound();
  const profile = await requireProfile();
  if (meta.owner && profile.role !== "owner") redirect("/dashboard");

  return (
    <div className="rounded-xl border border-line bg-surface p-6 text-muted">
      Halaman <b className="text-ink">{meta.title}</b> dibangun pada tahap berikutnya.
    </div>
  );
}
