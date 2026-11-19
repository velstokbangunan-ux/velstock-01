"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type Result = { error?: string } | undefined;
const TIPE: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Unggah / hapus foto profil. Mengembalikan pesan error bila gagal. */
async function simpanFoto(admin: SupabaseClient, userId: string, file: File | null, hapus: boolean) {
  if (!file && !hapus) return undefined;
  const { data: p } = await admin.from("profiles").select("foto_url").eq("id", userId).single();
  const lama = (p?.foto_url as string | null) ?? null;

  let baru: string | null = null;
  if (file) {
    if (file.size > 1_000_000) return "Ukuran foto maksimal 1 MB.";
    const ext = TIPE[file.type];
    if (!ext) return "Format foto harus JPG, PNG, atau WebP.";
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error } = await admin.storage.from("foto-user").upload(path, file, { contentType: file.type, upsert: false });
    if (error) return `Foto gagal diunggah: ${error.message}`;
    baru = admin.storage.from("foto-user").getPublicUrl(path).data.publicUrl;
  }
  const { error: e2 } = await admin.from("profiles").update({ foto_url: baru }).eq("id", userId);
  if (e2) return "Foto terunggah tetapi gagal disimpan.";
  if (lama) {
    const m = lama.split("/foto-user/")[1];
    if (m) await admin.storage.from("foto-user").remove([m]);
  }
  return undefined;
}

export async function simpanUser(fd: FormData): Promise<Result> {
  const me = await requireOwner();
  const id = String(fd.get("id") ?? "");
  const nama = String(fd.get("nama") ?? "").trim();
  const username = String(fd.get("username") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role = String(fd.get("role") ?? "");
  const f = fd.get("foto");
  const file = f instanceof File && f.size > 0 ? f : null;
  const hapusFoto = fd.get("hapus_foto") === "1";

  if (!nama) return { error: "Nama lengkap wajib diisi." };
  if (role !== "owner" && role !== "gudang") return { error: "Role tidak valid." };

  let admin: SupabaseClient;
  try { admin = createAdminClient(); }
  catch { return { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi di .env.local. Isi lalu mulai ulang server." }; }

  let userId = id;
  if (!id) {
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) return { error: "Username 3-30 karakter: huruf kecil, angka, titik, strip, atau garis bawah." };
    if (password.length < 8) return { error: "Password minimal 8 karakter." };
    const { data, error } = await admin.auth.admin.createUser({
      email: `${username}@velstock.local`, password, email_confirm: true, user_metadata: { nama, username },
    });
    if (error || !data.user) {
      return { error: /already|exists|registered/i.test(error?.message ?? "") ? "Username sudah dipakai." : `Gagal membuat akun: ${error?.message}` };
    }
    userId = data.user.id;
    const { error: e2 } = await admin.from("profiles").update({ nama, role }).eq("id", userId);
    if (e2) return { error: "Akun dibuat, tetapi gagal mengatur role. Edit user tersebut untuk memperbaikinya." };
  } else {
    if (id === me.id && role !== "owner") return { error: "Anda tidak dapat menurunkan role akun sendiri." };
    if (password && password.length < 8) return { error: "Password minimal 8 karakter." };
    const { error } = await admin.from("profiles").update({ nama, role }).eq("id", id);
    if (error) return { error: "Gagal menyimpan perubahan." };
    if (password) {
      const { error: e2 } = await admin.auth.admin.updateUserById(id, { password });
      if (e2) return { error: "Data tersimpan, tetapi password gagal diubah." };
    }
  }

  const galatFoto = await simpanFoto(admin, userId, file, hapusFoto);
  if (galatFoto) return { error: `User tersimpan, tetapi foto bermasalah: ${galatFoto}` };

  revalidatePath("/user");
  revalidatePath("/", "layout");
}

export async function setAktifUser(id: string, aktif: boolean): Promise<Result> {
  const me = await requireOwner();
  if (id === me.id) return { error: "Anda tidak dapat menonaktifkan akun sendiri." };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ aktif }).eq("id", id);
  if (error) return { error: "Gagal mengubah status user." };
  revalidatePath("/user");
}
