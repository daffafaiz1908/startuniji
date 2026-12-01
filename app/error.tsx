"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="content">
      <h1>Terjadi kesalahan</h1>
      <p>Halaman tidak bisa ditampilkan. Silakan coba lagi.</p>
      <button type="button" onClick={() => reset()}>
        Coba lagi
      </button>
    </main>
  );
}
