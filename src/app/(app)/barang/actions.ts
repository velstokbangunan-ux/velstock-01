"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Result = { error?: string } | undefined;
const num = (v: FormDataEntryValue | null) => Number(String(v ?? "").trim() === "" ? 0 : v);

function refresh() {
  revalidatePath("/barang");
  revalidatePath("/dashboard");
}

export async function tambahBarang(fd: FormData): Promise<Result> {
  await requireOwner();
  const kode = String(fd.get("kode") ?? "").trim().toUpperCase();
  const nama = String(fd.get("nama") ?? "").trim();
  const angka = {
    kategori: num(fd.get("id_kategori")), satuan: num(fd.get("id_satuan")), rak: num(fd.get("id_rak")),
    min: num(fd.get("stok_minimum")), beli: num(fd.get("harga_beli")), jual: num(fd.get("harga_jual")),
    awal: num(fd.get("stok_awal")),
  };
  if (!kode || !nama) return { error: "Kode dan nama barang wajib diisi." };
  if (Object.values(angka).some((n) => !Number.isFinite(n) || n < 0)) return { error: "Isian angka tidak valid." };
  if (!angka.kategori || !angka.satuan || !angka.rak) return { error: "Kategori, satuan, dan rak wajib dipilih." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("tambah_barang", {
    p_kode: kode, p_nama: nama, p_kategori: angka.kategori, p_satuan: angka.satuan, p_rak: angka.rak,
    p_min: angka.min, p_beli: angka.beli, p_jual: angka.jual,
    p_aktif: String(fd.get("aktif")) !== "false", p_stok_awal: angka.awal,
  });
  if (error) return { error: error.code === "23505" ? "Kode barang sudah dipakai." : "Gagal menyimpan barang." };
  refresh();
}

export async function setAktifBarang(id: number, aktif: boolean): Promise<Result> {
  await requireOwner();
  const supabase = await createClient();
  const { error } = await supabase.from("barang").update({ aktif }).eq("id_barang", id);
  if (error) return { error: "Gagal mengubah status barang." };
  refresh();
}

export async function ubahHarga(id: number, beli: number, jual: number): Promise<Result> {
  await requireOwner();
  if (!Number.isFinite(beli) || !Number.isFinite(jual) || beli <= 0 || jual <= 0)
    return { error: "Harga harus lebih dari 0." };
  const supabase = await createClient();
  const { data: lama } = await supabase.from("barang").select("harga_beli,harga_jual").eq("id_barang", id).single();
  if (lama && Number(lama.harga_beli) === beli && Number(lama.harga_jual) === jual)
    return { error: "Harga tidak berubah." };
  const { error } = await supabase.from("barang").update({ harga_beli: beli, harga_jual: jual }).eq("id_barang", id);
  if (error) return { error: "Gagal menyimpan harga." };
  refresh();
}
