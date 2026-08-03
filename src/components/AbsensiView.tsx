import React, { useState, useEffect } from 'react';
import { AbsensiRecord, Siswa } from '../types';
import { Calendar, Save, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface AbsensiViewProps {
  siswaList: Siswa[];
  absensiList: AbsensiRecord[];
  onSaveAbsensi: (record: AbsensiRecord) => void;
  kelasWali: string;
}

export default function AbsensiView({
  siswaList,
  absensiList,
  onSaveAbsensi,
  kelasWali,
}: AbsensiViewProps) {
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [kelas, setKelas] = useState(kelasWali);
  const [records, setRecords] = useState<{ [siswaId: string]: 'H' | 'S' | 'I' | 'A' }>({});
  const [keterangan, setKeterangan] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filter students by selected class
  const classSiswa = siswaList
    .filter((s) => s.kelas === kelas)
    .sort((a, b) => a.noAbsen - b.noAbsen);

  // Load existing attendance record if present for the selected date + class
  useEffect(() => {
    const existing = absensiList.find((a) => a.tanggal === tanggal && a.kelas === kelas);
    if (existing) {
      const recs: { [siswaId: string]: 'H' | 'S' | 'I' | 'A' } = {};
      existing.records.forEach((r) => {
        recs[r.siswaId] = r.status;
      });
      setRecords(recs);
      setKeterangan(existing.keterangan || '');
    } else {
      // Default all to 'H' (Hadir)
      const recs: { [siswaId: string]: 'H' | 'S' | 'I' | 'A' } = {};
      classSiswa.forEach((s) => {
        recs[s.id] = 'H';
      });
      setRecords(recs);
      setKeterangan('');
    }
  }, [tanggal, kelas, absensiList, siswaList]);

  // Unique Classes list for filter
  const classesList = Array.from(new Set(siswaList.map((s) => s.kelas)));
  if (!classesList.includes(kelasWali)) {
    classesList.push(kelasWali);
  }

  const handleStatusChange = (siswaId: string, status: 'H' | 'S' | 'I' | 'A') => {
    setRecords((prev) => ({
      ...prev,
      [siswaId]: status,
    }));
  };

  const handleSetAllHadir = () => {
    const recs: { [siswaId: string]: 'H' | 'S' | 'I' | 'A' } = {};
    classSiswa.forEach((s) => {
      recs[s.id] = 'H';
    });
    setRecords(recs);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setNotification(null);

    if (classSiswa.length === 0) {
      setNotification({
        type: 'error',
        message: 'Tidak ada siswa di kelas ini untuk diambil presensinya.',
      });
      return;
    }

    const attendanceItems = classSiswa.map((s) => ({
      siswaId: s.id,
      status: records[s.id] || 'H',
    }));

    onSaveAbsensi({
      id: `absen_${tanggal}_${kelas.replace(/\s+/g, '_')}`,
      tanggal,
      kelas,
      records: attendanceItems,
      keterangan: keterangan.trim(),
      createdAt: new Date().toISOString(),
    });

    setNotification({
      type: 'success',
      message: `Presensi kelas ${kelas} tanggal ${tanggal} berhasil disimpan!`,
    });

    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Presensi Harian Siswa</h2>
          <p className="text-xs text-gray-500 mt-1">
            Ambil absensi murid harian, catat alasan ketidakhadiran, dan tinjau rekapnya
          </p>
        </div>
      </div>

      {/* Control filters panel */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <span>Pilih Tanggal</span>
          </label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
            Pilih Kelas
          </label>
          <select
            value={kelas}
            onChange={(e) => setKelas(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
          >
            {classesList.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <button
            type="button"
            onClick={handleSetAllHadir}
            className="w-full px-4 py-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Set Semua Hadir (H)</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`flex items-center gap-2.5 p-4 rounded-xl border animate-in slide-in-from-top-4 duration-200 ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
              : 'bg-rose-50 border-rose-100 text-rose-700'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span className="text-sm font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Absensi Sheet representation */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            {classSiswa.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase tracking-wider border-b border-gray-100">
                    <th className="py-3.5 px-6 text-center w-20">Absen</th>
                    <th className="py-3.5 px-4">Nama Lengkap</th>
                    <th className="py-3.5 px-4 text-center w-24">Gender</th>
                    <th className="py-3.5 px-8 text-center w-80">Status Kehadiran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                  {classSiswa.map((siswa) => {
                    const status = records[siswa.id] || 'H';
                    return (
                      <tr key={siswa.id} className="hover:bg-gray-50/50 transition-all">
                        <td className="py-4 px-6 text-center font-bold text-gray-400">
                          {siswa.noAbsen}
                        </td>
                        <td className="py-4 px-4 font-bold text-gray-900">{siswa.nama}</td>
                        <td className="py-4 px-4 text-center">
                          <span className="text-xs font-bold text-gray-400">{siswa.gender}</span>
                        </td>
                        <td className="py-4 px-8 text-center">
                          {/* Radio Pill Selectors */}
                          <div className="flex items-center justify-center gap-1.5">
                            {[
                              { key: 'H', label: 'Hadir', bg: 'peer-checked:bg-blue-600 peer-checked:text-white', text: 'text-gray-500' },
                              { key: 'S', label: 'Sakit', bg: 'peer-checked:bg-amber-500 peer-checked:text-white', text: 'text-gray-500' },
                              { key: 'I', label: 'Izin', bg: 'peer-checked:bg-purple-500 peer-checked:text-white', text: 'text-gray-500' },
                              { key: 'A', label: 'Alfa', bg: 'peer-checked:bg-rose-500 peer-checked:text-white', text: 'text-gray-500' },
                            ].map((opt) => (
                              <label
                                key={opt.key}
                                className="relative flex-1 max-w-[70px] text-center cursor-pointer select-none"
                              >
                                <input
                                  type="radio"
                                  name={`status-${siswa.id}`}
                                  value={opt.key}
                                  checked={status === opt.key}
                                  onChange={() => handleStatusChange(siswa.id, opt.key as any)}
                                  className="sr-only peer"
                                />
                                <div
                                  className={`py-1.5 border border-gray-200 rounded-lg text-xs font-bold transition-all hover:bg-gray-50 ${opt.bg} ${opt.text}`}
                                >
                                  {opt.key}
                                </div>
                              </label>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center bg-white">
                <AlertCircle className="w-12 h-12 text-gray-200 mb-2" />
                <p className="text-sm font-medium">Tidak ada siswa terdaftar di {kelas}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer actions: Notes + Save */}
        {classSiswa.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                Catatan Kejadian Hari Ini (Opsional)
              </label>
              <textarea
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Tulis keterangan, kejadian penting kelas, atau alasan ketidakhadiran siswa..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900"
                rows={3}
              />
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-100">
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Presensi Harian</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
