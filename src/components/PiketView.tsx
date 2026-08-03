import React, { useState } from 'react';
import { PiketItem, Siswa } from '../types';
import { Plus, Edit, Trash2, Calendar, AlertCircle } from 'lucide-react';

interface PiketViewProps {
  piketList: PiketItem[];
  siswaList: Siswa[];
  onSavePiket: (item: PiketItem) => void;
  onDeletePiket: (id: string) => void;
  kelasWali: string;
}

export default function PiketView({
  piketList,
  siswaList,
  onSavePiket,
  onDeletePiket,
  kelasWali,
}: PiketViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [hari, setHari] = useState('Senin');
  const [selectedSiswaIds, setSelectedSiswaIds] = useState<string[]>([]);
  const [areaTugas, setAreaTugas] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  const handleToggleSiswa = (siswaId: string) => {
    if (selectedSiswaIds.includes(siswaId)) {
      setSelectedSiswaIds(selectedSiswaIds.filter((id) => id !== siswaId));
    } else {
      setSelectedSiswaIds([...selectedSiswaIds, siswaId]);
    }
  };

  const handleResetForm = () => {
    setHari('Senin');
    setSelectedSiswaIds([]);
    setAreaTugas('');
    setKeterangan('');
    setError(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEditClick = (item: PiketItem) => {
    setHari(item.hari);
    setSelectedSiswaIds(item.siswaIds);
    setAreaTugas(item.areaTugas);
    setKeterangan(item.keterangan || '');
    setEditingId(item.id);
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedSiswaIds.length === 0) {
      setError('Silakan pilih minimal satu petugas piket.');
      return;
    }

    if (!areaTugas.trim()) {
      setError('Uraian area tugas wajib diisi.');
      return;
    }

    onSavePiket({
      id: editingId || `piket_${Date.now()}`,
      hari,
      kelas: kelasWali,
      siswaIds: selectedSiswaIds,
      areaTugas: areaTugas.trim(),
      keterangan: keterangan.trim() || undefined,
    });

    handleResetForm();
  };

  const getPiketByDay = (day: string) => {
    return piketList.filter((p) => p.hari === day && p.kelas === kelasWali);
  };

  const classSiswa = siswaList
    .filter((s) => s.kelas === kelasWali)
    .sort((a, b) => a.nama.localeCompare(b.nama));

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Jadwal Piket Kebersihan</h2>
          <p className="text-xs text-gray-500 mt-1">
            Susun regu piket kebersihan harian kelas {kelasWali} dan bagikan tugasnya
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Piket Baru</span>
        </button>
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
            {editingId ? 'Ubah Regu Piket' : 'Buat Regu Piket Baru'}
          </h3>

          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Pilih Hari</label>
                <select
                  value={hari}
                  onChange={(e) => setHari(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                >
                  {daysOfWeek.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Area Tugas</label>
                <input
                  type="text"
                  value={areaTugas}
                  onChange={(e) => setAreaTugas(e.target.value)}
                  placeholder="Contoh: Menyapu lantai, mengepel teras, menyiram bunga"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
              </div>
            </div>

            {/* Student list selectors */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                Pilih Anggota Regu Piket
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[160px] overflow-y-auto p-2 border border-gray-100 rounded-xl bg-gray-50">
                {classSiswa.map((siswa) => {
                  const isChecked = selectedSiswaIds.includes(siswa.id);
                  return (
                    <button
                      type="button"
                      key={siswa.id}
                      onClick={() => handleToggleSiswa(siswa.id)}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left transition-all truncate ${
                        isChecked
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {siswa.nama}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Pesan / Pengingat (Opsional)</label>
              <input
                type="text"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Contoh: Buang sampah ke TPS setelah bel pulang berbunyi"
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
                {editingId ? 'Simpan Perubahan' : 'Simpan Jadwal Piket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Week Day Board Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {daysOfWeek.map((day) => {
          const dayPiket = getPiketByDay(day);
          return (
            <div key={day} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
              {/* Day Header */}
              <div className="px-5 py-3.5 bg-slate-900 text-slate-100 flex items-center justify-between shrink-0">
                <span className="font-extrabold text-sm uppercase tracking-wider">{day}</span>
              </div>

              {/* Day Content */}
              <div className="p-4 space-y-4 flex-1 bg-gray-50/40">
                {dayPiket.length > 0 ? (
                  dayPiket.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 bg-white border border-gray-200/50 rounded-xl hover:shadow-sm hover:border-blue-500/10 transition-all space-y-3 relative group"
                    >
                      <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 flex items-center gap-1.5 transition-all">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-all cursor-pointer"
                          title="Ubah Jadwal"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Hapus jadwal piket ini?')) {
                              onDeletePiket(p.id);
                            }
                          }}
                          className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-all cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Area of Duty */}
                      <div className="text-xs text-teal-700 bg-teal-50 border border-teal-100 p-2.5 rounded-lg leading-snug">
                        <strong>Tugas:</strong> {p.areaTugas}
                      </div>

                      {/* Assigned Students */}
                      <div className="space-y-1">
                        <span className="text-[9px] text-gray-400 font-extrabold uppercase tracking-wider block mb-1">
                          Petugas Piket:
                        </span>
                        <div className="grid grid-cols-1 gap-1.5">
                          {p.siswaIds.map((id, index) => {
                            const siswaObj = siswaList.find((s) => s.id === id);
                            return (
                              <div
                                key={id}
                                className="text-xs font-semibold text-gray-800 flex items-center gap-2"
                              >
                                <span className="w-4 h-4 flex items-center justify-center bg-gray-100 text-gray-600 text-[9px] rounded-full font-bold">
                                  {index + 1}
                                </span>
                                <span>{siswaObj ? siswaObj.nama : 'Siswa'}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Reminder Note */}
                      {p.keterangan && (
                        <div className="text-[10px] text-slate-500 italic mt-2 border-t border-gray-150 pt-1.5">
                          * {p.keterangan}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center h-full">
                    <Calendar className="w-10 h-10 text-gray-200 mb-2" />
                    <p className="text-xs font-medium leading-none">Belum diatur</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
