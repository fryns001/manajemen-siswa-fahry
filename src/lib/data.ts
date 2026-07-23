// Demo data for the student management system

export interface Siswa {
  id: number;
  nama: string;
  nis: string;
  kelas: string;
  jenisKelamin: "Laki-laki" | "Perempuan";
  tahunLahir: number;
  alamat: string;
  telepon: string;
}

export interface Kelas {
  id: number;
  nama: string;
  waliKelas: string;
  jumlahSiswa: number;
}

export interface Pelanggaran {
  id: number;
  siswaId: number;
  namaSiswa: string;
  nis: string;
  kelas: string;
  jenis: string;
  tingkat: "Ringan" | "Sedang" | "Berat";
  poin: number;
  tanggal: string;
  waktu: string;
  lokasi: string;
  keterangan: string;
  foto: string;
  status: "Aktif" | "Selesai";
}

export const daftarKelas: Kelas[] = [
  { id: 1, nama: "X RPL 1", waliKelas: "Budi Santoso, S.Pd", jumlahSiswa: 3 },
  { id: 2, nama: "X RPL 2", waliKelas: "Siti Aminah, S.Pd", jumlahSiswa: 3 },
  { id: 3, nama: "XI RPL 1", waliKelas: "Ahmad Fauzi, S.Kom", jumlahSiswa: 3 },
  { id: 4, nama: "XI RPL 2", waliKelas: "Dewi Lestari, S.Pd", jumlahSiswa: 3 },
  {
    id: 5,
    nama: "XII RPL 1",
    waliKelas: "Hendra Wijaya, S.Kom",
    jumlahSiswa: 3,
  },
  { id: 6, nama: "XII RPL 2", waliKelas: "Ratna Sari, S.Pd", jumlahSiswa: 3 },
];

export const daftarSiswa: Siswa[] = [
  { id: 1, nama: "Ahmad Rizki", nis: "2024001", kelas: "X RPL 1", jenisKelamin: "Laki-laki", tahunLahir: 2008, alamat: "Jl. Merdeka No. 10", telepon: "081234567001" },
  { id: 2, nama: "Budi Prasetyo", nis: "2024002", kelas: "X RPL 1", jenisKelamin: "Laki-laki", tahunLahir: 2009, alamat: "Jl. Sudirman No. 5", telepon: "081234567002" },
  { id: 3, nama: "Citra Dewi", nis: "2024003", kelas: "X RPL 1", jenisKelamin: "Perempuan", tahunLahir: 2008, alamat: "Jl. Diponegoro No. 15", telepon: "081234567003" },
  { id: 4, nama: "Dian Permata", nis: "2024004", kelas: "X RPL 2", jenisKelamin: "Perempuan", tahunLahir: 2009, alamat: "Jl. Ahmad Yani No. 20", telepon: "081234567004" },
  { id: 5, nama: "Eko Saputra", nis: "2024005", kelas: "X RPL 2", jenisKelamin: "Laki-laki", tahunLahir: 2008, alamat: "Jl. Gatot Subroto No. 8", telepon: "081234567005" },
  { id: 6, nama: "Fitri Handayani", nis: "2024006", kelas: "X RPL 2", jenisKelamin: "Perempuan", tahunLahir: 2009, alamat: "Jl. Veteran No. 12", telepon: "081234567006" },
  { id: 7, nama: "Gilang Ramadhan", nis: "2024007", kelas: "XI RPL 1", jenisKelamin: "Laki-laki", tahunLahir: 2007, alamat: "Jl. Pahlawan No. 3", telepon: "081234567007" },
  { id: 8, nama: "Hana Safitri", nis: "2024008", kelas: "XI RPL 1", jenisKelamin: "Perempuan", tahunLahir: 2008, alamat: "Jl. Kartini No. 7", telepon: "081234567008" },
  { id: 9, nama: "Irfan Hakim", nis: "2024009", kelas: "XI RPL 1", jenisKelamin: "Laki-laki", tahunLahir: 2007, alamat: "Jl. Hasanuddin No. 11", telepon: "081234567009" },
  { id: 10, nama: "Jasmine Putri", nis: "2024010", kelas: "XI RPL 2", jenisKelamin: "Perempuan", tahunLahir: 2008, alamat: "Jl. Slamet Riyadi No. 9", telepon: "081234567010" },
  { id: 11, nama: "Kevin Aditya", nis: "2024011", kelas: "XI RPL 2", jenisKelamin: "Laki-laki", tahunLahir: 2007, alamat: "Jl. Pemuda No. 14", telepon: "081234567011" },
  { id: 12, nama: "Lina Marlina", nis: "2024012", kelas: "XI RPL 2", jenisKelamin: "Perempuan", tahunLahir: 2008, alamat: "Jl. Cendrawasih No. 6", telepon: "081234567012" },
  { id: 13, nama: "Muhammad Farel", nis: "2024013", kelas: "XII RPL 1", jenisKelamin: "Laki-laki", tahunLahir: 2006, alamat: "Jl. Garuda No. 18", telepon: "081234567013" },
  { id: 14, nama: "Nadia Rahma", nis: "2024014", kelas: "XII RPL 1", jenisKelamin: "Perempuan", tahunLahir: 2007, alamat: "Jl. Rajawali No. 22", telepon: "081234567014" },
  { id: 15, nama: "Oscar Pratama", nis: "2024015", kelas: "XII RPL 1", jenisKelamin: "Laki-laki", tahunLahir: 2006, alamat: "Jl. Nusantara No. 4", telepon: "081234567015" },
  { id: 16, nama: "Putri Ayu", nis: "2024016", kelas: "XII RPL 2", jenisKelamin: "Perempuan", tahunLahir: 2007, alamat: "Jl. Melati No. 16", telepon: "081234567016" },
  { id: 17, nama: "Rafi Ardiansyah", nis: "2024017", kelas: "XII RPL 2", jenisKelamin: "Laki-laki", tahunLahir: 2006, alamat: "Jl. Mawar No. 13", telepon: "081234567017" },
  { id: 18, nama: "Salsabila Nurul", nis: "2024018", kelas: "XII RPL 2", jenisKelamin: "Perempuan", tahunLahir: 2007, alamat: "Jl. Dahlia No. 21", telepon: "081234567018" },
];

export const daftarPelanggaran: Pelanggaran[] = [
  { id: 1, siswaId: 2, namaSiswa: "Budi Prasetyo", nis: "2024002", kelas: "X RPL 1", jenis: "Tidak Mengerjakan Tugas", tingkat: "Ringan", poin: 5, tanggal: "2026-07-08", waktu: "08:30", lokasi: "Ruang Kelas", keterangan: "Tidak mengumpulkan PR Matematika", foto: "", status: "Selesai" },
  { id: 2, siswaId: 1, namaSiswa: "Ahmad Rizki Pratama", nis: "2024001", kelas: "X RPL 1", jenis: "Terlambat Masuk Kelas", tingkat: "Ringan", poin: 10, tanggal: "2026-07-05", waktu: "07:15", lokasi: "Gerbang Sekolah", keterangan: "Terlambat masuk kelas 15 menit", foto: "", status: "Aktif" },
  { id: 3, siswaId: 7, namaSiswa: "Galih Saputra", nis: "2024007", kelas: "XI RPL 1", jenis: "Membolos", tingkat: "Sedang", poin: 25, tanggal: "2026-06-18", waktu: "10:00", lokasi: "Kantin", keterangan: "Membolos jam pelajaran ke-3 dan ke-4", foto: "", status: "Aktif" },
  { id: 4, siswaId: 5, namaSiswa: "Eko Prasetyo", nis: "2024005", kelas: "X RPL 2", jenis: "Seragam Tidak Lengkap", tingkat: "Ringan", poin: 5, tanggal: "2026-06-12", waktu: "07:00", lokasi: "Lapangan Upacara", keterangan: "Tidak memakai dasi saat upacara", foto: "", status: "Selesai" },
  { id: 5, siswaId: 11, namaSiswa: "Krisna Aditya", nis: "2024011", kelas: "XI RPL 2", jenis: "Menggunakan HP saat Pelajaran", tingkat: "Sedang", poin: 15, tanggal: "2026-05-15", waktu: "09:45", lokasi: "Ruang Kelas", keterangan: "Kedapatan bermain HP saat pelajaran berlangsung", foto: "", status: "Selesai" },
  { id: 6, siswaId: 9, namaSiswa: "Irfan Maulana", nis: "2024009", kelas: "XI RPL 1", jenis: "Terlambat Masuk Kelas", tingkat: "Ringan", poin: 10, tanggal: "2026-05-03", waktu: "07:20", lokasi: "Gerbang Sekolah", keterangan: "Terlambat 20 menit", foto: "", status: "Selesai" },
  { id: 7, siswaId: 3, namaSiswa: "Siti Nurhaliza", nis: "2024003", kelas: "X RPL 1", jenis: "Terlambat Masuk Kelas", tingkat: "Ringan", poin: 10, tanggal: "2026-04-21", waktu: "07:10", lokasi: "Gerbang Sekolah", keterangan: "Terlambat 10 menit", foto: "", status: "Selesai" },
  { id: 8, siswaId: 13, namaSiswa: "Miko Ardiansyah", nis: "2024013", kelas: "XII RPL 1", jenis: "Merokok", tingkat: "Berat", poin: 50, tanggal: "2026-04-07", waktu: "11:30", lokasi: "Toilet Sekolah", keterangan: "Kedapatan merokok di toilet", foto: "", status: "Selesai" },
  { id: 9, siswaId: 17, namaSiswa: "Rafi Hidayat", nis: "2024017", kelas: "XII RPL 2", jenis: "Tidak Mengerjakan Tugas", tingkat: "Ringan", poin: 5, tanggal: "2026-03-25", waktu: "08:00", lokasi: "Ruang Kelas", keterangan: "Tidak mengumpulkan tugas 3x berturut-turut", foto: "", status: "Selesai" },
  { id: 10, siswaId: 15, namaSiswa: "Oscar Firmansyah", nis: "2024015", kelas: "XII RPL 1", jenis: "Berkelahi", tingkat: "Berat", poin: 75, tanggal: "2026-03-10", waktu: "12:15", lokasi: "Kantin", keterangan: "Berkelahi dengan teman sekelas", foto: "", status: "Selesai" },
  { id: 11, siswaId: 4, namaSiswa: "Dian Permata", nis: "2024004", kelas: "X RPL 2", jenis: "Terlambat Masuk Kelas", tingkat: "Ringan", poin: 10, tanggal: "2026-02-28", waktu: "07:25", lokasi: "Gerbang Sekolah", keterangan: "Terlambat 25 menit", foto: "", status: "Selesai" },
  { id: 12, siswaId: 8, namaSiswa: "Hana Safitri", nis: "2024008", kelas: "XI RPL 1", jenis: "Vandalisme", tingkat: "Berat", poin: 50, tanggal: "2026-02-15", waktu: "13:00", lokasi: "Ruang Kelas", keterangan: "Mencoret-coret meja", foto: "", status: "Selesai" },
];

// Helper functions for dashboard statistics
export function getTotalSiswa() {
  return daftarSiswa.length;
}

export function getTotalKelas() {
  return daftarKelas.length;
}

export function getRataRataPerKelas() {
  return Math.round(daftarSiswa.length / daftarKelas.length);
}

export function getTotalPelanggaran() {
  return daftarPelanggaran.length;
}

export function getSiswaPerKelas() {
  const kelasMap: Record<string, { lakiLaki: number; perempuan: number }> = {};
  daftarKelas.forEach((k) => {
    kelasMap[k.nama] = { lakiLaki: 0, perempuan: 0 };
  });
  daftarSiswa.forEach((s) => {
    if (kelasMap[s.kelas]) {
      if (s.jenisKelamin === "Laki-laki") {
        kelasMap[s.kelas].lakiLaki++;
      } else {
        kelasMap[s.kelas].perempuan++;
      }
    }
  });
  return kelasMap;
}

export function getGenderDistribution() {
  const lakiLaki = daftarSiswa.filter(
    (s) => s.jenisKelamin === "Laki-laki",
  ).length;
  const perempuan = daftarSiswa.filter(
    (s) => s.jenisKelamin === "Perempuan",
  ).length;
  return { lakiLaki, perempuan };
}

export function getTrenPelanggaran() {
  const bulanMap: Record<string, number> = {};
  const bulanNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  // Last 6 months
  for (let i = 5; i >= 0; i--) {
    const date = new Date(2026, 6 - i, 1); // July 2026 as current
    const key = `${bulanNames[date.getMonth()]} ${date.getFullYear()}`;
    bulanMap[key] = 0;
  }

  daftarPelanggaran.forEach((p) => {
    const date = new Date(p.tanggal);
    const key = `${bulanNames[date.getMonth()]} ${date.getFullYear()}`;
    if (bulanMap[key] !== undefined) {
      bulanMap[key]++;
    }
  });

  return bulanMap;
}

export function getJenisPelanggaran() {
  const jenisMap: Record<string, number> = {};
  daftarPelanggaran.forEach((p) => {
    jenisMap[p.jenis] = (jenisMap[p.jenis] || 0) + 1;
  });
  // Sort by count desc
  return Object.entries(jenisMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
}

export function getTingkatPelanggaran() {
  const ringan = daftarPelanggaran.filter((p) => p.tingkat === "Ringan").length;
  const sedang = daftarPelanggaran.filter((p) => p.tingkat === "Sedang").length;
  const berat = daftarPelanggaran.filter((p) => p.tingkat === "Berat").length;
  return { ringan, sedang, berat };
}

export function getPelanggaranTerbanyak() {
  const siswaMap: Record<
    string,
    { nama: string; kelas: string; jumlah: number }
  > = {};
  daftarPelanggaran.forEach((p) => {
    if (!siswaMap[p.namaSiswa]) {
      siswaMap[p.namaSiswa] = { nama: p.namaSiswa, kelas: p.kelas, jumlah: 0 };
    }
    siswaMap[p.namaSiswa].jumlah++;
  });
  return Object.values(siswaMap)
    .sort((a, b) => b.jumlah - a.jumlah)
    .slice(0, 5);
}

export function getDistribusiTahunLahir() {
  const tahunMap: Record<number, number> = {};
  daftarSiswa.forEach((s) => {
    tahunMap[s.tahunLahir] = (tahunMap[s.tahunLahir] || 0) + 1;
  });
  return Object.entries(tahunMap)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([tahun, jumlah]) => ({ tahun: Number(tahun), jumlah }));
}
