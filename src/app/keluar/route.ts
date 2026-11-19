import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Dipakai bila akun yang sedang login ternyata nonaktif: keluar paksa lalu ke halaman login.
export async function GET(request: Request) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/login?error=nonaktif", request.url));
}
