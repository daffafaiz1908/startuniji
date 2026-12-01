import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content">
      <h1>Halaman tidak ditemukan</h1>
      <p>Tautan ini tidak mengarah ke halaman yang tersedia.</p>
      <Link href="/">Kembali ke beranda</Link>
    </main>
  );
}
