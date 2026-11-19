import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="max-w-sm text-center">
        <div className="mb-2 text-5xl font-bold text-brand">404</div>
        <h1 className="mb-2 text-lg font-bold">Halaman tidak ditemukan</h1>
        <p className="mb-5 text-sm text-muted">Alamat yang Anda buka tidak ada atau sudah dipindahkan.</p>
        <Link href="/dashboard" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong">Ke Dashboard</Link>
      </div>
    </div>
  );
}
