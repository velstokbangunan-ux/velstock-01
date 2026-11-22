"use client";

import { useEffect, useRef } from "react";

/**
 * Pembungkus tabel yang bisa dipendekkan.
 * - ringkas = false : tabel tampil penuh.
 * - ringkas = true  : tabel dipendekkan dan digulir sendiri, supaya panel di bawahnya
 *   (mis. Detail transaksi) langsung terlihat. Baris ber-atribut data-aktif="true"
 *   otomatis digulir ke tengah.
 */
export default function TabelRingkas({
  ringkas, kunci, children,
}: { ringkas: boolean; kunci: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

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
