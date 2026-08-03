import React, { useState } from 'react';
import { Mapel } from '../types';
import { Plus, Edit, Trash2, BookOpen, AlertCircle } from 'lucide-react';

interface MapelViewProps {
  mapelList: Mapel[];
  onSaveMapel: (mapel: Mapel) => void;
  onDeleteMapel: (id: string) => void;
  isAdmin?: boolean;
}

export default function MapelView({
  mapelList,
  onSaveMapel,
  onDeleteMapel,
  isAdmin = false,
}: MapelViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [editMapelId, setEditMapelId] = useState<string | null>(null);

  // Form State
  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [kkm, setKkm] = useState<number>(75);
  const [error, setError] = useState<string | null>(null);

  const handleEdit = (m: Mapel) => {
    setEditMapelId(m.id);
    setKode(m.kode);
    setNama(m.nama);
    setKkm(m.kkm);
    setShowForm(true);
  };

  const handleResetForm = () => {
    setEditMapelId(null);
    setKode('');
    setNama('');
    setKkm(75);
    setError(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!kode.trim() || !nama.trim()) {
      setError('Kode dan Nama Mata Pelajaran wajib diisi.');
      return;
    }

    // Check if duplicate code
    const isDuplicate = mapelList.some(
      (m) => m.kode.toUpperCase() === kode.trim().toUpperCase() && m.id !== editMapelId
    );
    if (isDuplicate) {
      setError('Kode mata pelajaran sudah digunakan.');
      return;
    }

    onSaveMapel({
      id: editMapelId || `mapel_${Date.now()}`,
      kode: kode.trim().toUpperCase(),
      nama: nama.trim(),
      kkm,
    });

    handleResetForm();
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Mata Pelajaran (Mapel)</h2>
          <p className="text-xs text-gray-500 mt-1">
            Kelola data mata pelajaran dan Kriteria Ketuntasan Minimal (KKM) kelas Anda
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setShowForm(true);
              setEditMapelId(null);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Mapel</span>
          </button>
        )}
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
            {editMapelId ? 'Ubah Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
          </h3>

          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kode Mapel</label>
              <input
                type="text"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="Contoh: MAT, IPA, IND"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 font-mono"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Mata Pelajaran</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama Lengkap Mapel"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">KKM (KKTP)</label>
              <input
                type="number"
                value={kkm}
                onChange={(e) => setKkm(Number(e.target.value))}
                min={0}
                max={100}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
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
                {editMapelId ? 'Simpan Perubahan' : 'Simpan Mapel'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid View of Subjects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mapelList.length > 0 ? (
          mapelList.map((mapel) => (
            <div
              key={mapel.id}
              className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-blue-500/20 shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl font-black font-mono text-sm shrink-0 uppercase">
                  {mapel.kode}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-gray-900 text-sm truncate leading-tight group-hover:text-blue-600 transition-colors">
                    {mapel.nama}
                  </h4>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      KKM / KKTP:
                    </span>
                    <span className="inline-flex px-1.5 py-0.5 bg-amber-50 text-amber-700 font-bold text-xs rounded-md border border-amber-100 font-mono">
                      {mapel.kkm}
                    </span>
                  </div>
                </div>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(mapel)}
                    className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-all"
                    title="Ubah Mapel"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Hapus mata pelajaran ${mapel.nama}?`)) {
                        onDeleteMapel(mapel.id);
                      }
                    }}
                    className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-all"
                    title="Hapus Mapel"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-gray-400 flex flex-col items-center justify-center bg-white border border-gray-100 rounded-2xl">
            <BookOpen className="w-12 h-12 text-gray-200 mb-2" />
            <p className="text-sm font-medium">Belum ada data mata pelajaran</p>
          </div>
        )}
      </div>
    </div>
  );
}
