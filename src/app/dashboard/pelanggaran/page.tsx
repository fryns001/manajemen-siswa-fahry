"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase, type DbPelanggaran, type DbSiswa } from "@/lib/supabase";
import { Search, Plus, Filter, ChevronLeft, ChevronRight, X, Eye, Pencil, Trash2, FileSpreadsheet, FileText, Loader2 } from "lucide-react";

type ModalType = "add" | "edit" | "detail" | "delete" | null;

interface PelanggaranForm {
  siswa_id: string;
  tanggal: string;
  kategori: "ringan" | "sedang" | "berat";
  jenis: string;
  deskripsi: string;
  poin: number;
  tindak_lanjut: string;
  status: "proses" | "selesai" | "ditolak";
}

const emptyForm: PelanggaranForm = {
  siswa_id: "", tanggal: "", kategori: "ringan", jenis: "",
  deskripsi: "", poin: 10, tindak_lanjut: "", status: "proses",
};

const kategoriPoin: Record<string, number> = { ringan: 10, sedang: 25, berat: 50 };

export default function PelanggaranPage() {
  const [list, setList] = useState<DbPelanggaran[]>([]);
  const [siswaList, setSiswaList] = useState<DbSiswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [filterKategori, setFilterKategori] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<ModalType>(null);
  const [selected, setSelected] = useState<DbPelanggaran | null>(null);
  const [form, setForm] = useState<PelanggaranForm>(emptyForm);

  const fetchSiswa = useCallback(async () => {
    const { data } = await supabase.from("siswa").select("id, nama, nis, kelas_id, kelas(name)").order("nama");
    setSiswaList((data as unknown as DbSiswa[]) ?? []);
  }, []);

  const fetchPelanggaran = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("pelanggaran")
      .select("*, siswa(id, nama, nis, kelas(name))")
      .order("tanggal", { ascending: false });
    if (error) setError("Gagal memuat data: " + error.message);
    else setList((data as DbPelanggaran[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchSiswa(); fetchPelanggaran(); }, [fetchSiswa, fetchPelanggaran]);

  const filtered = list.filter((p) => {
    const q = search.toLowerCase();
    const nama = p.siswa?.nama?.toLowerCase() ?? "";
    const nis = p.siswa?.nis ?? "";
    const kelas = (p.siswa?.kelas as { name?: string } | null)?.name?.toLowerCase() ?? "";
    const matchSearch = nama.includes(q) || nis.includes(q) || kelas.includes(q) || p.jenis.toLowerCase().includes(q);
    const matchKategori = filterKategori ? p.kategori === filterKategori : true;
    const matchStatus = filterStatus ? p.status === filterStatus : true;
    return matchSearch && matchKategori && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const closeModal = () => { setModal(null); setSelected(null); };

  const openEdit = (p: DbPelanggaran) => {
    setSelected(p);
    setForm({ siswa_id: String(p.siswa_id), tanggal: p.tanggal, kategori: p.kategori, jenis: p.jenis, deskripsi: p.deskripsi ?? "", poin: p.poin, tindak_lanjut: p.tindak_lanjut ?? "", status: p.status });
    setModal("edit");
  };

  const handleSave = async () => {
    if (!form.siswa_id || !form.jenis || !form.tanggal) return;
    setSaving(true);
    const payload = { siswa_id: Number(form.siswa_id), tanggal: form.tanggal, kategori: form.kategori, jenis: form.jenis, deskripsi: form.deskripsi || null, poin: form.poin, tindak_lanjut: form.tindak_lanjut || null, status: form.status };
    const { error } = modal === "add"
      ? await supabase.from("pelanggaran").insert(payload)
      : await supabase.from("pelanggaran").update(payload).eq("id", selected!.id);
    if (error) setError("Gagal menyimpan: " + error.message);
    else { closeModal(); await fetchPelanggaran(); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    const { error } = await supabase.from("pelanggaran").delete().eq("id", selected.id);
    if (error) setError("Gagal menghapus: " + error.message);
    else { closeModal(); await fetchPelanggaran(); }
    setSaving(false);
  };

  const exportCSV = () => {
    const headers = ["No","Nama Siswa","NIS","Kelas","Jenis","Kategori","Poin","Tanggal","Status"];
    const rows = filtered.map((p, i) => [
      i+1,
      p.siswa?.nama ?? "-",
      p.siswa?.nis ?? "-",
      (p.siswa?.kelas as {name?:string}|null)?.name ?? "-",
      `"${p.jenis}"`,
      p.kategori,
      p.poin,
      p.tanggal,
      p.status,
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], {type:"text/csv;charset=utf-8;"}));
    a.download = `pelanggaran_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  const exportPDF = () => {
    const rows = filtered.map((p, i) => `
      <tr>
        <td>${i+1}</td>
        <td>${p.siswa?.nama ?? "-"}</td>
        <td>${p.siswa?.nis ?? "-"}</td>
        <td>${(p.siswa?.kelas as {name?:string}|null)?.name ?? "-"}</td>
        <td>${p.jenis}</td>
        <td style="text-transform:capitalize">${p.kategori}</td>
        <td>${p.poin}</td>
        <td>${p.tanggal}</td>
        <td style="text-transform:capitalize">${p.status}</td>
      </tr>`).join("");
    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Data Pelanggaran</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; }
    h1 { font-size: 16px; font-weight: bold; margin-bottom: 4px; }
    p  { font-size: 12px; color: #64748b; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #3b82f6; color: #fff; padding: 7px 8px; text-align: left; }
    td { border: 1px solid #e2e8f0; padding: 6px 8px; }
    tr:nth-child(even) td { background: #f8fafc; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>Data Pelanggaran Siswa</h1>
  <p>SMK Negeri 2 Malang &nbsp;|&nbsp; Dicetak: ${new Date().toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"})}</p>
  <table>
    <thead>
      <tr><th>No</th><th>Nama Siswa</th><th>NIS</th><th>Kelas</th><th>Jenis Pelanggaran</th><th>Kategori</th><th>Poin</th><th>Tanggal</th><th>Status</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
    const w = window.open("", "_blank");
    if (!w) { alert("Popup diblokir browser. Izinkan popup untuk export PDF."); return; }
    w.document.write(html);
    w.document.close();
    w.onload = () => { w.focus(); w.print(); };
  };

  const kategoriColor = (k: string) =>
    k === "ringan" ? "bg-green-50 text-green-600 border-green-200" :
    k === "sedang" ? "bg-yellow-50 text-yellow-600 border-yellow-200" :
    "bg-red-50 text-red-600 border-red-200";
  const statusColor = (s: string) =>
    s === "proses" ? "bg-orange-50 text-orange-600" :
    s === "selesai" ? "bg-emerald-50 text-emerald-600" :
    "bg-gray-50 text-gray-500";
  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Data Pelanggaran</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-3 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={exportCSV} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-green-700 bg-green-50 border border-green-200 hover:bg-green-100 cursor-pointer"><FileSpreadsheet className="w-3.5 h-3.5" />Export Excel</button>
        <button onClick={exportPDF} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 cursor-pointer"><FileText className="w-3.5 h-3.5" />Export PDF</button>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Cari..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
        </div>
        <button onClick={() => setShowFilter(!showFilter)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border cursor-pointer ${showFilter || filterKategori || filterStatus ? "bg-blue-50 border-blue-200 text-blue-600" : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"}`}><Filter className="w-4 h-4" />Filter</button>
        <div className="flex items-center gap-3 sm:ml-auto">
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none">
            {[5,10,25,50].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          <button onClick={() => { setForm(emptyForm); setModal("add"); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium shadow-md shadow-blue-500/20 hover:shadow-lg cursor-pointer" style={{background:"linear-gradient(135deg,#3b82f6,#2563eb)"}}><Plus className="w-4 h-4" />Tambah Pelanggaran</button>
        </div>
      </div>

      {showFilter && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Kategori</label>
            <select value={filterKategori} onChange={(e) => { setFilterKategori(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">Semua</option><option value="ringan">Ringan</option><option value="sedang">Sedang</option><option value="berat">Berat</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
            <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">Semua</option><option value="proses">Proses</option><option value="selesai">Selesai</option><option value="ditolak">Ditolak</option>
            </select>
          </div>
          {(filterKategori || filterStatus) && <button onClick={() => { setFilterKategori(""); setFilterStatus(""); setPage(1); }} className="text-xs text-red-500 hover:text-red-600 cursor-pointer">Reset</button>}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-blue-50/60">
                {["No","Nama Siswa","NIS","Kelas","Jenis Pelanggaran","Kategori","Poin","Tanggal","Status","Aksi"].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-blue-700 text-xs whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="text-center py-14"><Loader2 className="w-6 h-6 animate-spin text-blue-500 mx-auto mb-2" /><p className="text-sm text-gray-400">Memuat data...</p></td></tr>
              ) : paginated.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-10 text-gray-400">Tidak ada pelanggaran ditemukan.</td></tr>
              ) : paginated.map((p, i) => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-blue-50/20 transition-colors">
                  <td className="px-4 py-3 text-gray-500">{(page-1)*perPage+i+1}</td>
                  <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{p.siswa?.nama ?? "-"}</td>
                  <td className="px-4 py-3 font-mono text-gray-600 text-xs">{p.siswa?.nis ?? "-"}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{(p.siswa?.kelas as {name?:string}|null)?.name ?? "-"}</td>
                  <td className="px-4 py-3 text-gray-700 max-w-[180px] truncate" title={p.jenis}>{p.jenis}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize border ${kategoriColor(p.kategori)}`}>{p.kategori}</span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-700">{p.poin}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{p.tanggal}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${statusColor(p.status)}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => { setSelected(p); setModal("detail"); }}
                        title="Detail"
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEdit(p)}
                        title="Edit"
                        className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => { setSelected(p); setModal("delete"); }}
                        title="Hapus"
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-3 border-t border-gray-100 gap-2">
          <p className="text-xs text-gray-400">Menampilkan {paginated.length} dari {filtered.length} data</p>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"><ChevronLeft className="w-3.5 h-3.5" />Sebelumnya</button>
              <span className="px-3 py-1.5 text-xs font-medium text-gray-500">{page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages} className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer flex items-center gap-1">Berikutnya<ChevronRight className="w-3.5 h-3.5" /></button>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(modal === "add" || modal === "edit") && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">{modal === "add" ? "Tambah Pelanggaran" : "Edit Pelanggaran"}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Siswa <span className="text-red-500">*</span></label>
                <select value={form.siswa_id} onChange={(e) => setForm({...form, siswa_id: e.target.value})} className={inputCls}>
                  <option value="">Pilih Siswa</option>
                  {siswaList.map(s => <option key={s.id} value={s.id}>{s.nama} — {s.nis}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Pelanggaran <span className="text-red-500">*</span></label>
                <input type="text" value={form.jenis} onChange={(e) => setForm({...form, jenis: e.target.value})} className={inputCls} placeholder="Jenis pelanggaran" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                <select value={form.kategori} onChange={(e) => { const k = e.target.value as PelanggaranForm["kategori"]; setForm({...form, kategori: k, poin: kategoriPoin[k]}); }} className={inputCls}>
                  <option value="ringan">Ringan</option><option value="sedang">Sedang</option><option value="berat">Berat</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Poin</label>
                <input type="number" value={form.poin} onChange={(e) => setForm({...form, poin: Number(e.target.value)})} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal <span className="text-red-500">*</span></label>
                <input type="date" value={form.tanggal} onChange={(e) => setForm({...form, tanggal: e.target.value})} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value as PelanggaranForm["status"]})} className={inputCls}>
                  <option value="proses">Proses</option><option value="selesai">Selesai</option><option value="ditolak">Ditolak</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={(e) => setForm({...form, deskripsi: e.target.value})} rows={3} className={inputCls + " resize-none"} placeholder="Deskripsi pelanggaran" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Tindak Lanjut</label>
                <textarea value={form.tindak_lanjut} onChange={(e) => setForm({...form, tindak_lanjut: e.target.value})} rows={2} className={inputCls + " resize-none"} placeholder="Tindak lanjut" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button onClick={closeModal} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Batal</button>
              <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl text-sm font-medium text-white shadow-md shadow-blue-500/20 cursor-pointer flex items-center gap-2 disabled:opacity-70" style={{background:"linear-gradient(135deg,#3b82f6,#2563eb)"}}>
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {modal === "detail" && selected && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">Detail Pelanggaran</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm">
              {[
                ["Nama Siswa", selected.siswa?.nama ?? "-"],
                ["NIS", selected.siswa?.nis ?? "-"],
                ["Kelas", (selected.siswa?.kelas as {name?:string}|null)?.name ?? "-"],
                ["Jenis", selected.jenis],
                ["Kategori", selected.kategori],
                ["Poin", selected.poin],
                ["Tanggal", selected.tanggal],
                ["Status", selected.status],
              ].map(([label, val]) => (
                <div key={String(label)}>
                  <p className="text-gray-400 text-xs">{String(label)}</p>
                  <p className="font-medium text-gray-800 capitalize">{String(val)}</p>
                </div>
              ))}
              {selected.deskripsi && <div className="col-span-2"><p className="text-gray-400 text-xs">Deskripsi</p><p className="font-medium text-gray-800">{selected.deskripsi}</p></div>}
              {selected.tindak_lanjut && <div className="col-span-2"><p className="text-gray-400 text-xs">Tindak Lanjut</p><p className="font-medium text-gray-800">{selected.tindak_lanjut}</p></div>}
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={closeModal} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Tutup</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {modal === "delete" && selected && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">Hapus Pelanggaran</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-gray-600">Hapus pelanggaran <span className="font-bold text-gray-800">{selected.jenis}</span> oleh <span className="font-bold text-gray-800">{selected.siswa?.nama}</span>?</p>
            <div className="flex items-center justify-end gap-3">
              <button onClick={closeModal} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Batal</button>
              <button onClick={handleDelete} disabled={saving} className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-red-500 hover:bg-red-600 shadow-md cursor-pointer flex items-center gap-2 disabled:opacity-70">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
