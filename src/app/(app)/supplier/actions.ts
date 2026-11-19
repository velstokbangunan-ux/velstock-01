"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Result = { error?: string } | undefined;
const refresh = () => { revalidatePath("/supplier"); revalidatePath("/barang-masuk"); };

export async function simpanSupplier(p: {
  id?: number; nama: string; kontak: string; telepon: string; aktif: boolean;
}): Promise<Result> {
  await requireOwner();
  const nama = p.nama.trim();
  if (!nama) return { error: "Nama supplier wajib diisi." };
  const data = { nama, kontak: p.kontak.trim() || null, telepon: p.telepon.trim() || null, aktif: p.aktif };
  const supabase = await createClient();
  const { error } = p.id
    ? await supabase.from("supplier").update(data).eq("id_supplier", p.id)
    : await supabase.from("supplier").insert(data);
  if (error) return { error: "Gagal menyimpan supplier." };
  refresh();
}

export async function tambahBarangSupplier(idSupplier: number, idBarang: number): Promise<Result> {
  await requireOwner();
  if (!idBarang) return { error: "Pilih barang terlebih dahulu." };
  const supabase = await createClient();
  const { error } = await supabase.from("supplier_barang").insert({ id_supplier: idSupplier, id_barang: idBarang });
  if (error) return { error: error.code === "23505" ? "Barang sudah terdaftar." : "Gagal menambah barang." };
  refresh();
}

export async function hapusBarangSupplier(idSupplier: number, idBarang: number): Promise<Result> {
  await requireOwner();
  const supabase = await createClient();
  const { error } = await supabase.from("supplier_barang").delete().eq("id_supplier", idSupplier).eq("id_barang", idBarang);
  if (error) return { error: "Gagal menghapus barang." };
  refresh();
}
