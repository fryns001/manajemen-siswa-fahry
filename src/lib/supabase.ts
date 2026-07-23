import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Types matching Supabase schema ───────────────────────────────────────────

export interface DbKelas {
  id: number;
  created_at: string;
  name: string | null;
  tingkat: string | null;
  jurusan: string | null;
  wali_kelas: string | null;
  tahun_ajaran: string | null;
}

export interface DbSiswa {
  id: number;
  created_at: string;
  updated_at: string;
  nis: string;
  nisn: string | null;
  nama: string;
  jenis_kelamin: "L" | "P" | null;
  tempat_lahir: string | null;
  tanggal_lahir: string | null;
  agama: string | null;
  alamat: string | null;
  no_hp: string | null;
  foto_url: string | null;
  kelas_id: number | null;
  status: "aktif" | "lulus" | "pindah" | "keluar" | "dropout";
  kelas?: DbKelas | null;
}

export interface DbPelanggaran {
  id: number;
  created_at: string;
  updated_at: string;
  siswa_id: number;
  tanggal: string;
  kategori: "ringan" | "sedang" | "berat";
  jenis: string;
  deskripsi: string | null;
  poin: number;
  tindak_lanjut: string | null;
  status: "proses" | "selesai" | "ditolak";
  dicatat_oleh: string | null;
  siswa?: DbSiswa | null;
}
