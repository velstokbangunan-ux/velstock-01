"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function login(
  _prev: { error?: string } | undefined,
  formData: FormData
): Promise<{ error?: string } | undefined> {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) return { error: "Username dan password wajib diisi." };
  if (!/^[a-z0-9._-]+$/.test(username)) return { error: "Username atau password salah." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: `${username}@velstock.local`,
    password,
  });
  if (error || !data.user) return { error: "Username atau password salah." };

  const { data: profil } = await supabase
    .from("profiles")
    .select("aktif")
    .eq("id", data.user.id)
    .single();
  if (!profil?.aktif) {
    await supabase.auth.signOut();
    return { error: "Akun Anda nonaktif. Hubungi Owner." };
  }

  redirect("/dashboard");
}
