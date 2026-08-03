import React, { useState } from 'react';
import { CatatanSiswaRecord, Siswa } from '../types';
import { Plus, Trash2, Calendar, ClipboardList, Search, AlertCircle, MessageSquare, Pencil } from 'lucide-react';

interface CatatanSiswaViewProps {
  catatanList: CatatanSiswaRecord[];
  siswaList: Siswa[];
  onSaveCatatan: (record: CatatanSiswaRecord) => void;
  onDeleteCatatan: (id: string) => void;
  kelasWali: string;
}

export default function CatatanSiswaView({
  catatanList,
  siswaList,
  onSaveCatatan,
  onDeleteCatatan,
  kelasWali,
}: CatatanSiswaViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  // Form State
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [kelas, setKelas] = useState(kelasWali);
  const [selectedSiswaId, setSelectedSiswaId] = useState(siswaList[0]?.id || '');
  const [catatanText, setCatatanText] = useState('');
  const [kategori, setKategori] = useState<'Positif' | 'Negatif' | 'Netral'>('Positif');
  const [tindakLanjut, setTindakLanjut] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleResetForm = () => {
    setTanggal(new Date().toISOString().split('T')[0]);
    setKelas(kelasWali);
    setSelectedSiswaId(siswaList[0]?.id || '');
    setCatatanText('');
    setKategori('Positif');
    setTindakLanjut('');
    setError(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEditClick = (item: {
    recordId: string;
    tanggal: string;
    kelas: string;
    siswaId: string;
    catatan: string;
    kategori: 'Positif' | 'Negatif' | 'Netral';
    tindakLanjut?: string;
  }) => {
    setTanggal(item.tanggal);
    setKelas(item.kelas);
    setSelectedSiswaId(item.siswaId);
    setCatatanText(item.catatan);
    setKategori(item.kategori);
    setTindakLanjut(item.tindakLanjut || '');
    setEditingId(item.recordId);
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedSiswaId) {
      setError('Silakan pilih siswa terlebih dahulu.');
      return;
    }

    if (!catatanText.trim()) {
      setError('Isi catatan kejadian wajib diisi.');
      return;
    }

    onSaveCatatan({
      id: editingId || `catatan_${Date.now()}`,
      tanggal,
      kelas,
      records: [
        {
          siswaId: selectedSiswaId,
          catatan: catatanText.trim(),
          kategori,
          tindakLanjut: tindakLanjut.trim() || undefined,
        },
      ],
      createdAt: new Date().toISOString(),
    });

    handleResetForm();
  };

  // Extract all single record items to list them chronologically in feed
  const feedItems: {
    recordId: string;
    tanggal: string;
    kelas: string;
    siswaId: string;
    catatan: string;
    kategori: 'Positif' | 'Negatif' | 'Netral';
    tindakLanjut?: string;
  }[] = [];

  catatanList.forEach((r) => {
    r.records.forEach((sub) => {
      feedItems.push({
        recordId: r.id,
        tanggal: r.tanggal,
        kelas: r.kelas,
        siswaId: sub.siswaId,
        catatan: sub.catatan,
        kategori: sub.kategori,
        tindakLanjut: sub.tindakLanjut,
      });
    });
  });

  const sortedFeed = feedItems
    .filter((item) => {
      const siswaObj = siswaList.find((s) => s.id === item.siswaId);
      const siswaName = siswaObj ? siswaObj.nama.toLowerCase() : '';
      return (
        siswaName.includes(search.toLowerCase()) ||
        item.catatan.toLowerCase().includes(search.toLowerCase())
      );
    })
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const classSiswa = siswaList
    .filter((s) => s.kelas === kelasWali)
    .sort((a, b) => a.nama.localeCompare(b.nama));

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Catatan Kejadian / Perilaku Siswa</h2>
          <p className="text-xs text-gray-500 mt-1">
            Catat perilaku khusus siswa (positif, negatif, netral) beserta tindak lanjut bimbingan Anda
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true);
            if (siswaList.length > 0 && !selectedSiswaId) {
              setSelectedSiswaId(siswaList[0].id);
            }
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Catatan</span>
        </button>
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Pencil className="w-4 h-4 text-blue-600" />
            <span>{editingId ? 'Ubah Catatan Perilaku Siswa' : 'Tambah Catatan Perilaku Siswa'}</span>
          </h3>

          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tanggal</label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Pilih Siswa</label>
                <select
                  value={selectedSiswaId}
                  onChange={(e) => setSelectedSiswaId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                  required
                >
                  {classSiswa.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} ({s.noAbsen})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kategori Perilaku</label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                  required
                >
                  <option value="Positif">Sikap Positif (Kebaikan / Prestasi)</option>
                  <option value="Negatif">Sikap Negatif (Indisipliner / Pelanggaran)</option>
                  <option value="Netral">Sikap Netral (Kejadian Biasa)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kelas</label>
                <input
                  type="text"
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  placeholder="Contoh: Kelas 4B"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Uraian Kejadian / Perilaku</label>
              <textarea
                value={catatanText}
                onChange={(e) => setCatatanText(e.target.value)}
                placeholder="Jelaskan secara singkat kejadian, misal: 'Mengembalikan dompet kawan yang terjatuh di kantin', 'Datang terlambat 25 menit tanpa kabar'..."
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tindak Lanjut Guru / Solusi</label>
              <textarea
                value={tindakLanjut}
                onChange={(e) => setTindakLanjut(e.target.value)}
                placeholder="Langkah bimbingan yang diambil, misal: 'Diberikan pujian kelas dan dimasukkan poin apresiasi', 'Dipanggil personal, dibimbing membuat komitmen kehadiran tepat waktu'..."
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={handleResetForm}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                {editingId ? 'Simpan Perubahan' : 'Simpan Catatan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter panel */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama siswa atau uraian..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
          />
        </div>
      </div>

      {/* Incidents Feed Layout */}
      <div className="space-y-4">
        {sortedFeed.length > 0 ? (
          sortedFeed.map((item) => {
            const siswaObj = siswaList.find((s) => s.id === item.siswaId);
            return (
              <div
                key={item.recordId}
                className={`bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-start justify-between gap-4 group ${
                  item.kategori === 'Positif'
                    ? 'border-l-4 border-l-emerald-500'
                    : item.kategori === 'Negatif'
                    ? 'border-l-4 border-l-rose-500'
                    : 'border-l-4 border-l-slate-400'
                }`}
              >
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-gray-100 text-gray-600 font-bold text-xs rounded-lg">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.tanggal}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded-lg border uppercase tracking-wider ${
                        item.kategori === 'Positif'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : item.kategori === 'Negatif'
                          ? 'bg-rose-50 text-rose-700 border-rose-100'
                          : 'bg-slate-50 text-slate-700 border-slate-100'
                      }`}
                    >
                      {item.kategori}
                    </span>
                    <span className="text-xs text-gray-400 font-bold">{item.kelas}</span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-gray-900 text-sm">
                      {siswaObj ? siswaObj.nama : 'Siswa Tidak Ditemukan'}
                    </h4>
                    <p className="text-sm text-gray-700 mt-1.5 font-medium leading-relaxed bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                      {item.catatan}
                    </p>
                  </div>

                  {item.tindakLanjut && (
                    <div className="text-xs text-blue-700 bg-blue-50/50 border border-blue-100/50 p-3 rounded-xl flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 shrink-0 text-blue-400 mt-0.5" />
                      <div>
                        <strong className="block text-[10px] uppercase tracking-wider mb-0.5">Tindak Lanjut Guru:</strong>
                        {item.tindakLanjut}
                      </div>
                    </div>
                  )}
                </div>

                <div className="shrink-0 md:text-right flex items-center md:flex-col justify-between gap-1.5">
                  <button
                    onClick={() => handleEditClick(item)}
                    className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Ubah Catatan"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Hapus catatan kejadian siswa ini?')) {
                        onDeleteCatatan(item.recordId);
                      }
                    }}
                    className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center bg-white border border-gray-100 rounded-2xl">
            <ClipboardList className="w-12 h-12 text-gray-200 mb-2" />
            <p className="text-sm font-medium">Tidak ada catatan kejadian siswa</p>
          </div>
        )}
      </div>
    </div>
  );
}
