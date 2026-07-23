import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Manajemen Siswa - SMK Negeri 2 Malang",
  description: "Sistem Manajemen Siswa untuk mengelola data siswa, kelas, dan pelanggaran di SMK Negeri 2 Malang",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="antialiased">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
