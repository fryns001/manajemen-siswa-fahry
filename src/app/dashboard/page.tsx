"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Users, School, TrendingUp, AlertTriangle, Loader2 } from "lucide-react";
import SiswaPerKelasChart from "@/components/charts/SiswaPerKelasChart";
import GenderChart from "@/components/charts/GenderChart";
import TrenPelanggaranChart from "@/components/charts/TrenPelanggaranChart";
import DistribusiTahunChart from "@/components/charts/DistribusiTahunChart";

interface DashboardStats {
  totalSiswa: number;
  totalKelas: number;
  totalPelanggaran: number;
  siswaPerKelas: Record<string, { lakiLaki: number; perempuan: number }>;
  gender: { lakiLaki: number; perempuan: number };
  trenPelanggaran: Record<string, number>;
  jenisPelanggaran: [string, number][];
  tingkatPelanggaran: { ringan: number; sedang: number; berat: number };
  pelanggaranTerbanyak: { nama: string; kelas: string; jumlah: number }[];
  distribusiTahun: { tahun: number; jumlah: number }[];
}

function StatCard({ title, value, subtitle, icon, bgColor, delay }: {
  title: string; value: number; subtitle: string;
  icon: React.ReactNode; bgColor: string; delay: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in-up" style={{ animationDelay: delay, animationFillMode: "both" }}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bgColor }}>{icon}</div>
      </div>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
      <p className="text-xs text-blue-500 font-medium mt-1">{subtitle}</p>
    </div>
  );
}

const BULAN = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      setLoading(true);

      const [
        { data: siswaData },
        { data: kelasData },
        { data: pelanggaranData },
      ] = await Promise.all([
        supabase.from("siswa").select("id, nama, jenis_kelamin, tanggal_lahir, kelas_id, kelas(id, name)"),
        supabase.from("kelas").select("id, name"),
        supabase.from("pelanggaran").select("id, kategori, jenis, tanggal, siswa_id, siswa(nama, kelas(name))"),
      ]);

      const siswaList = siswaData ?? [];
      const kelasList = kelasData ?? [];
      const pelanggaranList = pelanggaranData ?? [];

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const siswaRows = siswaList as any[];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pelanggaranRows = pelanggaranList as any[];

      // Gender
      const lakiLaki = siswaRows.filter((s: {jenis_kelamin:string|null}) => s.jenis_kelamin === "L").length;
      const perempuan = siswaRows.filter((s: {jenis_kelamin:string|null}) => s.jenis_kelamin === "P").length;

      // Siswa per kelas
      const siswaPerKelas: Record<string, { lakiLaki: number; perempuan: number }> = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      kelasList.forEach((k: any) => {
        if (k.name) siswaPerKelas[k.name] = { lakiLaki: 0, perempuan: 0 };
      });
      siswaRows.forEach((s: {jenis_kelamin:string|null; kelas?: {name?:string}|{name?:string}[]|null}) => {
        const kelasRaw = s.kelas;
        const kelasName = Array.isArray(kelasRaw) ? kelasRaw[0]?.name : (kelasRaw as {name?:string}|null)?.name;
        if (kelasName && siswaPerKelas[kelasName]) {
          if (s.jenis_kelamin === "L") siswaPerKelas[kelasName].lakiLaki++;
          else if (s.jenis_kelamin === "P") siswaPerKelas[kelasName].perempuan++;
        }
      });

      // Tren pelanggaran (6 bulan terakhir)
      const now = new Date();
      const trenPelanggaran: Record<string, number> = {};
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        trenPelanggaran[`${BULAN[d.getMonth()]} ${d.getFullYear()}`] = 0;
      }
      pelanggaranRows.forEach((p: {tanggal:string}) => {
        const d = new Date(p.tanggal);
        const key = `${BULAN[d.getMonth()]} ${d.getFullYear()}`;
        if (trenPelanggaran[key] !== undefined) trenPelanggaran[key]++;
      });

      // Jenis pelanggaran
      const jenisMap: Record<string, number> = {};
      pelanggaranRows.forEach((p: {jenis:string}) => { jenisMap[p.jenis] = (jenisMap[p.jenis] || 0) + 1; });
      const jenisPelanggaran = Object.entries(jenisMap).sort((a,b) => b[1]-a[1]).slice(0,5) as [string,number][];

      // Tingkat
      const ringan = pelanggaranRows.filter((p: {kategori:string}) => p.kategori === "ringan").length;
      const sedang = pelanggaranRows.filter((p: {kategori:string}) => p.kategori === "sedang").length;
      const berat  = pelanggaranRows.filter((p: {kategori:string}) => p.kategori === "berat").length;

      // Pelanggaran terbanyak per siswa
      const siswaMap: Record<number, { nama: string; kelas: string; jumlah: number }> = {};
      pelanggaranRows.forEach((p: {siswa_id:number; siswa?: {nama?:string; kelas?: {name?:string}|{name?:string}[]|null}[]|null}) => {
        const siswaArr = Array.isArray(p.siswa) ? p.siswa[0] : p.siswa;
        const kelasRaw = siswaArr?.kelas;
        const kelasName = Array.isArray(kelasRaw) ? kelasRaw[0]?.name : (kelasRaw as {name?:string}|null)?.name;
        if (!siswaMap[p.siswa_id]) {
          siswaMap[p.siswa_id] = { nama: siswaArr?.nama ?? "?", kelas: kelasName ?? "-", jumlah: 0 };
        }
        siswaMap[p.siswa_id].jumlah++;
      });
      const pelanggaranTerbanyak = Object.values(siswaMap).sort((a,b) => b.jumlah - a.jumlah).slice(0,5);

      // Distribusi tahun lahir
      const tahunMap: Record<number, number> = {};
      siswaRows.forEach((s: {tanggal_lahir:string|null}) => {
        if (s.tanggal_lahir) {
          const tahun = new Date(s.tanggal_lahir).getFullYear();
          tahunMap[tahun] = (tahunMap[tahun] || 0) + 1;
        }
      });
      const distribusiTahun = Object.entries(tahunMap)
        .sort((a,b) => Number(a[0]) - Number(b[0]))
        .map(([tahun, jumlah]) => ({ tahun: Number(tahun), jumlah }));

      setStats({
        totalSiswa: siswaList.length,
        totalKelas: kelasList.length,
        totalPelanggaran: pelanggaranList.length,
        siswaPerKelas, gender: { lakiLaki, perempuan },
        trenPelanggaran, jenisPelanggaran,
        tingkatPelanggaran: { ringan, sedang, berat },
        pelanggaranTerbanyak, distribusiTahun,
      });
      setLoading(false);
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const { totalSiswa, totalKelas, totalPelanggaran, siswaPerKelas, gender, trenPelanggaran,
    jenisPelanggaran, tingkatPelanggaran, pelanggaranTerbanyak, distribusiTahun } = stats;

  const rataRata = totalKelas > 0 ? Math.round(totalSiswa / totalKelas) : 0;

  return (
    <div className="space-y-6">
      <div className="animate-fade-in-up" style={{ animationFillMode: "both" }}>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Siswa</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Siswa" value={totalSiswa} subtitle="Siswa Terdaftar" icon={<Users className="w-5 h-5 text-white" />} bgColor="linear-gradient(135deg,#3b82f6,#2563eb)" delay="0.1s" />
        <StatCard title="Kelas" value={totalKelas} subtitle="Kelas Aktif" icon={<School className="w-5 h-5 text-white" />} bgColor="linear-gradient(135deg,#22c55e,#16a34a)" delay="0.2s" />
        <StatCard title="Rata-Rata per Kelas" value={rataRata} subtitle="Siswa per kelas" icon={<TrendingUp className="w-5 h-5 text-white" />} bgColor="linear-gradient(135deg,#f59e0b,#d97706)" delay="0.3s" />
        <StatCard title="Pelanggaran" value={totalPelanggaran} subtitle="Total Pelanggaran" icon={<AlertTriangle className="w-5 h-5 text-white" />} bgColor="linear-gradient(135deg,#ef4444,#dc2626)" delay="0.4s" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in-up" style={{ animationDelay: "0.3s", animationFillMode: "both" }}>
          <div className="flex items-center gap-2 mb-4"><School className="w-5 h-5 text-blue-500" /><h3 className="font-semibold text-gray-800">Siswa per Kelas</h3></div>
          <SiswaPerKelasChart data={siswaPerKelas} />
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in-up" style={{ animationDelay: "0.4s", animationFillMode: "both" }}>
          <div className="flex items-center gap-2 mb-4"><Users className="w-5 h-5 text-blue-500" /><h3 className="font-semibold text-gray-800">Jenis Kelamin</h3></div>
          <GenderChart data={gender} total={totalSiswa} />
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in-up" style={{ animationDelay: "0.3s", animationFillMode: "both" }}>
          <div className="flex items-center gap-2 mb-4"><TrendingUp className="w-5 h-5 text-red-500" /><h3 className="font-semibold text-gray-800">Tren Pelanggaran</h3><span className="text-xs text-gray-400 ml-auto">6 Bulan Terakhir</span></div>
          <TrenPelanggaranChart data={trenPelanggaran} />
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in-up" style={{ animationDelay: "0.4s", animationFillMode: "both" }}>
          <div className="flex items-center gap-2 mb-4"><AlertTriangle className="w-5 h-5 text-red-500" /><h3 className="font-semibold text-gray-800">Jenis Pelanggaran</h3><span className="text-xs text-gray-400 ml-auto">Top 5</span></div>
          <div className="space-y-3 mt-2">
            {jenisPelanggaran.map(([jenis, jumlah], index) => {
              const colors = [
                { bg: "bg-red-100", text: "text-red-700", bar: "#ef4444" },
                { bg: "bg-orange-100", text: "text-orange-700", bar: "#f97316" },
                { bg: "bg-yellow-100", text: "text-yellow-700", bar: "#eab308" },
                { bg: "bg-lime-100", text: "text-lime-700", bar: "#84cc16" },
                { bg: "bg-green-100", text: "text-green-700", bar: "#22c55e" },
              ];
              const color = colors[index] ?? colors[4];
              const max = jenisPelanggaran[0][1];
              return (
                <div key={jenis}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{jenis}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${color.bg} ${color.text}`}>{jumlah}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(jumlah/max)*100}%`, background: color.bar }} />
                  </div>
                </div>
              );
            })}
            {jenisPelanggaran.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Belum ada data pelanggaran.</p>}
          </div>
        </div>
      </div>

      {/* Charts Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in-up" style={{ animationDelay: "0.3s", animationFillMode: "both" }}>
          <div className="flex items-center gap-2 mb-4"><AlertTriangle className="w-5 h-5 text-yellow-500" /><h3 className="font-semibold text-gray-800">Tingkat Pelanggaran</h3></div>
          <div className="grid grid-cols-3 gap-4 mt-2">
            {[
              { label: "Ringan", val: tingkatPelanggaran.ringan, cls: "bg-green-50 border-green-100", circleCls: "bg-green-100", textCls: "text-green-600", labelCls: "text-green-700", pctCls: "text-green-500" },
              { label: "Sedang", val: tingkatPelanggaran.sedang, cls: "bg-yellow-50 border-yellow-100", circleCls: "bg-yellow-100", textCls: "text-yellow-600", labelCls: "text-yellow-700", pctCls: "text-yellow-500" },
              { label: "Berat", val: tingkatPelanggaran.berat, cls: "bg-red-50 border-red-100", circleCls: "bg-red-100", textCls: "text-red-600", labelCls: "text-red-700", pctCls: "text-red-500" },
            ].map(({ label, val, cls, circleCls, textCls, labelCls, pctCls }) => (
              <div key={label} className={`text-center p-4 rounded-xl border ${cls}`}>
                <div className={`w-12 h-12 mx-auto mb-2 rounded-full ${circleCls} flex items-center justify-center`}>
                  <span className={`text-xl font-bold ${textCls}`}>{val}</span>
                </div>
                <p className={`text-sm font-semibold ${labelCls}`}>{label}</p>
                <p className={`text-xs mt-0.5 ${pctCls}`}>{totalPelanggaran > 0 ? ((val/totalPelanggaran)*100).toFixed(0) : 0}%</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in-up" style={{ animationDelay: "0.4s", animationFillMode: "both" }}>
          <div className="flex items-center gap-2 mb-4"><AlertTriangle className="w-5 h-5 text-orange-500" /><h3 className="font-semibold text-gray-800">Pelanggaran Terbanyak</h3><span className="text-xs text-gray-400 ml-auto">Per Siswa</span></div>
          <div className="space-y-3 mt-2">
            {pelanggaranTerbanyak.map((item, i) => (
              <div key={item.nama} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${i===0?"bg-red-500":i===1?"bg-orange-500":"bg-yellow-500"}`}>{i+1}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{item.nama}</p>
                  <p className="text-xs text-gray-400">{item.kelas}</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-gray-800">{item.jumlah}</span>
                  <p className="text-xs text-gray-400">pelanggaran</p>
                </div>
              </div>
            ))}
            {pelanggaranTerbanyak.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Belum ada data.</p>}
          </div>
        </div>
      </div>

      {/* Distribusi Tahun Lahir */}
      {distribusiTahun.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in-up" style={{ animationDelay: "0.3s", animationFillMode: "both" }}>
          <div className="flex items-center gap-2 mb-4"><Users className="w-5 h-5 text-purple-500" /><h3 className="font-semibold text-gray-800">Distribusi Tahun Kelahiran</h3><span className="text-xs text-gray-400 ml-auto">{distribusiTahun.length} Tahun</span></div>
          <DistribusiTahunChart data={distribusiTahun} />
          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-sm font-medium text-gray-500 mb-3">Detail Distribusi</p>
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              {distribusiTahun.map((d, i) => {
                const dotColors = ["#3b82f6","#8b5cf6","#f59e0b","#22c55e","#ef4444","#ec4899"];
                const total = distribusiTahun.reduce((sum, x) => sum + x.jumlah, 0);
                return (
                  <div key={d.tahun} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: dotColors[i % dotColors.length] }} />
                    <span className="text-sm font-semibold text-gray-700">{d.tahun}</span>
                    <span className="text-sm text-gray-500 ml-2">{d.jumlah}</span>
                    <span className="text-sm text-gray-400">{((d.jumlah/total)*100).toFixed(1)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
