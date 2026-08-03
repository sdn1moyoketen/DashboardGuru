import React, { useState } from 'react';
import { TabunganTransaksi, Siswa, AppSetting } from '../types';
import { 
  Users, 
  Coins, 
  ArrowUpRight, 
  ArrowDownLeft, 
  History, 
  BarChart3, 
  Search, 
  Plus, 
  Trash2, 
  FileSpreadsheet, 
  Calendar, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle,
  Printer,
  ChevronRight,
  Info,
  Edit
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface TabunganSiswaViewProps {
  siswaList: Siswa[];
  tabunganList: TabunganTransaksi[];
  onSaveTransaksi: (transaksi: TabunganTransaksi) => void;
  onDeleteTransaksi: (id: string) => void;
  kelasWali: string;
  setting: AppSetting;
}

export default function TabunganSiswaView({
  siswaList,
  tabunganList = [],
  onSaveTransaksi,
  onDeleteTransaksi,
  kelasWali,
  setting
}: TabunganSiswaViewProps) {
  const [subTab, setSubTab] = useState<'siswa' | 'setoran' | 'penarikan' | 'riwayat' | 'laporan'>('siswa');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSiswaId, setSelectedSiswaId] = useState<string>('');
  const [showDetailSiswaId, setShowDetailSiswaId] = useState<string | null>(null);

  // Form states
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [siswaIdForm, setSiswaIdForm] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [keterangan, setKeterangan] = useState('');
  
  // Status message states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Editing states
  const [editingTransaksi, setEditingTransaksi] = useState<TabunganTransaksi | null>(null);
  const [editTanggal, setEditTanggal] = useState('');
  const [editSiswaId, setEditSiswaId] = useState('');
  const [editJenis, setEditJenis] = useState<'Setoran' | 'Penarikan'>('Setoran');
  const [editJumlah, setEditJumlah] = useState('');
  const [editKeterangan, setEditKeterangan] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const NOMINAL_REKOMENDASI = [2000, 5000, 10000, 20000, 50000, 100000];

  const handleStartEdit = (tx: TabunganTransaksi) => {
    setEditingTransaksi(tx);
    setEditTanggal(tx.tanggal);
    setEditSiswaId(tx.siswaId);
    setEditJenis(tx.jenis);
    setEditJumlah(new Intl.NumberFormat('id-ID').format(tx.jumlah));
    setEditKeterangan(tx.keterangan || '');
    setEditError(null);
  };

  const handleSaveEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTransaksi) return;

    setEditError(null);

    const parsedJumlah = parseInt(editJumlah.replace(/[^0-9]/g, ''));
    if (!editSiswaId) {
      setEditError('Silakan pilih siswa terlebih dahulu.');
      return;
    }
    if (!parsedJumlah || parsedJumlah <= 0) {
      setEditError('Jumlah transaksi harus lebih dari Rp 0.');
      return;
    }

    // Balance check:
    // Compute student's total stats EXCLUDING the transaction we are editing
    const studentTxExcludingCurrent = tabunganList.filter(
      (t) => t.siswaId === editSiswaId && t.id !== editingTransaksi.id
    );
    const totalSetoran = studentTxExcludingCurrent
      .filter((t) => t.jenis === 'Setoran')
      .reduce((sum, t) => sum + t.jumlah, 0);
    const totalPenarikan = studentTxExcludingCurrent
      .filter((t) => t.jenis === 'Penarikan')
      .reduce((sum, t) => sum + t.jumlah, 0);
    const otherSaldo = totalSetoran - totalPenarikan;

    if (editJenis === 'Penarikan' && parsedJumlah > otherSaldo) {
      setEditError(`Saldo tidak mencukupi. Saldo maksimal siswa adalah ${formatRupiah(otherSaldo)}.`);
      return;
    }

    const updatedTx: TabunganTransaksi = {
      ...editingTransaksi,
      tanggal: editTanggal,
      siswaId: editSiswaId,
      jenis: editJenis,
      jumlah: parsedJumlah,
      keterangan: editKeterangan.trim() || undefined,
    };

    onSaveTransaksi(updatedTx);
    setEditingTransaksi(null);
    setSuccess('Berhasil memperbarui transaksi tabungan.');
    setTimeout(() => setSuccess(null), 3000);
  };

  // Helper: Filter students by current wali class
  const classSiswa = siswaList.filter((s) => s.kelas === kelasWali).sort((a, b) => a.noAbsen - b.noAbsen);
  
  // Helper: Filter transactions for students in this class
  const classSiswaIds = new Set(classSiswa.map(s => s.id));
  const classTransactions = tabunganList
    .filter(t => classSiswaIds.has(t.siswaId))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.createdAt.localeCompare(a.createdAt));

  // Helper: Calculate balance for a specific student
  const getSiswaBalanceStats = (siswaId: string) => {
    const studentTx = tabunganList.filter((t) => t.siswaId === siswaId);
    const totalSetoran = studentTx
      .filter((t) => t.jenis === 'Setoran')
      .reduce((sum, t) => sum + t.jumlah, 0);
    const totalPenarikan = studentTx
      .filter((t) => t.jenis === 'Penarikan')
      .reduce((sum, t) => sum + t.jumlah, 0);
    const saldo = totalSetoran - totalPenarikan;
    return { totalSetoran, totalPenarikan, saldo, txCount: studentTx.length };
  };

  // Helper: Format to Indonesian Rupiah currency
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Quick Action triggers
  const triggerQuickTransaction = (type: 'setoran' | 'penarikan', studentId: string) => {
    setSiswaIdForm(studentId);
    setJumlah('');
    setKeterangan('');
    setError(null);
    setSuccess(null);
    setTanggal(new Date().toISOString().split('T')[0]);
    setSubTab(type);
  };

  // Form submission handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsedJumlah = parseInt(jumlah.replace(/[^0-9]/g, ''));
    if (!siswaIdForm) {
      setError('Silakan pilih siswa terlebih dahulu.');
      return;
    }
    if (!parsedJumlah || parsedJumlah <= 0) {
      setError('Jumlah transaksi harus lebih dari Rp 0.');
      return;
    }

    const { saldo } = getSiswaBalanceStats(siswaIdForm);
    const isPenarikan = subTab === 'penarikan';

    if (isPenarikan && parsedJumlah > saldo) {
      setError(`Saldo tidak mencukupi. Saldo maksimal siswa adalah ${formatRupiah(saldo)}.`);
      return;
    }

    const newTx: TabunganTransaksi = {
      id: `tx_${Date.now()}`,
      tanggal,
      siswaId: siswaIdForm,
      kelas: kelasWali,
      jenis: isPenarikan ? 'Penarikan' : 'Setoran',
      jumlah: parsedJumlah,
      keterangan: keterangan.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    onSaveTransaksi(newTx);
    
    // Reset form states
    const targetStudent = classSiswa.find(s => s.id === siswaIdForm);
    setSuccess(`Berhasil menyimpan transaksi ${isPenarikan ? 'Penarikan' : 'Setoran'} sebesar ${formatRupiah(parsedJumlah)} untuk ${targetStudent?.nama}.`);
    setJumlah('');
    setKeterangan('');
    
    // Automatically transition to history after 2 seconds
    setTimeout(() => {
      setSuccess(null);
      setSubTab('riwayat');
    }, 2000);
  };

  // Export transaction list to Excel spreadsheet
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const wsData: any[][] = [
      [`LAPORAN TABUNGAN SISWA - KELAS ${kelasWali.toUpperCase()}`],
      [`Tahun Pelajaran: ${setting.tahunPelajaran || '2026/2027'}`],
      [`Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID')}`],
      [], // Empty row
      ['No', 'Tanggal', 'No Absen', 'Nama Siswa', 'Jenis Transaksi', 'Jumlah (Rp)', 'Keterangan']
    ];

    classTransactions.forEach((t, idx) => {
      const student = classSiswa.find(s => s.id === t.siswaId);
      wsData.push([
        idx + 1,
        t.tanggal,
        student?.noAbsen || '-',
        student?.nama || 'Siswa Terhapus',
        t.jenis,
        t.jumlah,
        t.keterangan || '-'
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Riwayat Transaksi');

    // Add individual student balance sheet
    const summaryData: any[][] = [
      [`REKAP SALDO TABUNGAN SISWA - KELAS ${kelasWali.toUpperCase()}`],
      [],
      ['No', 'No Absen', 'Nama Siswa', 'Total Setoran (Rp)', 'Total Penarikan (Rp)', 'Saldo Tabungan (Rp)']
    ];

    classSiswa.forEach((s, idx) => {
      const stats = getSiswaBalanceStats(s.id);
      summaryData.push([
        idx + 1,
        s.noAbsen,
        s.nama,
        stats.totalSetoran,
        stats.totalPenarikan,
        stats.saldo
      ]);
    });

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan Saldo');

    XLSX.writeFile(wb, `Laporan_Tabungan_Siswa_${kelasWali.replace(/\s+/g, '_')}.xlsx`);
  };

  // Print individual student report card
  const handlePrintStudentCard = (siswaId: string) => {
    const student = classSiswa.find(s => s.id === siswaId);
    if (!student) return;

    const studentTx = classTransactions.filter(t => t.siswaId === siswaId);
    const { totalSetoran, totalPenarikan, saldo } = getSiswaBalanceStats(siswaId);

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const txRowsHtml = studentTx.map((t, idx) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 8px; text-align: center;">${idx + 1}</td>
        <td style="padding: 8px;">${t.tanggal}</td>
        <td style="padding: 8px; color: ${t.jenis === 'Setoran' ? '#10b981' : '#f43f5e'}; font-weight: bold;">${t.jenis}</td>
        <td style="padding: 8px; text-align: right; font-family: monospace;">${formatRupiah(t.jumlah)}</td>
        <td style="padding: 8px;">${t.keterangan || '-'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Buku Tabungan - ${student.nama}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #cbd5e1; padding-bottom: 15px; }
            .title { font-size: 20px; font-weight: bold; text-transform: uppercase; margin: 0; }
            .subtitle { font-size: 14px; color: #64748b; margin-top: 5px; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 30px; background: #f8fafc; padding: 15px; border-radius: 8px; }
            .meta-item { font-size: 13px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
            th { background-color: #f1f5f9; padding: 10px; font-weight: bold; border-bottom: 2px solid #cbd5e1; text-align: left; }
            .summary-box { display: flex; justify-content: flex-end; gap: 30px; margin-top: 30px; background: #f0fdf4; padding: 15px; border-radius: 8px; border: 1px solid #bbf7d0; }
            .summary-item { text-align: right; }
            .summary-label { font-size: 11px; color: #166534; text-transform: uppercase; font-weight: bold; }
            .summary-val { font-size: 16px; font-weight: bold; font-family: monospace; color: #14532d; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">BUKU TABUNGAN SISWA</h1>
            <p class="subtitle">SD NEGERI 1 MOYOKETEN &bull; TAHUN AJARAN 2026/2027</p>
          </div>
          <div class="meta-grid">
            <div class="meta-item">
              <strong>Nama Murid:</strong> ${student.nama}<br>
              <strong>No. Absen:</strong> ${student.noAbsen}<br>
              <strong>Kelas:</strong> ${kelasWali}
            </div>
            <div class="meta-item" style="text-align: right;">
              <strong>NISN/NIS:</strong> ${student.nisn} / ${student.nis}<br>
              <strong>Tanggal Cetak:</strong> ${new Date().toLocaleDateString('id-ID')}
            </div>
          </div>
          <h3>RIWAYAT TRANSAKSI TABUNGAN</h3>
          <table>
            <thead>
              <tr>
                <th style="text-align: center; width: 40px;">No</th>
                <th>Tanggal</th>
                <th>Jenis</th>
                <th style="text-align: right; width: 150px;">Jumlah</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              ${txRowsHtml || '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #94a3b8;">Belum ada riwayat transaksi.</td></tr>'}
            </tbody>
          </table>
          <div class="summary-box">
            <div class="summary-item">
              <span class="summary-label">Total Setoran</span>
              <div class="summary-val" style="color: #047857;">${formatRupiah(totalSetoran)}</div>
            </div>
            <div class="summary-item">
              <span class="summary-label">Total Penarikan</span>
              <div class="summary-val" style="color: #b91c1c;">${formatRupiah(totalPenarikan)}</div>
            </div>
            <div class="summary-item">
              <span class="summary-label">Saldo Saat Ini</span>
              <div class="summary-val" style="font-size: 18px; color: #15803d; border-left: 2px solid #bbf7d0; padding-left: 20px;">${formatRupiah(saldo)}</div>
            </div>
          </div>
          <div style="margin-top: 50px; display: flex; justify-content: space-between; font-size: 12px; padding: 0 40px;">
            <div style="text-align: center; width: 200px;">
              Orang Tua/Wali Murid<br><br><br><br>
              ( _______________________ )
            </div>
            <div style="text-align: center; width: 200px;">
              ${setting.tempatTtd || 'Tulungagung'}, ${new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}<br>
              Wali Kelas ${kelasWali}<br><br><br><br>
              <strong>${setting.namaGuru || '-'}</strong><br>
              NIP. ${setting.nipGuru || '-'}
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Dynamic values for Report Panel
  const totalSavingsClass = classTransactions.reduce((acc, t) => {
    return acc + (t.jenis === 'Setoran' ? t.jumlah : -t.jumlah);
  }, 0);

  const totalDepositsClass = classTransactions
    .filter(t => t.jenis === 'Setoran')
    .reduce((acc, t) => acc + t.jumlah, 0);

  const totalWithdrawalsClass = classTransactions
    .filter(t => t.jenis === 'Penarikan')
    .reduce((acc, t) => acc + t.jumlah, 0);

  const activeSaversCount = classSiswa.filter(s => getSiswaBalanceStats(s.id).saldo > 0).length;

  // Top savers sorting
  const topSavers = [...classSiswa]
    .map(s => ({
      ...s,
      stats: getSiswaBalanceStats(s.id)
    }))
    .filter(item => item.stats.saldo > 0)
    .sort((a, b) => b.stats.saldo - a.stats.saldo)
    .slice(0, 5);

  return (
    <div className="space-y-6" id="tabungan-view-root">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Tabungan Siswa</h2>
          <p className="text-xs text-gray-500 mt-1">
            Kelola tabungan murid kelas {kelasWali}, catat setoran &amp; penarikan harian dengan tertib.
          </p>
        </div>

        {/* Global Export Button */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
            title="Ekspor seluruh rekap saldo & transaksi ke Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Ekspor Tabungan (.XLSX)</span>
          </button>
        </div>
      </div>

      {/* Internal Tab Menu */}
      <div className="flex border-b border-gray-250 gap-1.5 overflow-x-auto scrollbar-none print:hidden bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
        {[
          { id: 'siswa', label: 'Data Siswa', icon: Users, color: 'text-blue-600 bg-blue-50' },
          { id: 'setoran', label: 'Setoran', icon: Coins, color: 'text-emerald-600 bg-emerald-50' },
          { id: 'penarikan', label: 'Penarikan', icon: ArrowDownLeft, color: 'text-rose-600 bg-rose-50' },
          { id: 'riwayat', label: 'Riwayat Transaksi', icon: History, color: 'text-amber-600 bg-amber-50' },
          { id: 'laporan', label: 'Laporan', icon: BarChart3, color: 'text-indigo-600 bg-indigo-50' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setSubTab(tab.id as any);
                setError(null);
                setSuccess(null);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ERROR & SUCCESS BANNER */}
      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span className="font-semibold">{error}</span>
        </div>
      )}
      {success && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs rounded-xl flex items-center gap-2.5">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500" />
          <span className="font-semibold">{success}</span>
        </div>
      )}

      {/* --- MENU 1: DATA SISWA --- */}
      {subTab === 'siswa' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama siswa atau nomor absen..."
                className="w-full pl-9 pr-4 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/60 border-b border-gray-100 text-gray-600 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4 text-center w-12">No</th>
                    <th className="py-3 px-4">Nama Siswa</th>
                    <th className="py-3 px-4 text-right">Total Setoran</th>
                    <th className="py-3 px-4 text-right">Total Penarikan</th>
                    <th className="py-3 px-4 text-right">Saldo Saat Ini</th>
                    <th className="py-3 px-4 text-center w-60">Kelola Dana</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {classSiswa
                    .filter(s => s.nama.toLowerCase().includes(searchTerm.toLowerCase()) || s.noAbsen.toString() === searchTerm)
                    .map((siswa, idx) => {
                      const { totalSetoran, totalPenarikan, saldo } = getSiswaBalanceStats(siswa.id);
                      return (
                        <tr key={siswa.id} className="hover:bg-slate-50/40 group transition-colors">
                          <td className="py-3 px-4 text-center font-bold text-gray-400">{siswa.noAbsen}</td>
                          <td className="py-3 px-4 font-bold text-gray-900">
                            <div>{siswa.nama}</div>
                            <div className="text-[10px] text-gray-400 font-normal">NISN: {siswa.nisn || '-'}</div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-emerald-600 font-semibold">
                            {totalSetoran > 0 ? formatRupiah(totalSetoran) : '-'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-rose-500 font-semibold">
                            {totalPenarikan > 0 ? formatRupiah(totalPenarikan) : '-'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className={`font-mono font-bold px-2 py-1 rounded-lg text-xs ${
                              saldo > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-50 text-gray-400'
                            }`}>
                              {formatRupiah(saldo)}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => triggerQuickTransaction('setoran', siswa.id)}
                                className="px-2.5 py-1 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all cursor-pointer"
                              >
                                Setor
                              </button>
                              <button
                                onClick={() => triggerQuickTransaction('penarikan', siswa.id)}
                                className="px-2.5 py-1 text-[10px] font-bold text-white bg-rose-500 hover:bg-rose-600 rounded-lg shadow-sm transition-all cursor-pointer"
                                disabled={saldo <= 0}
                                style={{ opacity: saldo <= 0 ? 0.4 : 1, cursor: saldo <= 0 ? 'not-allowed' : 'pointer' }}
                              >
                                Tarik
                              </button>
                              <button
                                onClick={() => setShowDetailSiswaId(siswa.id)}
                                className="px-2.5 py-1 text-[10px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all cursor-pointer"
                              >
                                Detail
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- STUDENT DETAIL POPUP/DRAWER --- */}
      {showDetailSiswaId && (
        (() => {
          const student = classSiswa.find(s => s.id === showDetailSiswaId);
          const studentTx = classTransactions.filter(t => t.siswaId === showDetailSiswaId);
          const { totalSetoran, totalPenarikan, saldo } = getSiswaBalanceStats(showDetailSiswaId);
          if (!student) return null;

          return (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
                {/* Modal Header */}
                <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base leading-tight">{student.nama}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">No Absen {student.noAbsen} &bull; NISN {student.nisn || '-'}</p>
                  </div>
                  <button 
                    onClick={() => setShowDetailSiswaId(null)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg transition-all text-slate-300 hover:text-white font-bold"
                  >
                    Tutup
                  </button>
                </div>

                {/* Balance Cards in Modal */}
                <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 border-b border-gray-100 text-center">
                  <div className="bg-white p-2.5 rounded-xl border border-gray-100">
                    <span className="text-[9px] uppercase font-bold text-gray-400">Total Setoran</span>
                    <p className="text-xs font-mono font-bold text-emerald-600 mt-0.5">{formatRupiah(totalSetoran)}</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-gray-100">
                    <span className="text-[9px] uppercase font-bold text-gray-400">Total Penarikan</span>
                    <p className="text-xs font-mono font-bold text-rose-500 mt-0.5">{formatRupiah(totalPenarikan)}</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-gray-100">
                    <span className="text-[9px] uppercase font-bold text-gray-400">Saldo Akhir</span>
                    <p className="text-xs font-mono font-black text-slate-900 mt-0.5">{formatRupiah(saldo)}</p>
                  </div>
                </div>

                {/* Modal Table Content */}
                <div className="p-4 flex-1 overflow-y-auto space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Histori Tabungan</h4>
                    <button
                      onClick={() => handlePrintStudentCard(student.id)}
                      className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-[10px] font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Cetak Buku
                    </button>
                  </div>

                  {studentTx.length > 0 ? (
                    <div className="border border-gray-100 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 text-gray-500 font-bold text-[10px] uppercase">
                          <tr>
                            <th className="p-2.5">Tanggal</th>
                            <th className="p-2.5">Jenis</th>
                            <th className="p-2.5 text-right">Jumlah</th>
                            <th className="p-2.5">Keterangan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 font-medium">
                          {studentTx.map((tx) => (
                            <tr key={tx.id} className="hover:bg-slate-50/30">
                              <td className="p-2.5 text-gray-600 font-mono">{tx.tanggal}</td>
                              <td className="p-2.5">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                  tx.jenis === 'Setoran' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {tx.jenis}
                                </span>
                              </td>
                              <td className="p-2.5 text-right font-mono font-bold">
                                {formatRupiah(tx.jumlah)}
                              </td>
                              <td className="p-2.5 text-gray-500 max-w-[150px] truncate" title={tx.keterangan}>
                                {tx.keterangan || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-center py-8 text-xs text-gray-400 font-medium">Belum ada riwayat transaksi tabungan untuk siswa ini.</p>
                  )}
                </div>
              </div>
            </div>
          );
        })()
      )}

      {/* --- MENU 2 & 3: SETORAN & PENARIKAN TRANSACTION FORM --- */}
      {(subTab === 'setoran' || subTab === 'penarikan') && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
              {subTab === 'setoran' ? (
                <>
                  <Coins className="w-5 h-5 text-emerald-600" />
                  <span>Input Setoran Tabungan Siswa</span>
                </>
              ) : (
                <>
                  <ArrowDownLeft className="w-5 h-5 text-rose-600" />
                  <span>Input Penarikan Tabungan Siswa</span>
                </>
              )}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Tanggal</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      required
                      value={tanggal}
                      onChange={(e) => setTanggal(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Siswa</label>
                  <select
                    required
                    value={siswaIdForm}
                    onChange={(e) => {
                      setSiswaIdForm(e.target.value);
                      setError(null);
                    }}
                    className="w-full px-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white font-semibold"
                  >
                    <option value="">-- Pilih Siswa --</option>
                    {classSiswa.map((s) => {
                      const { saldo } = getSiswaBalanceStats(s.id);
                      return (
                        <option key={s.id} value={s.id}>
                          {s.noAbsen}. {s.nama} ({subTab === 'penarikan' ? `Saldo: ${formatRupiah(saldo)}` : `Saldo: ${formatRupiah(saldo)}`})
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Jumlah (Rp)</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 10.000"
                    value={jumlah}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, '');
                      if (val) {
                        setJumlah(new Intl.NumberFormat('id-ID').format(parseInt(val)));
                      } else {
                        setJumlah('');
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 font-semibold bg-white font-mono"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {NOMINAL_REKOMENDASI.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setJumlah(new Intl.NumberFormat('id-ID').format(num))}
                        className="px-2 py-1 text-[10px] font-bold rounded-lg border border-gray-200 bg-gray-50 hover:bg-slate-100 hover:border-gray-300 text-gray-700 transition-all cursor-pointer"
                      >
                        {new Intl.NumberFormat('id-ID').format(num)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Keterangan / Berita Acara</label>
                  <input
                    type="text"
                    placeholder="Opsional, misal: Tabungan wajib pekan 2"
                    value={keterangan}
                    onChange={(e) => setKeterangan(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSiswaIdForm('');
                    setJumlah('');
                    setKeterangan('');
                    setError(null);
                    setSubTab('siswa');
                  }}
                  className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer ${
                    subTab === 'setoran'
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/10'
                      : 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/10'
                  }`}
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>

          {/* Quick Stats sidebar for transactions */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col justify-between shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4">
              <Coins className="w-48 h-48" />
            </div>
            
            <div className="space-y-4 z-10">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-emerald-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Penting Diketahui</span>
              </div>
              
              <h4 className="text-xs font-bold uppercase text-slate-200">Aturan Tabungan Wali</h4>
              <ul className="text-[11px] text-slate-300 space-y-2 list-disc pl-4">
                <li>Setoran akan meningkatkan saldo tabungan murid secara langsung.</li>
                <li>Penarikan memerlukan dana saldo yang mencukupi dari tabungan siswa yang bersangkutan.</li>
                <li>Rata-rata siswa disarankan menabung Rp 5.000 - Rp 20.000 sekali transaksi.</li>
                <li>Gunakan kolom keterangan untuk memudahkan pelacakan kas bulanan.</li>
              </ul>
            </div>

            {siswaIdForm && (
              <div className="mt-6 pt-6 border-t border-slate-800 space-y-2 z-10 bg-slate-950/30 p-3 rounded-xl">
                <span className="text-[9px] uppercase font-bold text-slate-400">Profil Dana Siswa Terpilih</span>
                {(() => {
                  const s = classSiswa.find(item => item.id === siswaIdForm);
                  const { saldo, totalSetoran, totalPenarikan } = getSiswaBalanceStats(siswaIdForm);
                  return (
                    <div className="text-xs space-y-1">
                      <div className="font-bold text-white">{s?.nama}</div>
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Total Setoran:</span>
                        <span className="font-mono text-emerald-400">{formatRupiah(totalSetoran)}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Total Penarikan:</span>
                        <span className="font-mono text-rose-400">{formatRupiah(totalPenarikan)}</span>
                      </div>
                      <div className="flex justify-between text-[11px] font-bold text-white border-t border-slate-800 pt-1.5 mt-1.5">
                        <span>Sisa Saldo:</span>
                        <span className="font-mono text-emerald-400">{formatRupiah(saldo)}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- MENU 4: RIWAYAT TRANSAKSI --- */}
      {subTab === 'riwayat' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari transaksi berdasarkan nama siswa..."
                className="w-full pl-9 pr-4 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {classTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/60 border-b border-gray-100 text-gray-600 text-[10px] uppercase font-bold tracking-wider">
                      <th className="py-3 px-4 text-center w-12">No</th>
                      <th className="py-3 px-4">Tanggal</th>
                      <th className="py-3 px-4">Nama Siswa</th>
                      <th className="py-3 px-4 text-center">Jenis</th>
                      <th className="py-3 px-4 text-right">Jumlah (Rp)</th>
                      <th className="py-3 px-4">Keterangan</th>
                      <th className="py-3 px-4 text-center w-24">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {classTransactions
                      .filter(t => {
                        const student = classSiswa.find(s => s.id === t.siswaId);
                        if (!student) return false;
                        return student.nama.toLowerCase().includes(searchTerm.toLowerCase());
                      })
                      .map((tx, idx) => {
                        const student = classSiswa.find(s => s.id === tx.siswaId);
                        return (
                          <tr key={tx.id} className="hover:bg-slate-50/40 transition-colors">
                            <td className="py-3 px-4 text-center font-bold text-gray-400">{idx + 1}</td>
                            <td className="py-3 px-4 font-mono text-gray-500">{tx.tanggal}</td>
                            <td className="py-3 px-4 font-bold text-gray-900">{student?.nama || 'Siswa Terhapus'}</td>
                            <td className="py-3 px-4 text-center">
                              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                                tx.jenis === 'Setoran'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                  : 'bg-rose-50 text-rose-700 border border-rose-100'
                              }`}>
                                {tx.jenis}
                              </span>
                            </td>
                            <td className={`py-3 px-4 text-right font-mono font-bold ${
                              tx.jenis === 'Setoran' ? 'text-emerald-600' : 'text-rose-500'
                            }`}>
                              {tx.jenis === 'Setoran' ? '+' : '-'}{formatRupiah(tx.jumlah)}
                            </td>
                            <td className="py-3 px-4 text-gray-500 max-w-[180px] truncate" title={tx.keterangan}>
                              {tx.keterangan || <span className="text-gray-300 italic">Tanpa catatan</span>}
                            </td>
                            <td className="py-2.5 px-4 text-center flex items-center justify-center gap-1">
                              <button
                                onClick={() => handleStartEdit(tx)}
                                className="p-1.5 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-all cursor-pointer inline-flex items-center"
                                title="Edit Transaksi"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Hapus transaksi ini?\nTindakan ini akan mempengaruhi total saldo tabungan siswa.`)) {
                                    onDeleteTransaksi(tx.id);
                                  }
                                }}
                                className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-all cursor-pointer inline-flex items-center"
                                title="Hapus Transaksi"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-16 text-gray-400 flex flex-col items-center justify-center">
                <Coins className="w-12 h-12 text-gray-250 mb-3" />
                <p className="text-sm font-bold">Belum ada riwayat transaksi tabungan</p>
                <p className="text-xs text-gray-400 mt-1">Silakan lakukan setoran dana tabungan perdana pada murid.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- MENU 5: LAPORAN & STATS --- */}
      {subTab === 'laporan' && (
        <div className="space-y-6">
          
          {/* KPI Dashboard Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Kas Tabungan</span>
                <p className="text-base font-black text-slate-900 font-mono">{formatRupiah(totalSavingsClass)}</p>
              </div>
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <Coins className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Setoran</span>
                <p className="text-base font-black text-emerald-600 font-mono">{formatRupiah(totalDepositsClass)}</p>
              </div>
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <ArrowUpRight className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Penarikan</span>
                <p className="text-base font-black text-rose-500 font-mono">{formatRupiah(totalWithdrawalsClass)}</p>
              </div>
              <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600">
                <ArrowDownLeft className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Siswa Aktif Menabung</span>
                <p className="text-base font-black text-slate-900">{activeSaversCount} <span className="text-xs text-gray-400 font-normal">Siswa</span></p>
              </div>
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
                <Users className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Savers Bar-chart */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>Top 5 Saldo Terbanyak</span>
                </h4>
              </div>

              {topSavers.length > 0 ? (
                <div className="space-y-3.5 pt-2">
                  {topSavers.map((item, idx) => {
                    const maxSaldo = topSavers[0]?.stats.saldo || 1;
                    const percent = Math.min(100, Math.round((item.stats.saldo / maxSaldo) * 100));
                    return (
                      <div key={item.id} className="space-y-1 text-xs">
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="font-bold text-gray-800">
                            {idx + 1}. {item.nama}
                          </span>
                          <span className="font-mono font-semibold text-slate-900">
                            {formatRupiah(item.stats.saldo)}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center py-10 text-xs text-gray-400">Belum ada data tabungan bernilai positif.</p>
              )}
            </div>

            {/* Custom SVG / Pure CSS Visualizer Chart of transactions */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <span>Proporsi Kas Tabungan Kelas</span>
              </h4>

              {totalSavingsClass > 0 ? (
                <div className="flex flex-col items-center justify-center py-4 space-y-5">
                  <div className="relative w-32 h-32">
                    {/* Visual circular/semi donut representing the ratio */}
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-gray-100"
                        strokeWidth="3"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      {(() => {
                        const ratio = totalWithdrawalsClass > 0 ? (totalWithdrawalsClass / totalDepositsClass) * 100 : 0;
                        const strokeDash = `${Math.min(100, Math.round(100 - ratio))} ${Math.round(ratio)}`;
                        return (
                          <path
                            className="text-emerald-500"
                            strokeWidth="3.5"
                            strokeDasharray={strokeDash}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        );
                      })()}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] text-gray-400 font-bold uppercase">Sisa Dana</span>
                      <span className="text-xs font-black text-slate-800">
                        {Math.round((totalSavingsClass / (totalDepositsClass || 1)) * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-center gap-4 text-[10px] uppercase font-bold text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block" />
                      <span>Sisa Kas ({formatRupiah(totalSavingsClass)})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-gray-200 rounded-full inline-block" />
                      <span>Ditarik ({formatRupiah(totalWithdrawalsClass)})</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 text-xs text-gray-400">
                  Belum ada proporsi kas tabungan karena kas bernilai Rp 0.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT TRANSACTION MODAL --- */}
      {editingTransaksi && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base leading-tight">Edit Transaksi Tabungan</h3>
                <p className="text-xs text-slate-400 mt-0.5">Ubah rincian transaksi tabungan siswa</p>
              </div>
              <button 
                onClick={() => setEditingTransaksi(null)}
                className="p-1.5 hover:bg-slate-800 rounded-lg transition-all text-slate-300 hover:text-white font-bold"
              >
                Tutup
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveEditSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {editError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2.5 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}

              {/* Student Select */}
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Siswa</label>
                <select
                  required
                  value={editSiswaId}
                  onChange={(e) => {
                    setEditSiswaId(e.target.value);
                    setEditError(null);
                  }}
                  className="w-full px-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white font-semibold"
                >
                  <option value="">-- Pilih Siswa --</option>
                  {classSiswa.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.noAbsen}. {s.nama}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Tanggal</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      required
                      value={editTanggal}
                      onChange={(e) => setEditTanggal(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Jenis Transaksi</label>
                  <select
                    value={editJenis}
                    onChange={(e) => setEditJenis(e.target.value as 'Setoran' | 'Penarikan')}
                    className="w-full px-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white font-semibold"
                  >
                    <option value="Setoran">Setoran</option>
                    <option value="Penarikan">Penarikan</option>
                  </select>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Jumlah (Rp)</label>
                <input
                  type="text"
                  required
                  value={editJumlah}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    if (val) {
                      setEditJumlah(new Intl.NumberFormat('id-ID').format(parseInt(val)));
                    } else {
                      setEditJumlah('');
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 font-semibold bg-white font-mono"
                />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {NOMINAL_REKOMENDASI.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setEditJumlah(new Intl.NumberFormat('id-ID').format(num))}
                      className="px-2 py-1 text-[10px] font-bold rounded-lg border border-gray-200 bg-gray-50 hover:bg-slate-100 hover:border-gray-300 text-gray-700 transition-all cursor-pointer"
                    >
                      {new Intl.NumberFormat('id-ID').format(num)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Keterangan / Catatan</label>
                <input
                  type="text"
                  value={editKeterangan}
                  onChange={(e) => setEditKeterangan(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 text-xs text-gray-800 bg-white"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingTransaksi(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 text-xs font-bold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
