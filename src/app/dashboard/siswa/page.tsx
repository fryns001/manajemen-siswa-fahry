"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase, type DbSiswa, type DbKelas } from "@/lib/supabase";
import {
  Search,
  UserPlus,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  Loader2,
} from "lucide-react";

interface SiswaForm {
  nis: string;
  nisn: string;
  nama: string;
  jenis_kelamin: "L" | "P";
  tempat_lahir: string;
  tanggal_lahir: string;
  agama: string;
  alamat: string;
  no_hp: string;
  kelas_id: string;
  status: "aktif" | "lulus" | "pindah" | "keluar" | "dropout";
}

const emptyForm: SiswaForm = {
  nis: "",
  nisn: "",
  nama: "",
  jenis_kelamin: "L",
  tempat_lahir: "",
  tanggal_lahir: "",
  agama: "",
  alamat: "",
  no_hp: "",
  kelas_id: "",
  status: "aktif",
};

const agamaList = ["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Konghucu"];

export default function SiswaPage() {
  const [siswaList, setSiswaList] = useState<DbSiswa[]>([]);
  const [kelasList, setKelasList] = useState<DbKelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filterKelas, setFilterKelas] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [showFilter, setShowFilter] = useState(false);

  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState<DbSiswa | null>(null);
  const [deleteModal, setDeleteModal] = useState<DbSiswa | null>(null);
  const [form, setForm] = useState<SiswaForm>(emptyForm);

  // ─── Fetch ──────────────────────────────────────────────────────────────────
  const fetchKelas = useCallback(async () => {
    const { data } = await supabase.from("kelas").select("*").order("name");
    setKelasList(data ?? []);
  }, []);

  const fetchSiswa = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("siswa")
      .select("*, kelas(id, name, tingkat, jurusan)")
      .order("nama");

    if (error) {
      setError("Gagal memuat data siswa: " + error.message);
    } else {
      setSiswaList(data ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchKelas();
    fetchSiswa();
  }, [fetchKelas, fetchSiswa]);

  // ─── Filter + Pagination ────────────────────────────────────────────────────
  const filtered = siswaList.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch =
      s.nama.toLowerCase().includes(q) ||
      s.nis.includes(q) ||
      (s.kelas?.name ?? "").toLowerCase().includes(q);
    const matchKelas = filterKelas ? String(s.kelas_id) === filterKelas : true;
    const matchStatus = filterStatus ? s.status === filterStatus : true;
    return matchSearch && matchKelas && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  // ─── Handlers ───────────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!form.nama.trim() || !form.nis.trim()) return;
    setSaving(true);
    const { error } = await supabase.from("siswa").insert({
      nis: form.nis.trim(),
      nisn: form.nisn.trim() || null,
      nama: form.nama.trim(),
      jenis_kelamin: form.jenis_kelamin,
      tempat_lahir: form.tempat_lahir || null,
      tanggal_lahir: form.tanggal_lahir || null,
      agama: form.agama || null,
      alamat: form.alamat || null,
      no_hp: form.no_hp || null,
      kelas_id: form.kelas_id ? Number(form.kelas_id) : null,
      status: form.status,
    });
    if (error) {
      setError("Gagal menambah siswa: " + error.message);
    } else {
      setAddModal(false);
      setForm(emptyForm);
      await fetchSiswa();
    }
    setSaving(false);
  };

  const handleSaveEdit = async () => {
    if (!editModal || !form.nama.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("siswa")
      .update({
        nis: form.nis.trim(),
        nisn: form.nisn.trim() || null,
        nama: form.nama.trim(),
        jenis_kelamin: form.jenis_kelamin,
        tempat_lahir: form.tempat_lahir || null,
        tanggal_lahir: form.tanggal_lahir || null,
        agama: form.agama || null,
        alamat: form.alamat || null,
        no_hp: form.no_hp || null,
        kelas_id: form.kelas_id ? Number(form.kelas_id) : null,
        status: form.status,
      })
      .eq("id", editModal.id);

    if (error) {
      setError("Gagal mengubah data siswa: " + error.message);
    } else {
      setEditModal(null);
      setForm(emptyForm);
      await fetchSiswa();
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setSaving(true);
    const { error } = await supabase
      .from("siswa")
      .delete()
      .eq("id", deleteModal.id);

    if (error) {
      setError("Gagal menghapus siswa: " + error.message);
    } else {
      setDeleteModal(null);
      await fetchSiswa();
    }
    setSaving(false);
  };

  const openEdit = (s: DbSiswa) => {
    setEditModal(s);
    setForm({
      nis: s.nis,
      nisn: s.nisn ?? "",
      nama: s.nama,
      jenis_kelamin: s.jenis_kelamin ?? "L",
      tempat_lahir: s.tempat_lahir ?? "",
      tanggal_lahir: s.tanggal_lahir ?? "",
      agama: s.agama ?? "",
      alamat: s.alamat ?? "",
      no_hp: s.no_hp ?? "",
      kelas_id: s.kelas_id ? String(s.kelas_id) : "",
      status: s.status,
    });
  };

  const closeModal = () => {
    setAddModal(false);
    setEditModal(null);
    setForm(emptyForm);
  };

  const inputCls =
    "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400";

  const JkBadge = ({ jk }: { jk: string | null }) =>
    jk === "L" ? (
      <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-sky-50 text-sky-600">Laki-laki</span>
    ) : jk === "P" ? (
      <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-pink-50 text-pink-600">Perempuan</span>
    ) : (
      <span className="text-gray-400">-</span>
    );

  const StatusBadge = ({ s }: { s: string }) => {
    const map: Record<string, string> = {
      aktif: "bg-emerald-50 text-emerald-600",
      lulus: "bg-blue-50 text-blue-600",
      pindah: "bg-yellow-50 text-yellow-600",
      keluar: "bg-orange-50 text-orange-600",
      dropout: "bg-red-50 text-red-600",
    };
    return (
      <span className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize ${map[s] ?? "bg-gray-50 text-gray-600"}`}>{s}</span>
    );
  };

  const renderForm = (onSave: () => void, title: string) => (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800">{title}</h2>
          <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap <span className="text-red-500">*</span></label>
            <input type="text" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className={inputCls} placeholder="Nama lengkap siswa" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">NIS <span className="text-red-500">*</span></label>
            <input type="text" value={form.nis} onChange={(e) => setForm({ ...form, nis: e.target.value })} className={inputCls} placeholder="Nomor Induk Siswa" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">NISN</label>
            <input type="text" value={form.nisn} onChange={(e) => setForm({ ...form, nisn: e.target.value })} className={inputCls} placeholder="Nomor Induk Siswa Nasional" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin</label>
            <select value={form.jenis_kelamin} onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value as "L" | "P" })} className={inputCls + " bg-white"}>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kelas</label>
            <select value={form.kelas_id} onChange={(e) => setForm({ ...form, kelas_id: e.target.value })} className={inputCls + " bg-white"}>
              <option value="">Pilih Kelas</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.id}>{k.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tempat Lahir</label>
            <input type="text" value={form.tempat_lahir} onChange={(e) => setForm({ ...form, tempat_lahir: e.target.value })} className={inputCls} placeholder="Kota lahir" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Lahir</label>
            <input type="date" value={form.tanggal_lahir} onChange={(e) => setForm({ ...form, tanggal_lahir: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Agama</label>
            <select value={form.agama} onChange={(e) => setForm({ ...form, agama: e.target.value })} className={inputCls + " bg-white"}>
              <option value="">Pilih Agama</option>
              {agamaList.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as SiswaForm["status"] })} className={inputCls + " bg-white"}>
              <option value="aktif">Aktif</option>
              <option value="lulus">Lulus</option>
              <option value="pindah">Pindah</option>
              <option value="keluar">Keluar</option>
              <option value="dropout">Dropout</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">No. HP</label>
            <input type="text" value={form.no_hp} onChange={(e) => setForm({ ...form, no_hp: e.target.value })} className={inputCls} placeholder="0812..." />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
            <input type="text" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} className={inputCls} placeholder="Alamat lengkap" />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button onClick={closeModal} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Batal</button>
          <button
            onClick={onSave}
            disabled={saving}
            className="px-5 py-2 rounded-xl text-sm font-medium text-white shadow-md shadow-blue-500/20 cursor-pointer flex items-center gap-2 disabled:opacity-70"
            style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Simpan
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Data Siswa</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-3 text-red-400 hover:text-red-600 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Cari nama, NIS, kelas..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-200"
          />
        </div>

        <button
          onClick={() => setShowFilter(!showFilter)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 cursor-pointer ${showFilter || filterKelas || filterStatus ? "bg-blue-50 border-blue-200 text-blue-600" : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"}`}
        >
          <Filter className="w-4 h-4" /> Filter
        </button>

        <div className="flex items-center gap-2 sm:ml-auto">
          <select
            value={perPage}
            onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          >
            {[5, 10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <button
          onClick={() => { setForm(emptyForm); setAddModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium shadow-md shadow-blue-500/20 hover:shadow-lg hover:scale-[1.02] active:scale-[0.99] transition-all duration-200 cursor-pointer"
          style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
        >
          <UserPlus className="w-4 h-4" /> Tambah Siswa
        </button>
      </div>

      {/* Filter Panel */}
      {showFilter && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Kelas</label>
            <select value={filterKelas} onChange={(e) => { setFilterKelas(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
              <option value="">Semua Kelas</option>
              {kelasList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
            <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
              <option value="">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="lulus">Lulus</option>
              <option value="pindah">Pindah</option>
              <option value="keluar">Keluar</option>
              <option value="dropout">Dropout</option>
            </select>
          </div>
          {(filterKelas || filterStatus) && (
            <button onClick={() => { setFilterKelas(""); setFilterStatus(""); setPage(1); }} className="text-xs text-red-500 hover:text-red-600 cursor-pointer">
              Reset Filter
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600 w-12">No</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Nama</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">NIS</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Kelas</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Jenis Kelamin</th>
                <th className="text-left px-5 py-3.5 font-semibold text-gray-600">Status</th>
                <th className="text-center px-5 py-3.5 font-semibold text-gray-600 w-36">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-14">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-500 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Memuat data...</p>
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    <p>Tidak ada siswa ditemukan.</p>
                  </td>
                </tr>
              ) : (
                paginated.map((siswa, index) => (
                  <tr key={siswa.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors duration-150">
                    <td className="px-5 py-3 text-gray-500">{(page - 1) * perPage + index + 1}</td>
                    <td className="px-5 py-3 font-medium text-gray-800">{siswa.nama}</td>
                    <td className="px-5 py-3 font-mono text-gray-600">{siswa.nis}</td>
                    <td className="px-5 py-3">
                      {siswa.kelas?.name ? (
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium">{siswa.kelas.name}</span>
                      ) : "-"}
                    </td>
                    <td className="px-5 py-3"><JkBadge jk={siswa.jenis_kelamin ?? null} /></td>
                    <td className="px-5 py-3"><StatusBadge s={siswa.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(siswa)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors cursor-pointer">
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button onClick={() => setDeleteModal(siswa)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer">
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

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-3 border-t border-gray-100 gap-2">
          <p className="text-xs text-gray-400">Menampilkan {paginated.length} dari {filtered.length} data</p>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1">
                <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
              </button>
              <span className="px-3 py-1.5 text-xs font-medium text-gray-500">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1">
                Berikutnya <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {addModal && renderForm(handleAdd, "Tambah Siswa Baru")}
      {editModal && renderForm(handleSaveEdit, "Edit Data Siswa")}

      {deleteModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">Hapus Siswa</h2>
              <button onClick={() => setDeleteModal(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-gray-600">
              Apakah Anda yakin ingin menghapus data{" "}
              <span className="font-bold text-gray-800">{deleteModal.nama}</span>?
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button onClick={() => setDeleteModal(null)} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Batal</button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-red-500 hover:bg-red-600 shadow-md shadow-red-500/20 cursor-pointer flex items-center gap-2 disabled:opacity-70"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
