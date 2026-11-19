import TransaksiPage, { type TransaksiSearch } from "@/components/TransaksiPage";

export default function BarangKeluarPage({ searchParams }: { searchParams: Promise<TransaksiSearch> }) {
  return <TransaksiPage tipe="keluar" searchParams={searchParams} />;
}
