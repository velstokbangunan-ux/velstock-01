"use client";

import { useState, useTransition } from "react";
import { ubahHarga } from "./actions";
import { btnPrimary, field, label } from "@/components/ui";

export default function HargaForm({ id, beli, jual }: { id: number; beli: number; jual: number }) {
  const [b, setB] = useState(String(beli));
  const [j, setJ] = useState(String(jual));
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const [pending, start] = useTransition();

  function simpan() {
    start(async () => {
      const r = await ubahHarga(id, Number(b), Number(j));
      setMsg(r && r.error ? { ok: false, text: r.error } : { ok: true, text: "Harga diperbarui." });
    });
  }

  return (
    <div className="mb-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
      <div><label className={label}>Harga beli baru</label><input type="number" min="0" value={b} onChange={(e) => setB(e.target.value)} className={field} /></div>
      <div><label className={label}>Harga jual baru</label><input type="number" min="0" value={j} onChange={(e) => setJ(e.target.value)} className={field} /></div>
      <button className={btnPrimary} onClick={simpan} disabled={pending}>{pending ? "Menyimpan..." : "Simpan perubahan harga"}</button>
      {msg && <p className={`text-sm sm:col-span-3 ${msg.ok ? "text-ok" : "text-bad"}`}>{msg.text}</p>}
    </div>
  );
}
