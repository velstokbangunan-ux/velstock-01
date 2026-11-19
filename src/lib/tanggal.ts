/** Tanggal hari ini di WIB, format YYYY-MM-DD */
export const hariIni = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
