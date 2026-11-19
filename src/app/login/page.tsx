import { LogoMark } from "@/components/Logo";
import LoginForm from "./LoginForm";
export const instant = false

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError = error === "nonaktif" ? "Akun Anda nonaktif. Hubungi Owner." : undefined;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden items-center overflow-hidden p-14 text-white [background:linear-gradient(155deg,#0A1B3D_0%,#12305F_58%,#1F4E9C_130%)] lg:flex">
        <div className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] [background-size:44px_44px]" />
        <div className="relative max-w-[440px]">
          <div className="mb-11 flex items-center gap-3 text-3xl font-bold">
            <LogoMark size={46} />
            <span>Vel<span className="text-[#7BA2F3]">Stock</span></span>
          </div>
          <h1 className="mb-3.5 text-[32px] font-bold leading-tight">Stok toko bangunan, tercatat rapi dan akurat.</h1>
          <p className="mb-7 text-[15px] text-[#B6C6E3]">Satu tempat untuk memantau barang, mencatat transaksi, dan membaca laporan.</p>
          <ul className="text-[#DCE6F7]">
            {["Pantau stok dan batas minimum", "Catat barang masuk dan keluar", "Laporan transaksi siap dipakai"].map((t) => (
              <li key={t} className="relative border-t border-white/10 py-3 pl-8 before:absolute before:left-0.5 before:top-[18px] before:size-3 before:rounded-[3px] before:bg-[#7BA2F3]">{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid place-items-center p-7">
        <div className="w-full max-w-[400px] rounded-2xl border border-line bg-surface p-9 shadow-[0_14px_44px_rgba(12,33,69,.1)]">
          <div className="mb-6 flex items-center justify-center gap-2.5 text-2xl font-bold lg:hidden">
            <LogoMark size={38} />
            <span>Vel<span className="text-brand">Stock</span></span>
          </div>
          <h2 className="mb-1 text-[28px] font-bold">Login</h2>
          <p className="mb-6 text-sm text-muted">Masuk untuk melanjutkan ke VelStock.</p>
          <LoginForm initialError={initialError} />
        </div>
      </div>
    </div>
  );
}
