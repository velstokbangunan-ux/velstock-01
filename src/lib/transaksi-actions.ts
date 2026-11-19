"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Payload = { tanggal: string; pihak: string; ref: string; lines: { id_barang: number; jumlah: number }[] };
type Result = { error?: string } | undefined;

function pesan(e: { code?: string; message: string }) {
  if (e.code === "P0001") return e.message; // pesan validasi dari database
  if (e.code === "23514") return "Stok tidak mencukupi: stok barang tidak boleh menjadi negatif.";
  if (e.code === "23505") return "Nomor transaksi bentrok, silakan simpan sekali lagi.";
  if (e.code === "42501") return "Anda tidak berhak melakukan aksi ini.";
  return "Gagal menyimpan transaksi.";
}

function refresh() {
  ["/barang-masuk", "/barang-keluar", "/barang", "/dashboard"].forEach((p) => revalidatePath(p));
}

export async function simpanMasuk(p: Payload): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("simpan_barang_masuk", {
    p_tanggal: p.tanggal, p_supplier: Number(p.pihak), p_faktur: p.ref, p_lines: p.lines,
  });
  if (error) return { error: pesan(error) };
  refresh();
}

export async function koreksiMasuk(id: number, p: Payload): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("koreksi_barang_masuk", {
    p_id: id, p_supplier: Number(p.pihak), p_faktur: p.ref, p_lines: p.lines,
  });
  if (error) return { error: pesan(error) };
  refresh();
}

export async function simpanKeluar(p: Payload): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("simpan_barang_keluar", {
    p_tanggal: p.tanggal, p_alasan: p.pihak, p_referensi: p.ref, p_lines: p.lines,
  });
  if (error) return { error: pesan(error) };
  refresh();
}

export async function koreksiKeluar(id: number, p: Payload): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("koreksi_barang_keluar", {
    p_id: id, p_alasan: p.pihak, p_referensi: p.ref, p_lines: p.lines,
  });
  if (error) return { error: pesan(error) };
  refresh();
}
