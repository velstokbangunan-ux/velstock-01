/* eslint-disable @next/next/no-img-element */
// Logo diambil dari berkas public/logo.png (dipakai di sidebar dan halaman login).
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <img
      src="/logo.png"
      alt="VelStock"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 object-contain"
    />
  );
}
