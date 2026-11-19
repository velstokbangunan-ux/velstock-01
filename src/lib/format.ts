export const rupiah = (n: number | string | null | undefined) =>
  n === null || n === undefined ? "-" : "Rp" + Math.round(Number(n)).toLocaleString("id-ID");

export const angka = (n: number | string | null | undefined) =>
  Number(n ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 2 });

function bagian(iso: string) {
  const p = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { d: g("day"), m: g("month"), y: g("year"), h: g("hour"), mi: g("minute") };
}

/** 12/10/2026, 11:20 WIB */
export const tglWaktu = (iso: string) => {
  const t = bagian(iso);
  return `${t.d}/${t.m}/${t.y}, ${t.h}:${t.mi} WIB`;
};

/** dari "2026-10-12" menjadi "12/10/2026" */
export const tglSaja = (ymd: string) => ymd.split("-").reverse().join("/");
