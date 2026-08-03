import React, { useState } from 'react';
import { Jadwal, Mapel } from '../types';
import { Plus, Trash2, Calendar, Clock, AlertCircle, Pencil } from 'lucide-react';

interface JadwalViewProps {
  jadwalList: Jadwal[];
  mapelList: Mapel[];
  onSaveJadwal: (jadwal: Jadwal) => void;
  onDeleteJadwal: (id: string) => void;
  kelasWali: string;
  isAdmin?: boolean;
}

export default function JadwalView({
  jadwalList,
  mapelList,
  onSaveJadwal,
  onDeleteJadwal,
  kelasWali,
  isAdmin = false,
}: JadwalViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [hari, setHari] = useState('Senin');
  const [selectedMapelIds, setSelectedMapelIds] = useState<string[]>([]);
  const [jamMulai, setJamMulai] = useState('07:00');
  const [jamSelesai, setJamSelesai] = useState('08:30');
  const [kelas, setKelas] = useState(kelasWali);
  const [editingId, setEditingId] = useState<string | null>(null);

  const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  // Group schedules by day
  const getJadwalByDay = (day: string) => {
    return jadwalList
      .filter((j) => j.hari === day && (j.kelas === kelasWali || j.kelas === 'Semua'))
      .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));
  };

  const handleResetForm = () => {
    setHari('Senin');
    setSelectedMapelIds([]);
    setJamMulai('07:00');
    setJamSelesai('08:30');
    setKelas(kelasWali);
    setError(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEditClick = (jadwal: Jadwal) => {
    setHari(jadwal.hari);
    setSelectedMapelIds(jadwal.mapelIds);
    setJamMulai(jadwal.jamMulai);
    setJamSelesai(jadwal.jamSelesai);
    setKelas(jadwal.kelas);
    setEditingId(jadwal.id);
    setError(null);
    setShowForm(true);
  };

  const handleToggleMapel = (mapelId: string) => {
    if (selectedMapelIds.includes(mapelId)) {
      setSelectedMapelIds(selectedMapelIds.filter((id) => id !== mapelId));
    } else {
      setSelectedMapelIds([...selectedMapelIds, mapelId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedMapelIds.length === 0) {
      setError('Silakan pilih minimal satu mata pelajaran.');
      return;
    }

    if (jamMulai >= jamSelesai) {
      setError('Jam Mulai harus lebih awal daripada Jam Selesai.');
      return;
    }

    onSaveJadwal({
      id: editingId || `jadwal_${Date.now()}`,
      hari,
      kelas,
      mapelIds: selectedMapelIds,
      jamMulai,
      jamSelesai,
    });

    handleResetForm();
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Jadwal Pelajaran</h2>
          <p className="text-xs text-gray-500 mt-1">
            Atur jadwal jam mengajar mata pelajaran harian di kelas {kelasWali}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Jadwal</span>
          </button>
        )}
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Pencil className="w-4 h-4 text-blue-600" />
            <span>{editingId ? 'Ubah Jadwal Pelajaran' : 'Tambah Jadwal Baru'}</span>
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
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hari</label>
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
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jam Mulai</label>
                <input
                  type="time"
                  value={jamMulai}
                  onChange={(e) => setJamMulai(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jam Selesai</label>
                <input
                  type="time"
                  value={jamSelesai}
                  onChange={(e) => setJamSelesai(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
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

            {/* Subject Multi-Select */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                Pilih Mata Pelajaran (Bisa pilih lebih dari satu untuk jadwal gabungan)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {mapelList.map((mapel) => {
                  const isChecked = selectedMapelIds.includes(mapel.id);
                  return (
                    <button
                      type="button"
                      key={mapel.id}
                      onClick={() => handleToggleMapel(mapel.id)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-semibold text-left transition-all truncate ${
                        isChecked
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-600 mr-1.5 uppercase">
                        {mapel.kode}
                      </span>
                      {mapel.nama}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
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
                Simpan Jadwal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Week Day Board Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {daysOfWeek.map((day) => {
          const daySchedule = getJadwalByDay(day);
          return (
            <div key={day} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
              {/* Day Header */}
              <div className="px-5 py-3.5 bg-slate-900 text-slate-100 flex items-center justify-between shrink-0">
                <span className="font-extrabold text-sm uppercase tracking-wider">{day}</span>
                <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/10">
                  {daySchedule.length} Sesi
                </span>
              </div>

              {/* Day Content */}
              <div className="p-4 space-y-3 flex-1 bg-gray-50/40">
                {daySchedule.length > 0 ? (
                  daySchedule.map((jadwal) => (
                    <div
                      key={jadwal.id}
                      className="p-3 bg-white border border-gray-200/50 rounded-xl hover:shadow-sm hover:border-blue-500/10 transition-all flex justify-between items-start gap-2 group"
                    >
                      <div className="space-y-1 min-w-0">
                        {/* Time label */}
                        <div className="flex items-center gap-1 text-[10px] font-bold text-blue-600 font-mono">
                          <Clock className="w-3 h-3" />
                          <span>
                            {jadwal.jamMulai} - {jadwal.jamSelesai}
                          </span>
                        </div>
                        {/* Subjects */}
                        <div className="font-bold text-gray-900 text-xs tracking-tight leading-tight uppercase">
                          {jadwal.mapelIds
                            .map((id) => mapelList.find((m) => m.id === id)?.nama)
                            .filter(Boolean)
                            .join(' + ')}
                        </div>
                        {/* Class */}
                        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                          {jadwal.kelas}
                        </div>
                      </div>

                      {isAdmin && (
                        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleEditClick(jadwal)}
                            className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-all cursor-pointer"
                            title="Ubah Jadwal"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Hapus jadwal pelajaran ini?')) {
                                onDeleteJadwal(jadwal.id);
                              }
                            }}
                            className="p-1 hover:bg-rose-50 text-rose-600 rounded-all transition-all cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-gray-400 flex flex-col items-center justify-center h-full">
                    <Calendar className="w-8 h-8 text-gray-200 mb-1.5" />
                    <p className="text-[11px] font-medium leading-none">Tidak ada jadwal</p>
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
