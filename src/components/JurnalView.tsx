import React, { useState } from 'react';
import { JurnalRecord, Mapel } from '../types';
import { Plus, Trash2, Calendar, FileText, Search, AlertCircle, Sparkles, Pencil } from 'lucide-react';

interface JurnalViewProps {
  jurnalList: JurnalRecord[];
  mapelList: Mapel[];
  onSaveJurnal: (record: JurnalRecord) => void;
  onDeleteJurnal: (id: string) => void;
  kelasWali: string;
}

export default function JurnalView({
  jurnalList,
  mapelList,
  onSaveJurnal,
  onDeleteJurnal,
  kelasWali,
}: JurnalViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterMapel, setFilterMapel] = useState('Semua');

  // Form State
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [jam, setJam] = useState('1-2');
  const [kelas, setKelas] = useState(kelasWali);
  const [mapelId, setMapelId] = useState(mapelList[0]?.id || '');
  const [materi, setMateri] = useState('');
  const [hambatan, setHambatan] = useState('');
  const [solusi, setSolusi] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleResetForm = () => {
    setTanggal(new Date().toISOString().split('T')[0]);
    setJam('1-2');
    setKelas(kelasWali);
    setMapelId(mapelList[0]?.id || '');
    setMateri('');
    setHambatan('');
    setSolusi('');
    setError(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEditClick = (j: JurnalRecord) => {
    setTanggal(j.tanggal);
    setJam(j.jam);
    setKelas(j.kelas);
    setMapelId(j.mapelId);
    setMateri(j.materi);
    setHambatan(j.hambatan || '');
    setSolusi(j.solusi || '');
    setEditingId(j.id);
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!materi.trim()) {
      setError('Materi pembelajaran wajib diisi.');
      return;
    }

    onSaveJurnal({
      id: editingId || `jurnal_${Date.now()}`,
      tanggal,
      jam,
      kelas,
      mapelId,
      materi: materi.trim(),
      hambatan: hambatan.trim(),
      solusi: solusi.trim(),
      createdAt: new Date().toISOString(),
    });

    handleResetForm();
  };

  const filteredJurnal = jurnalList
    .filter((j) => {
      const matchesSearch =
        j.materi.toLowerCase().includes(search.toLowerCase()) ||
        (j.hambatan && j.hambatan.toLowerCase().includes(search.toLowerCase()));
      const matchesMapel = filterMapel === 'Semua' || j.mapelId === filterMapel;
      return matchesSearch && matchesMapel;
    })
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Jurnal Mengajar Guru</h2>
          <p className="text-xs text-gray-500 mt-1">
            Catat agenda materi mengajar, kendala pembelajaran kelas, dan tindak lanjut/solusinya
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tulis Jurnal Baru</span>
        </button>
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Pencil className="w-4 h-4 text-blue-600" />
            <span>{editingId ? 'Ubah Catatan Jurnal Mengajar' : 'Catat Jurnal Mengajar Harian'}</span>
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
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jam Pelajaran (Ke-)</label>
                <input
                  type="text"
                  value={jam}
                  onChange={(e) => setJam(e.target.value)}
                  placeholder="Contoh: 1-2, 3-4"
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
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Materi / Kegiatan Pembelajaran</label>
              <textarea
                value={materi}
                onChange={(e) => setMateri(e.target.value)}
                placeholder="Tulis ringkasan materi, KD/TP yang diajarkan, aktivitas murid, latihan soal..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-900"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hambatan / Kendala Siswa (Opsional)</label>
                <textarea
                  value={hambatan}
                  onChange={(e) => setHambatan(e.target.value)}
                  placeholder="Misal: Beberapa murid belum membawa busur derajat, konsentrasi menurun karena cuaca panas..."
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Solusi / Tindak Lanjut (Opsional)</label>
                <textarea
                  value={solusi}
                  onChange={(e) => setSolusi(e.target.value)}
                  placeholder="Misal: Meminjamkan busur derajat milik sekolah, melakukan stretching/peregangan di tengah jam pelajaran..."
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                />
              </div>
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
                {editingId ? 'Simpan Perubahan' : 'Simpan Jurnal'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Logs Table Representation */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        {/* Search controls */}
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari materi / kendala..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider hidden md:inline">Mapel:</span>
            <select
              value={filterMapel}
              onChange={(e) => setFilterMapel(e.target.value)}
              className="w-full sm:w-48 px-3 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
            >
              <option value="Semua">Semua Mapel</option>
              {mapelList.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chronological Table */}
        <div className="overflow-x-auto">
          {filteredJurnal.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase tracking-wider border-b border-gray-100">
                  <th className="py-3.5 px-6 w-32">Tanggal</th>
                  <th className="py-3.5 px-4 w-24 text-center">Jam Ke-</th>
                  <th className="py-3.5 px-4 w-40 text-center">Mata Pelajaran</th>
                  <th className="py-3.5 px-4">Materi Pembelajaran</th>
                  <th className="py-3.5 px-4">Hambatan &amp; Solusi</th>
                  <th className="py-3.5 px-4 text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {filteredJurnal.map((j) => {
                  const mapelObj = mapelList.find((m) => m.id === j.mapelId);
                  return (
                    <tr key={j.id} className="hover:bg-gray-50/50 transition-all align-top">
                      <td className="py-4 px-6 font-bold text-gray-900 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>{j.tanggal}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mt-0.5">
                          {j.kelas}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-md">
                          {j.jam}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 font-semibold text-xs rounded-full">
                          {mapelObj ? mapelObj.nama : 'Mata Pelajaran'}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-medium text-gray-800 leading-relaxed max-w-sm">
                        {j.materi}
                      </td>
                      <td className="py-4 px-4 space-y-1.5 max-w-sm">
                        {j.hambatan ? (
                          <div className="text-xs text-rose-700 bg-rose-50/70 border border-rose-100/50 p-2 rounded-lg">
                            <strong className="block text-[10px] uppercase tracking-wider mb-0.5">Hambatan:</strong>
                            {j.hambatan}
                          </div>
                        ) : null}
                        {j.solusi ? (
                          <div className="text-xs text-emerald-700 bg-emerald-50/70 border border-emerald-100/50 p-2 rounded-lg flex items-start gap-1">
                            <Sparkles className="w-3.5 h-3.5 shrink-0 text-emerald-500 mt-0.5" />
                            <div>
                              <strong className="block text-[10px] uppercase tracking-wider mb-0.5">Solusi/RTL:</strong>
                              {j.solusi}
                            </div>
                          </div>
                        ) : null}
                        {!j.hambatan && !j.solusi && (
                          <span className="text-xs text-gray-400 italic">Lancar, tidak ada hambatan</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleEditClick(j)}
                            className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-all cursor-pointer"
                            title="Ubah Jurnal"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Hapus log jurnal mengajar ini?')) {
                                onDeleteJurnal(j.id);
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
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center bg-white">
              <FileText className="w-12 h-12 text-gray-200 mb-2" />
              <p className="text-sm font-medium">Belum ada catatan jurnal mengajar</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
