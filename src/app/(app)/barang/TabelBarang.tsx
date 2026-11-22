"use client";

import { useEffect, useRef } from "react";

/**
 * Pembungkus tabel Data Barang.
 * - ringkas = false : tabel tampil penuh (halaman biasa).
 * - ringkas = true  : tabel dipendekkan dan bisa digulir sendiri, supaya panel
 *   Kartu / Detail Harga di bawahnya langsung terlihat tanpa menggulir jauh.
 */
export default function TabelBarang({
  ringkas, kunci, children,
}: { ringkas: boolean; kunci: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  // Gulir bagian tabel agar baris barang yang dipilih tampak di tengah.
  useEffect(() => {
    const c = ref.current;
    if (!ringkas || !c) return;
    const el = c.querySelector<HTMLElement>('[data-aktif="true"]');
    if (!el) return;
    const cr = c.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    c.scrollTop += er.top - cr.top - c.clientHeight / 2 + er.height / 2;
  }, [ringkas, kunci]);

  return (
    <div ref={ref} className={ringkas ? "max-h-[280px] overflow-auto rounded-lg border border-line" : "overflow-x-auto"}>
      {children}
    </div>
  );
}
