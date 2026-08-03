import React, { useState, useEffect } from 'react';
import { NilaiRecord, Siswa, Mapel } from '../types';
import { Calendar, Save, CheckCircle, AlertCircle } from 'lucide-react';

interface NilaiViewProps {
  siswaList: Siswa[];
  mapelList: Mapel[];
  nilaiList: NilaiRecord[];
  onSaveNilai: (record: NilaiRecord) => void;
  kelasWali: string;
}

export default function NilaiView({
  siswaList,
  mapelList,
  nilaiList,
  onSaveNilai,
  kelasWali,
}: NilaiViewProps) {
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [kelas, setKelas] = useState(kelasWali);
  const [mapelId, setMapelId] = useState(mapelList[0]?.id || '');
  const [kategori, setKategori] = useState('UH');
  const [bab, setBab] = useState('');
  const [tujuanPembelajaran, setTujuanPembelajaran] = useState('');
  const [bentukAsesmen, setBentukAsesmen] = useState('Tes Tulis');

  const [grades, setGrades] = useState<{ [siswaId: string]: number }>({});
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filter students by selected class
  const classSiswa = siswaList
    .filter((s) => s.kelas === kelas)
    .sort((a, b) => a.noAbsen - b.noAbsen);

  // Load existing grade record if present for current selections
  useEffect(() => {
    const existing = nilaiList.find(
      (n) =>
        n.tanggal === tanggal &&
        n.kelas === kelas &&
        n.mapelId === mapelId &&
        n.kategori === kategori &&
        n.bab === bab
    );

    if (existing) {
      const g: { [siswaId: string]: number } = {};
      existing.records.forEach((r) => {
        g[r.siswaId] = r.nilai;
      });
      setGrades(g);
      setTujuanPembelajaran(existing.tujuanPembelajaran || '');
      setBentukAsesmen(existing.bentukAsesmen || 'Tes Tulis');
    } else {
      const g: { [siswaId: string]: number } = {};
      classSiswa.forEach((s) => {
        g[s.id] = 0; // Default grade 0 or empty
      });
      setGrades(g);
      setTujuanPembelajaran('');
      setBentukAsesmen('Tes Tulis');
    }
  }, [tanggal, kelas, mapelId, kategori, bab, nilaiList, siswaList]);

  // Unique Classes list for filter
  const classesList = Array.from(new Set(siswaList.map((s) => s.kelas)));
  if (!classesList.includes(kelasWali)) {
    classesList.push(kelasWali);
  }

  const handleGradeChange = (siswaId: string, value: string) => {
    const num = Number(value);
    if (isNaN(num)) return;
    setGrades((prev) => ({
      ...prev,
      [siswaId]: Math.min(100, Math.max(0, num)),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setNotification(null);

    if (classSiswa.length === 0) {
      setNotification({
        type: 'error',
        message: 'Tidak ada siswa di kelas ini untuk dimasukkan nilainya.',
      });
      return;
    }

    if (!mapelId) {
      setNotification({
        type: 'error',
        message: 'Silakan pilih mata pelajaran terlebih dahulu.',
      });
      return;
    }

    if (!bab.trim()) {
      setNotification({
        type: 'error',
        message: 'Silakan isi Bab / Lingkup Materi pelajaran.',
      });
      return;
    }

    const gradeItems = classSiswa.map((s) => ({
      siswaId: s.id,
      nilai: grades[s.id] || 0,
    }));

    onSaveNilai({
      id: `nilai_${tanggal}_${kelas.replace(/\s+/g, '_')}_${mapelId}_${kategori}_${bab.replace(/\s+/g, '_')}`,
      tanggal,
      kelas,
      mapelId,
      kategori,
      bab: bab.trim(),
      tujuanPembelajaran: tujuanPembelajaran.trim(),
      bentukAsesmen,
      records: gradeItems,
      createdAt: new Date().toISOString(),
    });

    setNotification({
      type: 'success',
      message: 'Nilai siswa berhasil disimpan ke database!',
    });

    setTimeout(() => setNotification(null), 3000);
  };

  const activeMapel = mapelList.find((m) => m.id === mapelId);
  const kkm = activeMapel ? activeMapel.kkm : 70;

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Input Nilai Siswa / Asesmen</h2>
          <p className="text-xs text-gray-500 mt-1">
            Input nilai Ulangan Harian, UTS, UAS, atau Tugas, lalu bandingkan dengan nilai KKM kelas
          </p>
        </div>
      </div>

      {/* Control filters panel */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Pilih Kelas</label>
              <select
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                required
              >
                {classesList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Mata Pelajaran</label>
              <select
                value={mapelId}
                onChange={(e) => setMapelId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                required
              >
                {mapelList.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama} (KKM: {m.kkm})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Kategori Asesmen</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                required
              >
                <option value="UH">Ulangan Harian (UH)</option>
                <option value="UTS">Asesmen Tengah Semester (ATS/UTS)</option>
                <option value="UAS">Asesmen Akhir Semester (AAS/UAS)</option>
                <option value="Tugas">Tugas / PR</option>
                <option value="Praktik">Praktik / Proyek</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Bab / Lingkup Materi</label>
              <input
                type="text"
                value={bab}
                onChange={(e) => setBab(e.target.value)}
                placeholder="Contoh: Bab 1: Bilangan Cacah"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Tujuan Pembelajaran (TP) (Opsional)</label>
              <input
                type="text"
                value={tujuanPembelajaran}
                onChange={(e) => setTujuanPembelajaran(e.target.value)}
                placeholder="Contoh: Membaca bilangan cacah besar"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Bentuk Asesmen</label>
              <select
                value={bentukAsesmen}
                onChange={(e) => setBentukAsesmen(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                required
              >
                <option value="Tes Tulis">Tes Tulis (Pilihan Ganda / Isian)</option>
                <option value="Tes Lisan">Tes Lisan / Tanya Jawab</option>
                <option value="Penugasan">Penugasan Mandiri / Kelompok</option>
                <option value="Unjuk Kerja">Unjuk Kerja / Presentasi</option>
                <option value="Produk / Karya">Produk / Karya Seni</option>
              </select>
            </div>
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

        {/* Grade Table */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            {classSiswa.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase tracking-wider border-b border-gray-100">
                    <th className="py-3.5 px-6 text-center w-20">Absen</th>
                    <th className="py-3.5 px-4">Nama Lengkap</th>
                    <th className="py-3.5 px-4 text-center w-24">Gender</th>
                    <th className="py-3.5 px-8 text-center w-48">Nilai (0 - 100)</th>
                    <th className="py-3.5 px-6 text-center w-40">Ketuntasan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                  {classSiswa.map((siswa) => {
                    const nilai = grades[siswa.id] || 0;
                    const isTuntas = nilai >= kkm;
                    return (
                      <tr key={siswa.id} className="hover:bg-gray-50/50 transition-all">
                        <td className="py-3.5 px-6 text-center font-bold text-gray-400">
                          {siswa.noAbsen}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-gray-900">{siswa.nama}</td>
                        <td className="py-3.5 px-4 text-center text-gray-400 font-medium">
                          {siswa.gender}
                        </td>
                        <td className="py-3.5 px-8 text-center">
                          <div className="flex items-center justify-center">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={nilai === 0 ? '' : nilai}
                              onChange={(e) => handleGradeChange(siswa.id, e.target.value)}
                              placeholder="0"
                              className="w-24 px-3.5 py-1.5 text-center font-black rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900"
                            />
                          </div>
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          <span
                            className={`inline-flex items-center justify-center px-3 py-1 text-xs font-bold rounded-lg border ${
                              isTuntas
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-100'
                            }`}
                          >
                            {isTuntas ? 'Tuntas' : 'Remedial'}
                          </span>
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

        {/* Save bar */}
        {classSiswa.length > 0 && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Nilai Asesmen</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
