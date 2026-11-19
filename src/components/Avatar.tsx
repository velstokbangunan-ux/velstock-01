export default function Avatar({ nama, foto, size = 36 }: { nama: string; foto?: string | null; size?: number }) {
  const style = { width: size, height: size };
  if (foto) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={foto} alt={nama} style={style} className="shrink-0 rounded-full object-cover" />;
  }
  return (
    <span style={{ ...style, fontSize: size * 0.42 }} className="grid shrink-0 place-items-center rounded-full bg-brand font-bold text-white">
      {nama.charAt(0).toUpperCase()}
    </span>
  );
}
