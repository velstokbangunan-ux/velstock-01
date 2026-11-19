"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Result = { error?: string } | undefined;
type Jenis = "kategori" | "satuan" | "rak";
const MAP: Record<Jenis, { tabel: string; id: string }> = {
  kategori: { tabel: "kategori", id: "id_kategori" },
  satuan: { tabel: "satuan", id: "id_satuan" },
  rak: { tabel: "lokasi_rak", id: "id_rak" },
};

function pesan(code: string | undefined, aksi: string) {
  if (code === "23505") return "Nama sudah ada.";
  if (code === "23503") return "Tidak dapat dihapus: masih dipakai oleh barang.";
  return `Gagal ${aksi}.`;
}
const refresh = () => { revalidatePath("/pengaturan"); revalidatePath("/barang"); };

export async function tambahMaster(jenis: Jenis, nama: string): Promise<Result> {
  await requireOwner();
  const n = nama.trim();
  if (!n) return { error: "Nama wajib diisi." };
  const supabase = await createClient();
  const { error } = await supabase.from(MAP[jenis].tabel).insert({ nama: n });
  if (error) return { error: pesan(error.code, "menyimpan") };
  refresh();
}

export async function ubahMaster(jenis: Jenis, id: number, nama: string): Promise<Result> {
  await requireOwner();
  const n = nama.trim();
  if (!n) return { error: "Nama wajib diisi." };
  const supabase = await createClient();
  const { error } = await supabase.from(MAP[jenis].tabel).update({ nama: n }).eq(MAP[jenis].id, id);
  if (error) return { error: pesan(error.code, "mengubah") };
  refresh();
}

export async function hapusMaster(jenis: Jenis, id: number): Promise<Result> {
  await requireOwner();
  const supabase = await createClient();
  const { error } = await supabase.from(MAP[jenis].tabel).delete().eq(MAP[jenis].id, id);
  if (error) return { error: pesan(error.code, "menghapus") };
  refresh();
}
