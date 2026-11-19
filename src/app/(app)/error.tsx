"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-line bg-surface p-8 text-center">
      <h2 className="mb-2 text-lg font-bold">Terjadi kesalahan</h2>
      <p className="mb-4 text-sm text-muted">Halaman ini gagal dimuat. Coba lagi, atau muat ulang peramban.</p>
      {error.digest && <p className="mb-4 text-xs text-muted">Kode: {error.digest}</p>}
      <button onClick={reset} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong">Coba lagi</button>
    </div>
  );
}
