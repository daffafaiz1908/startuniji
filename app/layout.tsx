import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Beasiswa Hingga 100%* Kuliah S1 Internasional |University of Jakarta International",
  description:
    "Langkah awal untuk bangun karier impianmu. Lulus lebih cepat dengan sistem kuliah 3 semester/tahun. Raih gelar sarjana dalam 3 tahun & beasiswa s.d. 100%* di sini!",
  keywords: [
    "uniji",
    "universitas jakarta international",
    "university jakarta international",
    "jakarta international college",
    "stie jakarta international college",
    "kuliah internasional",
    "kuliah luar negeri",
    "beasiswa",
    "kuliah S1 3 tahun",
    "program studi UNIJI",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="lp-pom-body">{children}</body>
    </html>
  );
}
