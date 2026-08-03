import React, { useState } from 'react';
import { RefleksiRecord } from '../types';
import { Plus, Trash2, Calendar, Brain, Search, AlertCircle, Quote, Pencil } from 'lucide-react';

interface RefleksiViewProps {
  refleksiList: RefleksiRecord[];
  onSaveRefleksi: (record: RefleksiRecord) => void;
  onDeleteRefleksi: (id: string) => void;
  kelasWali: string;
}

export default function RefleksiView({
  refleksiList,
  onSaveRefleksi,
  onDeleteRefleksi,
  kelasWali,
}: RefleksiViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  // Form State
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [minggu, setMinggu] = useState<number>(1);
  const [bulan, setBulan] = useState('Juli');
  const [tahun, setTahun] = useState<number>(2026);
  const [hambatan, setHambatan] = useState('');
  const [solusi, setSolusi] = useState('');
  const [rencanaTindakLanjut, setRencanaTindakLanjut] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const handleResetForm = () => {
    setTanggal(new Date().toISOString().split('T')[0]);
    setMinggu(1);
    setBulan('Juli');
    setTahun(2026);
    setHambatan('');
    setSolusi('');
    setRencanaTindakLanjut('');
    setError(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEditClick = (record: RefleksiRecord) => {
    setTanggal(record.tanggal);
    setMinggu(record.minggu);
    setBulan(record.bulan);
    setTahun(record.tahun);
    setHambatan(record.hambatan);
    setSolusi(record.solusi);
    setRencanaTindakLanjut(record.rencanaTindakLanjut);
    setEditingId(record.id);
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!hambatan.trim()) {
      setError('Kolom hambatan wajib diisi.');
      return;
    }
    if (!solusi.trim()) {
      setError('Kolom solusi wajib diisi.');
      return;
    }
    if (!rencanaTindakLanjut.trim()) {
      setError('Rencana tindak lanjut (RTL) wajib diisi.');
      return;
    }

    onSaveRefleksi({
      id: editingId || `refleksi_${Date.now()}`,
      tanggal,
      kelas: kelasWali,
      minggu,
      bulan,
      tahun,
      hambatan: hambatan.trim(),
      solusi: solusi.trim(),
      rencanaTindakLanjut: rencanaTindakLanjut.trim(),
      createdAt: new Date().toISOString(),
    });

    handleResetForm();
  };

  const filteredRefleksi = refleksiList
    .filter(
      (r) =>
        r.kelas === kelasWali &&
        (r.hambatan.toLowerCase().includes(search.toLowerCase()) ||
          r.solusi.toLowerCase().includes(search.toLowerCase()) ||
          r.bulan.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Refleksi Mingguan Guru</h2>
          <p className="text-xs text-gray-500 mt-1">
            Evaluasi proses pengajaran Anda setiap akhir pekan: analisis hambatan, solusi, dan rencana perbaikan kelas
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tulis Refleksi</span>
        </button>
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Pencil className="w-4 h-4 text-blue-600" />
            <span>{editingId ? 'Ubah Refleksi Pembelajaran Mingguan' : 'Catat Refleksi Pembelajaran Mingguan'}</span>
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
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tanggal Buat</label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Minggu Ke-</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={minggu}
                  onChange={(e) => setMinggu(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Bulan</label>
                <select
                  value={bulan}
                  onChange={(e) => setBulan(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                  required
                >
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tahun</label>
                <input
                  type="number"
                  value={tahun}
                  onChange={(e) => setTahun(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hambatan / Kendala Utama Pembelajaran</label>
              <textarea
                value={hambatan}
                onChange={(e) => setHambatan(e.target.value)}
                placeholder="Misal: Siswa masih kesulitan memahami konsep pembagian bersusun, atau banyak gangguan konsentrasi..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Solusi yang Dilakukan</label>
              <textarea
                value={solusi}
                onChange={(e) => setSolusi(e.target.value)}
                placeholder="Misal: Memberikan latihan terbimbing berkelompok dan menggunakan alat peraga lidi matematika..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Rencana Tindak Lanjut (RTL) Minggu Depan</label>
              <textarea
                value={rencanaTindakLanjut}
                onChange={(e) => setRencanaTindakLanjut(e.target.value)}
                placeholder="Misal: Mengulang materi pendalaman pembagian selama 15 menit setiap pagi sebelum pelajaran baru..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900"
                required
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
                {editingId ? 'Simpan Perubahan' : 'Simpan Refleksi'}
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
            placeholder="Cari kata kunci hambatan / bulan..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
          />
        </div>
      </div>

      {/* Reflection Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredRefleksi.length > 0 ? (
          filteredRefleksi.map((record) => (
            <div
              key={record.id}
              className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all space-y-4 relative group"
            >
              {/* Header card info */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <Brain className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-gray-900 text-sm leading-tight">
                      Minggu ke-{record.minggu} &bull; {record.bulan} {record.tahun}
                    </h4>
                    <p className="text-[10px] text-gray-400 font-bold tracking-wider mt-0.5 uppercase">
                      Dibuat: {record.tanggal}
                    </p>
                  </div>
                </div>

                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0 transition-all">
                  <button
                    onClick={() => handleEditClick(record)}
                    className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg cursor-pointer"
                    title="Ubah Refleksi"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Hapus log refleksi mingguan ini?')) {
                        onDeleteRefleksi(record.id);
                      }
                    }}
                    className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Reflection blocks inside */}
              <div className="space-y-3 pt-3 border-t border-gray-100">
                <div className="space-y-1 bg-rose-50/50 p-3.5 rounded-2xl border border-rose-100/50">
                  <span className="text-[9px] font-extrabold text-rose-800 uppercase tracking-wider block">
                    Hambatan / Kendala Utama:
                  </span>
                  <p className="text-xs text-rose-900 font-semibold leading-relaxed">
                    {record.hambatan}
                  </p>
                </div>

                <div className="space-y-1 bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-100/50">
                  <span className="text-[9px] font-extrabold text-emerald-800 uppercase tracking-wider block">
                    Solusi yang Diterapkan:
                  </span>
                  <p className="text-xs text-emerald-900 font-semibold leading-relaxed">
                    {record.solusi}
                  </p>
                </div>

                <div className="space-y-1 bg-blue-50/50 p-3.5 rounded-2xl border border-blue-100/50">
                  <span className="text-[9px] font-extrabold text-blue-800 uppercase tracking-wider block">
                    Rencana Tindak Lanjut (RTL) Selanjutnya:
                  </span>
                  <p className="text-xs text-blue-900 font-semibold leading-relaxed">
                    {record.rencanaTindakLanjut}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-gray-400 flex flex-col items-center justify-center bg-white border border-gray-100 rounded-2xl">
            <Quote className="w-12 h-12 text-gray-200 mb-2" />
            <p className="text-sm font-medium">Belum ada catatan refleksi mingguan</p>
          </div>
        )}
      </div>
    </div>
  );
}
