import React, { useState } from 'react';
import { TugasSiswaRecord, Siswa, Mapel } from '../types';
import { Plus, Trash2, Calendar, CheckSquare, ListTodo, AlertCircle, Save, Pencil } from 'lucide-react';

interface TugasSiswaViewProps {
  tugasList: TugasSiswaRecord[];
  siswaList: Siswa[];
  mapelList: Mapel[];
  onSaveTugas: (record: TugasSiswaRecord) => void;
  onDeleteTugas: (id: string) => void;
  kelasWali: string;
}

export default function TugasSiswaView({
  tugasList,
  siswaList,
  mapelList,
  onSaveTugas,
  onDeleteTugas,
  kelasWali,
}: TugasSiswaViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [selectedTugasId, setSelectedTugasId] = useState<string | null>(null);

  // Form State - New/Edit Assignment
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [kelas, setKelas] = useState(kelasWali);
  const [mapelId, setMapelId] = useState(mapelList[0]?.id || '');
  const [judulTugas, setJudulTugas] = useState('');
  const [batasKumpul, setBatasKumpul] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State - Grading & Status
  const [studentRecords, setStudentRecords] = useState<{
    [siswaId: string]: { status: 'Belum' | 'Selesai'; nilai?: number };
  }>({});

  const classSiswa = siswaList
    .filter((s) => s.kelas === (selectedTugasId ? tugasList.find(t => t.id === selectedTugasId)?.kelas : kelasWali))
    .sort((a, b) => a.noAbsen - b.noAbsen);

  const handleOpenForm = () => {
    setTanggal(new Date().toISOString().split('T')[0]);
    setKelas(kelasWali);
    setMapelId(mapelList[0]?.id || '');
    setJudulTugas('');
    setBatasKumpul(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]); // 1 week due date
    setKeterangan('');
    setError(null);
    setEditingId(null);
    setShowForm(true);
    setSelectedTugasId(null);
  };

  const handleEditClick = (t: TugasSiswaRecord) => {
    setTanggal(t.tanggal);
    setKelas(t.kelas);
    setMapelId(t.mapelId);
    setJudulTugas(t.judulTugas);
    setBatasKumpul(t.batasKumpul);
    setKeterangan(t.keterangan || '');
    setEditingId(t.id);
    setError(null);
    setShowForm(true);
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!judulTugas.trim()) {
      setError('Judul Tugas wajib diisi.');
      return;
    }

    if (!batasKumpul) {
      setError('Batas Pengumpulan wajib diisi.');
      return;
    }

    if (editingId) {
      const existingTugas = tugasList.find((t) => t.id === editingId);
      onSaveTugas({
        id: editingId,
        tanggal,
        kelas,
        mapelId,
        judulTugas: judulTugas.trim(),
        batasKumpul,
        keterangan: keterangan.trim(),
        records: existingTugas ? existingTugas.records : [],
        createdAt: existingTugas ? existingTugas.createdAt : new Date().toISOString(),
      });
    } else {
      // Default student statuses
      const targetSiswa = siswaList.filter((s) => s.kelas === kelas);
      const initialRecords = targetSiswa.map((s) => ({
        siswaId: s.id,
        status: 'Belum' as const,
      }));

      onSaveTugas({
        id: `tugas_${Date.now()}`,
        tanggal,
        kelas,
        mapelId,
        judulTugas: judulTugas.trim(),
        batasKumpul,
        keterangan: keterangan.trim(),
        records: initialRecords,
        createdAt: new Date().toISOString(),
      });
    }

    setEditingId(null);
    setShowForm(false);
  };

  const handleSelectTugas = (t: TugasSiswaRecord) => {
    setSelectedTugasId(t.id);
    const recs: typeof studentRecords = {};
    t.records.forEach((r) => {
      recs[r.siswaId] = { status: r.status, nilai: r.nilai };
    });
    setStudentRecords(recs);
    setShowForm(false);
  };

  const handleStatusChange = (siswaId: string, status: 'Belum' | 'Selesai') => {
    setStudentRecords((prev) => ({
      ...prev,
      [siswaId]: {
        ...prev[siswaId],
        status,
        nilai: status === 'Belum' ? undefined : (prev[siswaId]?.nilai || 80),
      },
    }));
  };

  const handleGradeChange = (siswaId: string, value: string) => {
    const num = Number(value);
    setStudentRecords((prev) => ({
      ...prev,
      [siswaId]: {
        ...prev[siswaId],
        nilai: isNaN(num) ? undefined : num,
      },
    }));
  };

  const handleSaveGrading = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTugasId) return;

    const currentTugas = tugasList.find((t) => t.id === selectedTugasId);
    if (!currentTugas) return;

    const updatedRecords = classSiswa.map((s) => ({
      siswaId: s.id,
      status: studentRecords[s.id]?.status || 'Belum',
      nilai: studentRecords[s.id]?.nilai,
    }));

    onSaveTugas({
      ...currentTugas,
      records: updatedRecords,
    });

    alert('Status pengumpulan dan nilai tugas berhasil diperbarui!');
    setSelectedTugasId(null);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Pengumpulan Tugas &amp; PR</h2>
          <p className="text-xs text-gray-500 mt-1">
            Buat tugas kelas, rekap pengumpulan PR, dan masukkan nilai tugas siswa
          </p>
        </div>

        <button
          onClick={handleOpenForm}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Tugas Baru</span>
        </button>
      </div>

      {/* Form: Create/Edit New Task */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Pencil className="w-4 h-4 text-blue-600" />
            <span>{editingId ? 'Ubah Tugas Siswa' : 'Buat Tugas Baru'}</span>
          </h3>

          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmitNew} className="space-y-4">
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
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Batas Pengumpulan</label>
                <input
                  type="date"
                  value={batasKumpul}
                  onChange={(e) => setBatasKumpul(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Mata Pelajaran</label>
                <select
                  value={mapelId}
                  onChange={(e) => setMapelId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
                  required
                >
                  {mapelList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama}
                    </option>
                  ))}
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
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Judul Tugas / PR</label>
              <input
                type="text"
                value={judulTugas}
                onChange={(e) => setJudulTugas(e.target.value)}
                placeholder="Contoh: Membuat jaring-jaring balok"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Keterangan / Instruksi Tambahan (Opsional)</label>
              <textarea
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Tulis instruksi pengerjaan tugas, buku halaman berapa, dikerjakan secara individu/berkelompok..."
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setShowForm(false);
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                {editingId ? 'Simpan Perubahan' : 'Simpan Tugas'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Grid: Assignment Lists & Grading Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Task list */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-slate-900 text-slate-100 font-extrabold text-xs uppercase tracking-wider border-b border-slate-800">
              Daftar Tugas Aktif
            </div>

            <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto">
              {tugasList.length > 0 ? (
                tugasList.map((t) => {
                  const mapelObj = mapelList.find((m) => m.id === t.mapelId);
                  const selesaiCount = t.records.filter((r) => r.status === 'Selesai').length;
                  const total = t.records.length;
                  const percent = total > 0 ? Math.round((selesaiCount / total) * 100) : 0;
                  const isSelected = selectedTugasId === t.id;

                  return (
                    <div
                      key={t.id}
                      onClick={() => handleSelectTugas(t)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer group ${
                        isSelected
                          ? 'bg-blue-50 border-blue-500 shadow-sm'
                          : 'bg-white border-gray-150 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 font-semibold text-[10px] rounded uppercase">
                          {mapelObj ? mapelObj.nama : 'Mapel'}
                        </span>
                        
                        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditClick(t);
                            }}
                            className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-all cursor-pointer"
                            title="Ubah Tugas"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Hapus tugas ${t.judulTugas}?`)) {
                                onDeleteTugas(t.id);
                                if (selectedTugasId === t.id) setSelectedTugasId(null);
                              }
                            }}
                            className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-all cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h4 className="font-bold text-gray-900 text-sm mt-2 leading-tight">
                        {t.judulTugas}
                      </h4>
                      <p className="text-[11px] text-gray-500 mt-1 font-medium">
                        Batas Kumpul: <span className="text-orange-600 font-bold">{t.batasKumpul}</span>
                      </p>

                      <div className="mt-3 flex items-center justify-between text-[11px] text-gray-500 font-bold">
                        <span>Pengumpulan</span>
                        <span>{selesaiCount} / {total} Anak ({percent}%)</span>
                      </div>
                      
                      <div className="w-full bg-gray-200 h-1 rounded-full mt-1.5 overflow-hidden">
                        <div
                          className="bg-blue-600 h-1 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center">
                  <ListTodo className="w-10 h-10 text-gray-200 mb-2" />
                  <p className="text-xs font-semibold leading-none">Belum ada tugas dibuat</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Column 2: Grading/Marking Sheet */}
        <div className="lg:col-span-2">
          {selectedTugasId ? (
            <form onSubmit={handleSaveGrading} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full animate-in fade-in duration-250">
              <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm uppercase tracking-wider">Lembar Penilaian Tugas</h3>
                  <p className="text-xs text-white/80 font-medium mt-0.5 leading-none">
                    {tugasList.find((t) => t.id === selectedTugasId)?.judulTugas}
                  </p>
                </div>
                
                <button
                  type="submit"
                  className="px-4 py-2 bg-white text-blue-700 text-xs font-bold rounded-xl flex items-center gap-1.5 hover:bg-blue-50 transition-all cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Nilai</span>
                </button>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase tracking-wider border-b border-gray-100">
                      <th className="py-3 px-6 text-center w-20">Absen</th>
                      <th className="py-3 px-4">Nama Siswa</th>
                      <th className="py-3 px-4 text-center w-36">Status</th>
                      <th className="py-3 px-8 text-center w-40">Nilai (Jika Selesai)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                    {classSiswa.map((siswa) => {
                      const rec = studentRecords[siswa.id] || { status: 'Belum' };
                      const isSelesai = rec.status === 'Selesai';
                      return (
                        <tr key={siswa.id} className="hover:bg-gray-50/50 transition-all">
                          <td className="py-3 px-6 text-center font-bold text-gray-400">
                            {siswa.noAbsen}
                          </td>
                          <td className="py-3 px-4 font-bold text-gray-900">{siswa.nama}</td>
                          <td className="py-3 px-4 text-center">
                            {/* Toggle Switch Pill */}
                            <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50">
                              <button
                                type="button"
                                onClick={() => handleStatusChange(siswa.id, 'Belum')}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                                  !isSelesai
                                    ? 'bg-rose-500 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                              >
                                Belum
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(siswa.id, 'Selesai')}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                                  isSelesai
                                    ? 'bg-emerald-500 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                              >
                                Selesai
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-8 text-center">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={rec.nilai === undefined ? '' : rec.nilai}
                              onChange={(e) => handleGradeChange(siswa.id, e.target.value)}
                              placeholder="-"
                              disabled={!isSelesai}
                              className="w-20 px-3 py-1 text-center font-black rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900 bg-white disabled:bg-gray-50 disabled:border-gray-100 disabled:text-gray-300"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </form>
          ) : (
            <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center text-gray-400 flex flex-col items-center justify-center h-full min-h-[300px]">
              <CheckSquare className="w-14 h-14 text-gray-200 mb-3" />
              <h3 className="font-bold text-gray-700 text-sm mb-1">Tidak ada tugas terpilih</h3>
              <p className="text-xs text-gray-500 max-w-xs leading-normal">
                Silakan pilih salah satu tugas dari daftar di samping untuk memulai penilaian dan status pengumpulan murid.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
