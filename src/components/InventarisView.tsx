import React, { useState } from 'react';
import { InventarisRecord } from '../types';
import { Plus, Trash2, Calendar, Package, Search, AlertCircle, Edit } from 'lucide-react';

interface InventarisViewProps {
  inventarisList: InventarisRecord[];
  onSaveInventaris: (record: InventarisRecord) => void;
  onDeleteInventaris: (id: string) => void;
  kelasWali: string;
}

export default function InventarisView({
  inventarisList,
  onSaveInventaris,
  onDeleteInventaris,
  kelasWali,
}: InventarisViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Form State
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [barang, setBarang] = useState('');
  const [jumlah, setJumlah] = useState<number>(1);
  const [kondisi, setKondisi] = useState<'Baik' | 'Rusak Ringan' | 'Rusak Berat'>('Baik');
  const [sumber, setSumber] = useState('BOS');
  const [tahun, setTahun] = useState('2026');
  const [keterangan, setKeterangan] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleResetForm = () => {
    setEditId(null);
    setTanggal(new Date().toISOString().split('T')[0]);
    setBarang('');
    setJumlah(1);
    setKondisi('Baik');
    setSumber('BOS');
    setTahun('2026');
    setKeterangan('');
    setError(null);
    setShowForm(false);
  };

  const handleEdit = (record: InventarisRecord) => {
    setEditId(record.id);
    setTanggal(record.tanggal);
    setBarang(record.barang);
    setJumlah(record.jumlah);
    setKondisi(record.kondisi);
    setSumber(record.sumber);
    setTahun(record.tahun);
    setKeterangan(record.keterangan || '');
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!barang.trim()) {
      setError('Nama barang wajib diisi.');
      return;
    }

    if (jumlah <= 0) {
      setError('Jumlah barang harus lebih dari 0.');
      return;
    }

    onSaveInventaris({
      id: editId || `inv_${Date.now()}`,
      tanggal,
      kelas: kelasWali,
      barang: barang.trim(),
      jumlah,
      kondisi,
      sumber,
      tahun,
      keterangan: keterangan.trim() || undefined,
      createdAt: new Date().toISOString(),
    });

    handleResetForm();
  };

  const filteredInventaris = inventarisList
    .filter(
      (i) =>
        i.kelas === kelasWali &&
        i.barang.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  // Count stats
  const totalBarang = filteredInventaris.reduce((acc, i) => acc + i.jumlah, 0);
  const baikCount = filteredInventaris.filter((i) => i.kondisi === 'Baik').reduce((acc, i) => acc + i.jumlah, 0);
  const rusakRinganCount = filteredInventaris.filter((i) => i.kondisi === 'Rusak Ringan').reduce((acc, i) => acc + i.jumlah, 0);
  const rusakBeratCount = filteredInventaris.filter((i) => i.kondisi === 'Rusak Berat').reduce((acc, i) => acc + i.jumlah, 0);

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Inventaris Sarana Prasarana Kelas</h2>
          <p className="text-xs text-gray-500 mt-1">
            Data inventarisasi, mebel, media belajar, dan kondisi sarana prasarana kelas {kelasWali}
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true);
            setEditId(null);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Barang</span>
        </button>
      </div>

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Unit Barang</span>
          <span className="text-xl font-black text-gray-900 block mt-1">{totalBarang} Unit</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Kondisi Baik</span>
          <span className="text-xl font-black text-emerald-600 block mt-1">{baikCount} Unit</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Rusak Ringan</span>
          <span className="text-xl font-black text-amber-500 block mt-1">{rusakRinganCount} Unit</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Rusak Berat</span>
          <span className="text-xl font-black text-rose-600 block mt-1">{rusakBeratCount} Unit</span>
        </div>
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
            {editId ? 'Ubah Inventaris Barang' : 'Catat Barang Inventaris Baru'}
          </h3>

          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tanggal Terima / Catat</label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Barang / Fasilitas</label>
              <input
                type="text"
                value={barang}
                onChange={(e) => setBarang(e.target.value)}
                placeholder="Contoh: Peta Indonesia Dinding, Lemari Arsip"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jumlah Unit</label>
              <input
                type="number"
                min={1}
                value={jumlah}
                onChange={(e) => setJumlah(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kondisi Barang</label>
              <select
                value={kondisi}
                onChange={(e) => setKondisi(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                required
              >
                <option value="Baik">Kondisi Baik</option>
                <option value="Rusak Ringan">Rusak Ringan</option>
                <option value="Rusak Berat">Rusak Berat</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Sumber Perolehan</label>
              <select
                value={sumber}
                onChange={(e) => setSumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                required
              >
                <option value="BOS">Dana BOS Sekolah</option>
                <option value="Hibah Paguyuban">Hibah / Paguyuban Wali Murid</option>
                <option value="Iuran Kelas">Iuran Kas Kelas</option>
                <option value="Pribadi">Pribadi Guru</option>
                <option value="Lain-lain">Lain-lain</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tahun Perolehan</label>
              <input
                type="text"
                value={tahun}
                onChange={(e) => setTahun(e.target.value)}
                placeholder="Contoh: 2025"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Keterangan / Posisi Fisik</label>
              <input
                type="text"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Contoh: Diletakkan di pojok baca belakang"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
              />
            </div>

            <div className="md:col-span-4 flex justify-end gap-2 pt-2 border-t border-gray-100">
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
                {editId ? 'Simpan Perubahan' : 'Simpan Inventaris'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table representation */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        {/* Search controls */}
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama barang..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
            />
          </div>
        </div>

        {/* Listing Table */}
        <div className="overflow-x-auto">
          {filteredInventaris.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase tracking-wider border-b border-gray-100">
                  <th className="py-3.5 px-6">Tanggal Catat</th>
                  <th className="py-3.5 px-4">Nama Barang</th>
                  <th className="py-3.5 px-4 text-center w-24">Jumlah</th>
                  <th className="py-3.5 px-4 text-center w-32">Kondisi</th>
                  <th className="py-3.5 px-4">Sumber Dana</th>
                  <th className="py-3.5 px-4 text-center w-24">Tahun</th>
                  <th className="py-3.5 px-4">Keterangan</th>
                  <th className="py-3.5 px-6 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {filteredInventaris.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition-all">
                    <td className="py-4 px-6 font-semibold text-gray-900 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>{item.tanggal}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-bold text-gray-900">{item.barang}</td>
                    <td className="py-4 px-4 text-center font-bold text-gray-900">{item.jumlah} Unit</td>
                    <td className="py-4 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-bold rounded-lg border ${
                          item.kondisi === 'Baik'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : item.kondisi === 'Rusak Ringan'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : 'bg-rose-50 text-rose-700 border-rose-100'
                        }`}
                      >
                        {item.kondisi}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-600 font-medium">{item.sumber}</td>
                    <td className="py-4 px-4 text-center font-mono text-gray-500 font-medium">{item.tahun}</td>
                    <td className="py-4 px-4 text-gray-500 text-xs truncate max-w-xs">{item.keterangan || '-'}</td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-all cursor-pointer"
                          title="Ubah"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus barang ${item.barang} dari inventaris?`)) {
                              onDeleteInventaris(item.id);
                            }
                          }}
                          className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-all cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center bg-white">
              <Package className="w-12 h-12 text-gray-200 mb-2" />
              <p className="text-sm font-medium">Tidak ada data inventaris ditemukan</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
