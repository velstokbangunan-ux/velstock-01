import TransaksiPage, { type TransaksiSearch } from "@/components/TransaksiPage";

export default function BarangMasukPage({ searchParams }: { searchParams: Promise<TransaksiSearch> }) {
  return <TransaksiPage tipe="masuk" searchParams={searchParams} />;
}
