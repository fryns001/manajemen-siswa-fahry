"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase, type DbKelas } from "@/lib/supabase";
import {
  Search, Plus, Pencil, Trash2, X,
  ChevronLeft, ChevronRight, Loader2,
} from "lucide-react";

interface KelasForm {
  tingkat: string;
  jurusan: string;
  wali_kelas: string;
  tahun_ajaran: string;
}

const emptyForm: KelasForm = { tingkat: "", jurusan: "", wali_kelas: "", tahun_ajaran: "" };

const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white";

export default function KelasPage() {
  const [kelasList, setKelasList] = useState<DbKelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [editModal, setEditModal] = useState<DbKelas | null>(null);
  const [deleteModal, setDeleteModal] = useState<DbKelas | null>(null);
  const [addModal, setAddModal] = useState(false);
  const [form, setForm] = useState<KelasForm>(emptyForm);

  const fetchKelas = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.from("kelas").select("*").order("tingkat");
    if (error) setError("Gagal memuat data kelas: " + error.message);
    else setKelasList(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchKelas(); }, [fetchKelas]);

  const filtered = kelasList.filter((k) => {
    const q = search.toLowerCase();
    return (
      (k.name ?? "").toLowerCase().includes(q) ||
      (k.tingkat ?? "").toLowerCase().includes(q) ||
      (k.jurusan ?? "").toLowerCase().includes(q) ||
      (k.wali_kelas ?? "").toLowerCase().includes(q)
    );
  });
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const handleAdd = async () => {
    if (!form.tingkat || !form.jurusan.trim()) {
      setError("Tingkat dan Jurusan wajib diisi.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("kelas").insert({
      tingkat: form.tingkat,
      jurusan: form.jurusan.trim(),
      wali_kelas: form.wali_kelas.trim() || null,
      tahun_ajaran: form.tahun_ajaran.trim() || null,
    });
    if (error) setError("Gagal menambah kelas: " + error.message);
    else { setAddModal(false); setForm(emptyForm); await fetchKelas(); }
    setSaving(false);
  };

  const handleSaveEdit = async () => {
    if (!editModal || !form.tingkat || !form.jurusan.trim()) {
      setError("Tingkat dan Jurusan wajib diisi.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("kelas").update({
      tingkat: form.tingkat,
      jurusan: form.jurusan.trim(),
      wali_kelas: form.wali_kelas.trim() || null,
      tahun_ajaran: form.tahun_ajaran.trim() || null,
    }).eq("id", editModal.id);
    if (error) setError("Gagal mengubah kelas: " + error.message);
    else { setEditModal(null); setForm(emptyForm); await fetchKelas(); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setSaving(true);
    const { error } = await supabase.from("kelas").delete().eq("id", deleteModal.id);
    if (error) setError("Gagal menghapus kelas: " + error.message);
    else { setDeleteModal(null); await fetchKelas(); }
    setSaving(false);
  };

  const openAdd = () => { setForm(emptyForm); setAddModal(true); };
  const closeAdd = () => { setAddModal(false); setForm(emptyForm); };

  const openEdit = (k: DbKelas) => {
    setEditModal(k);
    setForm({ tingkat: k.tingkat ?? "", jurusan: k.jurusan ?? "", wali_kelas: k.wali_kelas ?? "", tahun_ajaran: k.tahun_ajaran ?? "" });
  };
  const closeEdit = () => { setEditModal(null); setForm(emptyForm); };

  // Preview nama kelas
  const namaPreview = [form.tingkat, form.jurusan].filter(Boolean).join(" ");

  // Shared form fields — rendered directly in JSX (no nested component)
  const FormFields = (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tingkat <span className="text-red-500">*</span>
        </label>
        <select
          value={form.tingkat}
          onChange={(e) => setForm((f) => ({ ...f, tingkat: e.target.value }))}
          className={inputCls}
        >
          <option value="">Pilih Tingkat</option>
          <option value="X">X</option>
          <option value="XI">XI</option>
          <option value="XII">XII</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Jurusan <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.jurusan}
          onChange={(e) => setForm((f) => ({ ...f, jurusan: e.target.value }))}
          className={inputCls}
          placeholder="Contoh: RPL 1, TKJ 2, MM"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Wali Kelas</label>
        <input
          type="text"
          value={form.wali_kelas}
          onChange={(e) => setForm((f) => ({ ...f, wali_kelas: e.target.value }))}
          className={inputCls}
          placeholder="Nama lengkap wali kelas"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Tahun Ajaran</label>
        <input
          type="text"
          value={form.tahun_ajaran}
          onChange={(e) => setForm((f) => ({ ...f, tahun_ajaran: e.target.value }))}
          className={inputCls}
          placeholder="Contoh: 2025/2026"
        />
      </div>

      {namaPreview && (
        <div className="sm:col-span-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 flex items-center gap-2">
          <span className="text-xs text-blue-500 font-medium">Nama kelas:</span>
          <span className="text-sm font-bold text-blue-700">{namaPreview}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Data Kelas</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-3 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Cari kelas, jurusan, wali kelas..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          />
        </div>
        <div className="sm:ml-auto flex items-center gap-3">
          <select
            value={perPage}
            onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none"
          >
            {[5, 10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium shadow-md shadow-blue-500/20 hover:shadow-lg hover:scale-[1.02] transition-all cursor-pointer"
            style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
          >
            <Plus className="w-4 h-4" /> Tambah Kelas
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600 w-12">No</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Nama Kelas</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Tingkat</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Jurusan</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Wali Kelas</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Tahun Ajaran</th>
                <th className="text-center px-5 py-3.5 font-semibold text-gray-600 w-36">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-14">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Memuat data...</p>
                </td></tr>
              ) : paginated.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">Tidak ada kelas ditemukan.</td></tr>
              ) : (
                paginated.map((kelas, index) => (
                  <tr key={kelas.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-gray-500">{(page - 1) * perPage + index + 1}</td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold">{kelas.name ?? "-"}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      {kelas.tingkat ? <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-600 text-xs font-medium">{kelas.tingkat}</span> : "-"}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{kelas.jurusan ?? "-"}</td>
                    <td className="px-5 py-3.5 text-gray-600">{kelas.wali_kelas ?? "-"}</td>
                    <td className="px-5 py-3.5 text-gray-500">{kelas.tahun_ajaran ?? "-"}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(kelas)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors cursor-pointer">
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button onClick={() => setDeleteModal(kelas)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-3 border-t border-gray-100 gap-2">
          <p className="text-xs text-gray-400">Menampilkan {paginated.length} dari {filtered.length} data</p>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer flex items-center gap-1">
                <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
              </button>
              <span className="px-3 py-1.5 text-xs font-medium text-gray-500">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer flex items-center gap-1">
                Berikutnya <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Modal Tambah ─────────────────────────────────────────── */}
      {addModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">Tambah Kelas Baru</h2>
              <button onClick={closeAdd} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {FormFields}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button onClick={closeAdd} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Batal</button>
              <button onClick={handleAdd} disabled={saving} className="px-5 py-2 rounded-xl text-sm font-medium text-white shadow-md shadow-blue-500/20 cursor-pointer flex items-center gap-2 disabled:opacity-70" style={{ background: "linear-gradient(135deg,#3b82f6,#2563eb)" }}>
                {saving && <Loader2 className="w-4 h-4 animate-spin" />} Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Edit ───────────────────────────────────────────── */}
      {editModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">Edit Data Kelas</h2>
              <button onClick={closeEdit} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {FormFields}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button onClick={closeEdit} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Batal</button>
              <button onClick={handleSaveEdit} disabled={saving} className="px-5 py-2 rounded-xl text-sm font-medium text-white shadow-md shadow-blue-500/20 cursor-pointer flex items-center gap-2 disabled:opacity-70" style={{ background: "linear-gradient(135deg,#3b82f6,#2563eb)" }}>
                {saving && <Loader2 className="w-4 h-4 animate-spin" />} Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Hapus ──────────────────────────────────────────── */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">Hapus Kelas</h2>
              <button onClick={() => setDeleteModal(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-gray-600">
              Hapus kelas <span className="font-bold text-gray-800">{deleteModal.name}</span>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button onClick={() => setDeleteModal(null)} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Batal</button>
              <button onClick={handleDelete} disabled={saving} className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-red-500 hover:bg-red-600 shadow-md cursor-pointer flex items-center gap-2 disabled:opacity-70">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />} Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
