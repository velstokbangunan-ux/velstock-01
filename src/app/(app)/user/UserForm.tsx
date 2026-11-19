"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { simpanUser } from "./actions";
import Avatar from "@/components/Avatar";
import { btn, btnPrimary, field, label } from "@/components/ui";

type U = { id: string; nama: string; username: string; role: "owner" | "gudang"; foto_url: string | null };

/** Perkecil foto menjadi 256x256 JPEG (potong persegi dari tengah) agar ringan. */
async function kecilkan(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  canvas.getContext("2d")!.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 256, 256);
  return new Promise<Blob>((ok, gagal) =>
    canvas.toBlob((b) => (b ? ok(b) : gagal(new Error("gagal"))), "image/jpeg", 0.85)
  );
}

export default function UserForm({ user }: { user?: U }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [nama, setNama] = useState(user?.nama ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"owner" | "gudang">(user?.role ?? "gudang");
  const [show, setShow] = useState(false);
  const [foto, setFoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [hapusFoto, setHapusFoto] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const [pending, start] = useTransition();

  async function pilihFoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setMsg({ ok: false, text: "Pilih berkas gambar (JPG, PNG, atau WebP)." });
    try {
      const kecil = await kecilkan(file);
      if (preview) URL.revokeObjectURL(preview);
      setFoto(kecil);
      setPreview(URL.createObjectURL(kecil));
      setHapusFoto(false);
      setMsg(undefined);
    } catch {
      setMsg({ ok: false, text: "Gambar tidak dapat dibaca." });
    }
  }

  function simpan() {
    setMsg(undefined);
    const fd = new FormData();
    fd.set("id", user?.id ?? "");
    fd.set("nama", nama);
    fd.set("username", username);
    fd.set("password", password);
    fd.set("role", role);
    if (foto) fd.set("foto", new File([foto], "foto.jpg", { type: "image/jpeg" }));
    if (hapusFoto) fd.set("hapus_foto", "1");
    start(async () => {
      const r = await simpanUser(fd);
      if (r && r.error) return setMsg({ ok: false, text: r.error });
      if (user) router.push("/user");
      else {
        setNama(""); setUsername(""); setPassword(""); setRole("gudang");
        setFoto(null); setPreview(null);
        setMsg({ ok: true, text: "User berhasil dibuat." });
      }
    });
  }

  const tampilFoto = hapusFoto ? null : preview ?? user?.foto_url ?? null;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-col items-center gap-2.5 pb-1">
        <Avatar nama={nama || "?"} foto={tampilFoto} size={96} />
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => { pilihFoto(e.target.files?.[0]); e.target.value = ""; }} />
        <div className="flex gap-2">
          <button type="button" className={btn} disabled={pending} onClick={() => input.current?.click()}>Upload</button>
          {(tampilFoto || foto) && (
            <button type="button" className={btn} disabled={pending}
              onClick={() => { setFoto(null); setPreview(null); setHapusFoto(!!user?.foto_url); }}>Hapus foto</button>
          )}
        </div>
      </div>
      <div><label className={label}>Nama Lengkap</label><input value={nama} onChange={(e) => setNama(e.target.value)} className={field} /></div>
      <div>
        <label className={label}>Username{user ? " (tidak dapat diubah)" : ""}</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} disabled={!!user} autoComplete="off" className={field} />
      </div>
      <div>
        <label className={label}>Password{user ? " (kosongkan jika tidak diubah)" : ""}</label>
        <div className="relative">
          <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password" className={field} />
          <button type="button" onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 text-xs font-semibold text-muted">{show ? "Sembunyi" : "Lihat"}</button>
        </div>
      </div>
      <div>
        <label className={label}>Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value as "owner" | "gudang")} className={field}>
          <option value="gudang">Gudang</option><option value="owner">Owner</option>
        </select>
      </div>
      {msg && <p role="alert" className={`rounded-lg px-3 py-2 text-sm font-medium ${msg.ok ? "bg-ok-bg text-ok" : "bg-bad-bg text-bad"}`}>{msg.text}</p>}
      <div className="flex gap-2.5">
        {user && <button className={btn} disabled={pending} onClick={() => router.push("/user")}>Batal</button>}
        <button className={`${btnPrimary} flex-1`} disabled={pending} onClick={simpan}>{pending ? "Menyimpan..." : "Simpan"}</button>
      </div>
    </div>
  );
}
