import React, { useState, useRef } from 'react';
import { api } from '../services/api';
import { Siswa } from '../types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  UserPlus, 
  Upload, 
  FileSpreadsheet, 
  Sparkles, 
  AlertCircle, 
  Download, 
  Check, 
  X, 
  Info, 
  UserCheck, 
  FileText, 
  ArrowLeft, 
  RefreshCw 
} from 'lucide-react';

interface SiswaViewProps {
  siswaList: Siswa[];
  onSaveSiswa: (siswa: Siswa) => void;
  onDeleteSiswa: (id: string) => void;
  onDeleteAllSiswa: () => void;
  onImportSiswaMassal: (siswaData: Omit<Siswa, 'id'>[]) => void;
  kelasWali: string;
  isAdmin?: boolean;
}

export default function SiswaView({
  siswaList,
  onSaveSiswa,
  onDeleteSiswa,
  onDeleteAllSiswa,
  onImportSiswaMassal,
  kelasWali,
  isAdmin = false,
}: SiswaViewProps) {
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState(kelasWali);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showImportForm, setShowImportForm] = useState(false);
  const [editSiswaId, setEditSiswaId] = useState<string | null>(null);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);

  // Single Student Form State
  const [noAbsen, setNoAbsen] = useState<number>(siswaList.length + 1);
  const [nisn, setNisn] = useState('');
  const [nis, setNis] = useState('');
  const [nama, setNama] = useState('');
  const [gender, setGender] = useState<'L' | 'P'>('L');
  const [alamat, setAlamat] = useState('');
  const [kelas, setKelas] = useState(kelasWali);

  // Mass Import Form State
  const [bulkText, setBulkText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [parsedStudents, setParsedStudents] = useState<Omit<Siswa, 'id'>[]>([]);
  const [autoSequenceAbsen, setAutoSequenceAbsen] = useState(true);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleExportExcel = async () => {
    try {
        const blob = await api.exportExcel("siswa");

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "Data_Siswa.xlsx";
        a.click();

        URL.revokeObjectURL(url);
    } catch (err) {
        console.error(err);
        alert("Export gagal");
    }
};

  // Filter and Search Siswa
  const filteredSiswa = siswaList
    .filter(
      (s) =>
        (filterKelas === 'Semua' || s.kelas === filterKelas) &&
        s.nama.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => a.noAbsen - b.noAbsen);

  // Unique Classes list for filter
  const classesList = ['Semua', ...Array.from(new Set(siswaList.map((s) => s.kelas)))];
  if (!classesList.includes(kelasWali)) {
    classesList.push(kelasWali);
  }

  const handleEdit = (s: Siswa) => {
    setEditSiswaId(s.id);
    setNoAbsen(s.noAbsen);
    setNisn(s.nisn);
    setNis(s.nis);
    setNama(s.nama);
    setGender(s.gender);
    setAlamat(s.alamat);
    setKelas(s.kelas);
    setShowAddForm(true);
    setShowImportForm(false);
  };

  const handleResetForm = () => {
    setEditSiswaId(null);
    setNoAbsen(siswaList.length + 1);
    setNisn('');
    setNis('');
    setNama('');
    setGender('L');
    setAlamat('');
    setKelas(kelasWali);
    setShowAddForm(false);
  };

  const handleSubmitSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;

    onSaveSiswa({
      id: editSiswaId || `siswa_${Date.now()}`,
      noAbsen,
      nisn,
      nis,
      nama: nama.trim(),
      gender,
      alamat,
      kelas,
    });

    handleResetForm();
  };

  // CSV and Paste parsing logic
  const parseInputText = (text: string) => {
    setImportError(null);
    setImportSuccessMsg(null);
    if (!text.trim()) {
      setImportError('Data kosong. Silakan tempel data atau pilih file CSV terlebih dahulu.');
      return;
    }

    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) {
      setImportError('Tidak ada baris data yang valid ditemukan.');
      return;
    }

    // Try to auto-detect separator
    const firstLine = lines[0];
    let separator = '\t';
    if (!firstLine.includes('\t')) {
      if (firstLine.includes(';')) {
        separator = ';';
      } else if (firstLine.includes(',')) {
        separator = ',';
      }
    }

    let colIndices = {
      nama: 0,
      gender: 1,
      nisn: 2,
      nis: 3,
      alamat: 4
    };

    let startIndex = 0;

    // Split CSV Line properly considering double quotes and escaped separators
    const parseCSVLine = (line: string, sep: string) => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === sep && !inQuotes) {
          result.push(current);
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current);
      return result.map(p => p.trim());
    };

    const firstParts = parseCSVLine(firstLine, separator).map(p => p.toLowerCase());

    // Detect if first line is a header row
    const isHeader = firstParts.some(p => 
      p.includes('nama') || 
      p.includes('siswa') || 
      p.includes('gender') || 
      p.includes('kelamin') || 
      p.includes('jk') || 
      p.includes('nisn') || 
      p.includes('nis') || 
      p.includes('alamat')
    );

    if (isHeader) {
      startIndex = 1;
      firstParts.forEach((part, index) => {
        if (part.includes('nama') || part.includes('siswa') || part.includes('murid')) {
          colIndices.nama = index;
        } else if (part.includes('gender') || part.includes('kelamin') || part.includes('sex') || part.includes('jk') || part.includes('jenis')) {
          colIndices.gender = index;
        } else if (part.includes('nisn')) {
          colIndices.nisn = index;
        } else if (part.includes('nis') && !part.includes('nisn')) {
          colIndices.nis = index;
        } else if (part.includes('alamat') || part.includes('rumah') || part.includes('tinggal')) {
          colIndices.alamat = index;
        }
      });
    }

    const tempParsed: Omit<Siswa, 'id'>[] = [];
    const classCount = siswaList.filter(s => s.kelas === kelasWali).length;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const parts = parseCSVLine(line, separator);
      
      if (parts.length > 0) {
        const rawNama = parts[colIndices.nama] || parts[0] || '';
        if (!rawNama || rawNama.trim() === '') continue; // skip empty name rows

        const rawGender = parts[colIndices.gender] || parts[1] || 'L';
        const rawNisn = parts[colIndices.nisn] || parts[2] || '';
        const rawNis = parts[colIndices.nis] || parts[3] || '';
        const rawAlamat = parts[colIndices.alamat] || parts[4] || '';

        // Normalize gender
        let normalizedGender: 'L' | 'P' = 'L';
        const gLower = rawGender.trim().toLowerCase();
        if (gLower.startsWith('p') || gLower.includes('perempuan') || gLower === 'female' || gLower === 'w') {
          normalizedGender = 'P';
        }

        const currentAbsenNo = classCount + 1 + tempParsed.length;

        tempParsed.push({
          noAbsen: currentAbsenNo,
          nama: rawNama.trim(),
          gender: normalizedGender,
          nisn: rawNisn.trim().replace(/^'/, ''), // remove Excel single quote prefix
          nis: rawNis.trim().replace(/^'/, ''),
          alamat: rawAlamat.trim().replace(/^"|"$/g, ''),
          kelas: kelasWali
        });
      }
    }

    if (tempParsed.length === 0) {
      setImportError('Tidak ada baris siswa yang berhasil dibaca. Pastikan format kolom sesuai.');
    } else {
      setParsedStudents(tempParsed);
      setImportError(null);
    }
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    parseInputText(bulkText);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readAndParseFile(file);
  };

  const readAndParseFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      parseInputText(text);
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      readAndParseFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpdatePreviewRow = (index: number, updatedItem: Omit<Siswa, 'id'>) => {
    const updated = [...parsedStudents];
    updated[index] = updatedItem;
    setParsedStudents(updated);
  };

  const handleDeletePreviewRow = (index: number) => {
    const updated = parsedStudents.filter((_, i) => i !== index);
    if (autoSequenceAbsen) {
      const classCount = siswaList.filter(s => s.kelas === kelasWali).length;
      updated.forEach((item, idx) => {
        item.noAbsen = classCount + 1 + idx;
      });
    }
    setParsedStudents(updated);
  };

  const handleAddPreviewRow = () => {
    const classCount = siswaList.filter(s => s.kelas === kelasWali).length;
    const currentAbsenNo = classCount + 1 + parsedStudents.length;
    setParsedStudents([
      ...parsedStudents,
      {
        noAbsen: currentAbsenNo,
        nama: '',
        gender: 'L',
        nisn: '',
        nis: '',
        alamat: '',
        kelas: kelasWali
      }
    ]);
  };

  const handleToggleAutoSequence = (checked: boolean) => {
    setAutoSequenceAbsen(checked);
    if (checked) {
      const classCount = siswaList.filter(s => s.kelas === kelasWali).length;
      const updated = parsedStudents.map((item, idx) => ({
        ...item,
        noAbsen: classCount + 1 + idx
      }));
      setParsedStudents(updated);
    }
  };

  const handleConfirmImport = () => {
    if (parsedStudents.length === 0) return;
    
    const hasBlankNames = parsedStudents.some(s => !s.nama.trim());
    if (hasBlankNames) {
      setImportError('Semua baris siswa di tabel pratinjau harus memiliki Nama Lengkap.');
      return;
    }

    onImportSiswaMassal(parsedStudents);
    setImportSuccessMsg(`Berhasil mengimpor ${parsedStudents.length} siswa ke Kelas ${kelasWali}!`);
    setParsedStudents([]);
    setBulkText('');
    setImportError(null);
    
    setTimeout(() => {
      setShowImportForm(false);
      setImportSuccessMsg(null);
    }, 2500);
  };

  const handleDownloadTemplate = () => {
    const headers = ['Nama Siswa', 'Gender (L/P)', 'NISN', 'NIS', 'Alamat Rumah'];
    const rows = [
      ['Ahmad Pratama', 'L', '0123456789', '10234', 'Jl. Merdeka No. 45'],
      ['Siti Khadijah', 'P', '0123456790', '10235', 'Gg. Damai No. 12'],
      ['Budi Gunawan', 'L', '0123456791', '10236', 'Jl. Sudirman Kec. Sukasari'],
    ];
    
    // Add BOM for correct Excel rendering with UTF-8
    const csvContent = "\uFEFF" 
      + [headers.join(';'), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(';'))].join('\r\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Template_Excel_Siswa_Kelas_${kelasWali}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Daftar Siswa</h2>
          <p className="text-xs text-gray-500 mt-1">
            Kelola data murid, nomor induk, absensi, dan profil kelas {kelasWali}
          </p>
        </div>
        
        {isAdmin && (
          <div className="flex items-center gap-2">
            {siswaList.length > 0 && (
              <button
                onClick={() => setShowDeleteAllConfirm(true)}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-sm font-semibold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4 animate-bounce" />
                <span>Hapus Semua Siswa</span>
              </button>
            )}

            <button
    onClick={handleExportExcel}
    className="px-4 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-sm font-semibold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
>
    <Download className="w-4 h-4" />
    <span>Export Excel</span>
</button>
            <button
              onClick={() => {
                setShowImportForm(true);
                setShowAddForm(false);
              }}
              className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-sm font-semibold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Impor Massal</span>
            </button>
            
            <button
              onClick={() => {
                setShowAddForm(true);
                setShowImportForm(false);
                setEditSiswaId(null);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Siswa</span>
            </button>
          </div>
        )}
      </div>

      {/* Forms Drawer */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
            {editSiswaId ? 'Ubah Profil Siswa' : 'Tambah Siswa Baru'}
          </h3>
          <form onSubmit={handleSubmitSingle} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">No Absen</label>
              <input
                type="number"
                value={noAbsen}
                onChange={(e) => setNoAbsen(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">NISN</label>
              <input
                type="text"
                value={nisn}
                onChange={(e) => setNisn(e.target.value)}
                placeholder="10 digit nomor NISN"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">NIS</label>
              <input
                type="text"
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                placeholder="Nomor Induk Sekolah"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Masukkan Nama Lengkap"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jenis Kelamin</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'L' | 'P')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Alamat</label>
              <input
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Alamat Lengkap Rumah"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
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
            
            <div className="md:col-span-3 flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={handleResetForm}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                {editSiswaId ? 'Simpan Perubahan' : 'Simpan Siswa'}
              </button>
            </div>
          </form>
        </div>
      )}

      {showImportForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-top-4 duration-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Impor Siswa Massal dari Excel
                </h3>
                <p className="text-xs text-gray-500">
                  Format Kolom: Nama Siswa, Gender, NISN, NIS, Alamat Rumah
                </p>
              </div>
            </div>

            <button
              onClick={handleDownloadTemplate}
              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-100 flex items-center gap-1.5 transition-all cursor-pointer animate-pulse"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Template Excel/CSV</span>
            </button>
          </div>

          {importSuccessMsg && (
            <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm font-semibold rounded-xl">
              <div className="p-1.5 bg-emerald-100 rounded-lg text-emerald-700">
                <Check className="w-5 h-5" />
              </div>
              <span>{importSuccessMsg}</span>
            </div>
          )}

          {importError && (
            <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl">
              <div className="p-1.5 bg-rose-100 rounded-lg text-rose-600">
                <AlertCircle className="w-5 h-5" />
              </div>
              <span>{importError}</span>
            </div>
          )}

          {parsedStudents.length === 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Method 1: File Drag & Drop */}
              <div 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl transition-all ${
                  dragActive 
                    ? "border-emerald-500 bg-emerald-50/40" 
                    : "border-gray-200 bg-gray-50/30 hover:bg-gray-50/60"
                }`}
              >
                <Upload className="w-10 h-10 text-gray-300 mb-3" />
                <h4 className="text-sm font-bold text-gray-800 mb-1">Metode A: Unggah File Excel/CSV</h4>
                <p className="text-xs text-gray-400 text-center max-w-xs mb-4 leading-relaxed">
                  Drag & drop berkas `.csv` atau `.txt` hasil ekspor Excel Anda di sini, atau klik tombol di bawah untuk memilih file.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Pilih Berkas (.csv / .txt)
                </button>
              </div>

              {/* Method 2: Copy Paste */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Metode B: Salin-Tempel (Copy Paste) Kolom Excel</h4>
                  <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2.5 py-0.5 rounded-full border border-amber-100">Sangat Praktis</span>
                </div>
                <form onSubmit={handlePasteSubmit} className="space-y-3">
                  <textarea
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    rows={4}
                    placeholder="Contoh format tempel (Bisa langsung Ctrl+V dari Excel):&#10;Ahmad Pratama	L	0123456789	10234	Jl. Merdeka No. 45&#10;Siti Khadijah	P	0123456790	10235	Gg. Damai No. 12"
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-gray-900 text-xs font-mono leading-relaxed"
                  />
                  <div className="flex justify-between items-center gap-4">
                    <span className="text-[10px] text-gray-400 leading-normal max-w-[60%]">
                      💡 <strong>Tips:</strong> Salin sel data di Excel (Ctrl+C), lalu klik di area atas dan tempel (Ctrl+V).
                    </span>
                    <button
                      type="submit"
                      disabled={!bulkText.trim()}
                      className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                        bulkText.trim()
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/10'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Proses Data</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            // Interactive Preview Table
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>Pratinjau Hasil Pembacaan Data ({parsedStudents.length} Siswa Terdeteksi)</span>
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">Silakan periksa kembali atau sunting langsung di tabel sebelum disimpan permanen.</p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-600 bg-white px-3 py-1.5 border border-gray-100 rounded-lg">
                    <input
                      type="checkbox"
                      checked={autoSequenceAbsen}
                      onChange={(e) => handleToggleAutoSequence(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Urutkan nomor absen otomatis</span>
                  </label>
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-inner max-h-96 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-gray-100 z-10 border-b border-gray-200">
                    <tr className="text-gray-500 font-bold text-[10px] uppercase tracking-wider">
                      <th className="py-2.5 px-3 text-center w-20">No Absen</th>
                      <th className="py-2.5 px-3 min-w-[180px]">Nama Lengkap *</th>
                      <th className="py-2.5 px-3 text-center w-28">Gender</th>
                      <th className="py-2.5 px-3 w-32">NISN</th>
                      <th className="py-2.5 px-3 w-32">NIS</th>
                      <th className="py-2.5 px-3">Alamat Rumah</th>
                      <th className="py-2.5 px-3 text-center w-16">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white text-xs text-gray-800">
                    {parsedStudents.map((siswa, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 transition-all">
                        <td className="py-2 px-3 text-center">
                          <input
                            type="number"
                            value={siswa.noAbsen}
                            disabled={autoSequenceAbsen}
                            onChange={(e) => handleUpdatePreviewRow(idx, { ...siswa, noAbsen: Number(e.target.value) })}
                            className="w-14 text-center py-1 border border-gray-200 rounded-md focus:outline-none focus:border-emerald-500 bg-white disabled:bg-gray-50 disabled:text-gray-400 font-bold"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={siswa.nama}
                            onChange={(e) => handleUpdatePreviewRow(idx, { ...siswa, nama: e.target.value })}
                            placeholder="Nama Siswa (Wajib)"
                            className={`w-full px-2.5 py-1 border rounded-md focus:outline-none focus:border-emerald-500 bg-white font-bold text-gray-900 ${
                              !siswa.nama.trim() ? "border-rose-300 bg-rose-50/30 focus:border-rose-500" : "border-gray-200"
                            }`}
                          />
                        </td>
                        <td className="py-2 px-3 text-center">
                          <select
                            value={siswa.gender}
                            onChange={(e) => handleUpdatePreviewRow(idx, { ...siswa, gender: e.target.value as 'L' | 'P' })}
                            className="w-full px-1.5 py-1 border border-gray-200 rounded-md focus:outline-none focus:border-emerald-500 bg-white"
                          >
                            <option value="L">Laki-laki (L)</option>
                            <option value="P">Perempuan (P)</option>
                          </select>
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={siswa.nisn}
                            onChange={(e) => handleUpdatePreviewRow(idx, { ...siswa, nisn: e.target.value })}
                            placeholder="NISN"
                            className="w-full px-2.5 py-1 border border-gray-200 rounded-md focus:outline-none focus:border-emerald-500 bg-white font-mono"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={siswa.nis}
                            onChange={(e) => handleUpdatePreviewRow(idx, { ...siswa, nis: e.target.value })}
                            placeholder="NIS"
                            className="w-full px-2.5 py-1 border border-gray-200 rounded-md focus:outline-none focus:border-emerald-500 bg-white font-mono"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={siswa.alamat}
                            onChange={(e) => handleUpdatePreviewRow(idx, { ...siswa, alamat: e.target.value })}
                            placeholder="Alamat Rumah"
                            className="w-full px-2.5 py-1 border border-gray-200 rounded-md focus:outline-none focus:border-emerald-500 bg-white"
                          />
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeletePreviewRow(idx)}
                            className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded-lg transition-all"
                            title="Hapus baris ini"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleAddPreviewRow}
                  className="px-3.5 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Baris Baru</span>
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setParsedStudents([]);
                      setImportError(null);
                    }}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Batal / Reset
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmImport}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-500/10 transition-all cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Konfirmasi Simpan & Impor ({parsedStudents.length} Siswa)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Cancel button if no preview is loaded */}
          {parsedStudents.length === 0 && (
            <div className="flex justify-end pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setShowImportForm(false);
                  setBulkText('');
                  setImportError(null);
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Tutup Panel Impor
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        {/* Search & Filter Controls */}
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider hidden md:inline">Kelas:</span>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="w-full sm:w-40 px-3 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
            >
              {classesList.map((c) => (
                <option key={c} value={c}>
                  {c === 'Semua' ? 'Semua Kelas' : c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          {filteredSiswa.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase tracking-wider border-b border-gray-100">
                  <th className="py-3 px-6 text-center w-20">Absen</th>
                  <th className="py-3 px-4">Nama Lengkap</th>
                  <th className="py-3 px-4 text-center w-24">Gender</th>
                  <th className="py-3 px-4 text-center w-36">NISN</th>
                  <th className="py-3 px-4 text-center w-32">NIS</th>
                  <th className="py-3 px-4">Alamat Rumah</th>
                  <th className="py-3 px-4 text-center w-28">Kelas</th>
                  {isAdmin && <th className="py-3 px-6 text-center w-24">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {filteredSiswa.map((siswa) => (
                  <tr key={siswa.id} className="hover:bg-gray-50/50 transition-all">
                    <td className="py-3.5 px-6 text-center font-bold text-gray-400">{siswa.noAbsen}</td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">{siswa.nama}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold rounded-md ${
                          siswa.gender === 'L'
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : 'bg-pink-50 text-pink-700 border border-pink-100'
                        }`}
                      >
                        {siswa.gender}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-xs text-gray-500">
                      {siswa.nisn || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-xs text-gray-500">
                      {siswa.nis || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-gray-500 truncate max-w-xs">{siswa.alamat || '-'}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-block px-2.5 py-0.5 bg-gray-100 text-gray-600 font-semibold text-xs rounded-full">
                        {siswa.kelas}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 px-6 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleEdit(siswa)}
                            className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded-lg transition-all"
                            title="Ubah data"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Hapus siswa ${siswa.nama}?`)) {
                                onDeleteSiswa(siswa.id);
                              }
                            }}
                            className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-all"
                            title="Hapus data"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center bg-white">
              <UserPlus className="w-12 h-12 text-gray-200 mb-2" />
              <p className="text-sm font-medium">Tidak ada data siswa ditemukan</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Konfirmasi Hapus Semua Siswa */}
      {showDeleteAllConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-gray-100 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-4 text-rose-600 bg-rose-50 p-4 rounded-2xl border border-rose-100">
              <div className="p-3 bg-rose-100 rounded-xl text-rose-700 shrink-0">
                <AlertCircle className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Peringatan Bahaya!
                </h3>
                <p className="text-xs text-rose-700 mt-1">
                  Tindakan ini tidak bisa dibatalkan secara otomatis.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-gray-800">
                Apakah Anda yakin ingin menghapus SEMUA siswa?
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Sebanyak <strong className="text-rose-600">{siswaList.length} siswa</strong> di kelas <strong className="text-gray-700">{kelasWali}</strong> akan dihapus secara permanen dari sistem beserta seluruh riwayat terkait.
              </p>
            </div>

            <div className="flex gap-3 justify-end pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowDeleteAllConfirm(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteAllSiswa();
                  setShowDeleteAllConfirm(false);
                }}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Ya, Hapus Semua Siswa</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
