import React, { useState, useEffect } from 'react';
import {
  Users,
  BookOpen,
  Calendar,
  CheckCircle2,
  Trash2,
  Package,
  ArrowRight,
  TrendingUp,
  Clock,
  CalendarCheck,
  Wallet
} from 'lucide-react';
import { AppData } from '../types';

interface DashboardViewProps {
  data: AppData;
  setActiveTab: (tab: string) => void;
}

export default function DashboardView({ data, setActiveTab }: DashboardViewProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getHariSore = () => {
    const hours = currentTime.getHours();
    if (hours < 11) return 'Pagi';
    if (hours < 15) return 'Siang';
    if (hours < 18) return 'Sore';
    return 'Malam';
  };

  const getHariNamaIndo = (date: Date) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return days[date.getDay()];
  };

  const getTanggalNamaIndo = (date: Date) => {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const hariIni = getHariNamaIndo(currentTime);
  const tanggalHariIniStr = currentTime.toISOString().split('T')[0];

  // Stats calculation
  const totalSiswa = data.siswa.length;
  const totalMapel = data.mapel.length;
  
  // Todays attendance percentage
  const todaysAbsensi = data.absensi.find(a => a.tanggal === tanggalHariIniStr);
  const totalAbsenToday = todaysAbsensi ? todaysAbsensi.records.length : 0;
  const hadirToday = todaysAbsensi ? todaysAbsensi.records.filter(r => r.status === 'H').length : 0;
  const absensiPersen = totalAbsenToday > 0 ? Math.round((hadirToday / totalAbsenToday) * 100) : 100;

  // Jurnal counts
  const totalJurnal = data.jurnal.length;
  const totalTugas = data.tugas.length;

  // Tabungan calculation
  const totalTabungan = (data.tabungan || []).reduce((acc, t) => {
    return acc + (t.jenis === 'Setoran' ? t.jumlah : -t.jumlah);
  }, 0);

  // Today's schedule
  const jadwalHariIni = data.jadwal.filter(
    j => j.hari.toLowerCase() === hariIni.toLowerCase() && j.kelas === data.setting.kelasWali
  );

  // Today's active tasks (due today or in the future)
  const tugasAktif = data.tugas.filter(
    t => t.kelas === data.setting.kelasWali && t.batasKumpul >= tanggalHariIniStr
  );

  // Today's duty roster (piket)
  const piketHariIni = data.piket.find(
    p => p.hari.toLowerCase() === hariIni.toLowerCase() && p.kelas === data.setting.kelasWali
  );

  const siswaPiket = piketHariIni
    ? data.siswa.filter(s => piketHariIni.siswaIds.includes(s.id))
    : [];

  // Damaged inventory
  const inventarisRusak = data.inventaris.filter(
    i => i.kelas === data.setting.kelasWali && (i.kondisi === 'Rusak Ringan' || i.kondisi === 'Rusak Berat')
  );

  return (
    <div className="space-y-6">
      {/* Dynamic Welcome Greeting Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-3xl p-6 lg:p-8 shadow-xl shadow-blue-500/10">
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-52 h-52 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-52 h-52 bg-blue-400/20 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/15 text-white/90 text-xs font-semibold rounded-full backdrop-blur-md">
              <CalendarCheck className="w-3.5 h-3.5" />
              Tahun Pelajaran {data.setting.tahunPelajaran || '2026/2027'}
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold mt-3 tracking-tight">
              Selamat {getHariSore()}, {data.setting.namaGuru || 'Guru Hebat'}!
            </h2>
            <p className="text-white/80 text-sm md:text-base mt-2 max-w-xl font-medium leading-relaxed">
              Selamat beraktivitas di {data.setting.namaSekolah || 'SD NEGERI 1 MOYOKETEN'}. Dashboard ini siap membantumu mengelola semua administrasi kelasmu dengan mudah.
            </p>
          </div>
          
          {/* Live Date-Time Card */}
          <div className="flex flex-col items-start md:items-end bg-black/15 border border-white/10 p-4 rounded-2xl backdrop-blur-md min-w-[200px]">
            <div className="flex items-center gap-2 text-white/90 text-sm font-semibold mb-1">
              <Clock className="w-4 h-4 text-blue-300" />
              <span>WIB (Waktu Indonesia Barat)</span>
            </div>
            <div className="text-2xl md:text-3xl font-black text-white tracking-wider leading-none">
              {formatTime(currentTime)}
            </div>
            <div className="text-xs text-white/80 font-medium mt-1">
              {hariIni}, {getTanggalNamaIndo(currentTime)}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards Row (Bento Style) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Siswa Card */}
        <div
          onClick={() => setActiveTab('siswa')}
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-blue-500/30 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Siswa</span>
            <div className="p-2.5 bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white rounded-xl transition-all">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl lg:text-3xl font-black text-gray-900 leading-none">{totalSiswa}</span>
            <span className="text-xs text-gray-500 font-medium ml-1.5">Siswa Terdaftar</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-blue-600 font-semibold mt-3.5 group-hover:underline">
            <span>Lihat Siswa</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Mapel Card */}
        <div
          onClick={() => setActiveTab('mapel')}
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-emerald-500/30 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Mata Pelajaran</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white rounded-xl transition-all">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl lg:text-3xl font-black text-gray-900 leading-none">{totalMapel}</span>
            <span className="text-xs text-gray-500 font-medium ml-1.5">Mata Pelajaran</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 font-semibold mt-3.5 group-hover:underline">
            <span>Lihat Mapel</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Attendance Card */}
        <div
          onClick={() => setActiveTab('absensi')}
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-amber-500/30 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kehadiran Hari Ini</span>
            <div className="p-2.5 bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white rounded-xl transition-all">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl lg:text-3xl font-black text-gray-900 leading-none">
              {todaysAbsensi ? `${absensiPersen}%` : 'Belum'}
            </span>
            <span className="text-xs text-gray-500 font-medium ml-1.5">
              {todaysAbsensi ? `${hadirToday}/${totalAbsenToday} Hadir` : 'Ambil Absensi'}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold mt-3.5 group-hover:underline">
            <span>{todaysAbsensi ? 'Lihat Absensi' : 'Isi Absensi'}</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Jurnal Card */}
        <div
          onClick={() => setActiveTab('jurnal')}
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-violet-500/30 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Jurnal Harian</span>
            <div className="p-2.5 bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white rounded-xl transition-all">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl lg:text-3xl font-black text-gray-900 leading-none">{totalJurnal}</span>
            <span className="text-xs text-gray-500 font-medium ml-1.5">Kegiatan Tercatat</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-violet-600 font-semibold mt-3.5 group-hover:underline">
            <span>Tulis Jurnal</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Tabungan Card */}
        <div
          onClick={() => setActiveTab('tabunganSiswa')}
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-emerald-500/35 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tabungan Kelas</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white rounded-xl transition-all">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-lg lg:text-xl font-black text-slate-950 font-mono block leading-tight">
              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(totalTabungan)}
            </span>
            <span className="text-[10px] text-gray-400 font-bold block mt-0.5">Saldo Simpanan</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 font-semibold mt-3.5 group-hover:underline">
            <span>Kelola Dana</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Main Grid: Schedule & Assignments, Piket & Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Today's Schedule */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Schedule Container */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-500 to-indigo-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider">Jadwal Mengajar Hari Ini</h3>
              </div>
              <span className="px-2.5 py-0.5 bg-white/20 text-white text-xs font-bold rounded-full">
                {hariIni}
              </span>
            </div>
            
            <div className="p-6">
              {jadwalHariIni.length > 0 ? (
                <div className="space-y-4">
                  {jadwalHariIni.map((jadwal) => (
                    <div
                      key={jadwal.id}
                      className="p-4 bg-gray-50 border border-gray-200/60 rounded-xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2.5 h-10 bg-blue-600 rounded-full" />
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">
                            {jadwal.mapelIds
                              .map(id => data.mapel.find(m => m.id === id)?.nama)
                              .filter(Boolean)
                              .join(' & ')}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1 font-medium">
                            {jadwal.kelas} &bull; Jam Pelajaran
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 font-bold text-xs rounded-lg border border-blue-100">
                          {jadwal.jamMulai} - {jadwal.jamSelesai}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400 flex flex-col items-center justify-center">
                  <Calendar className="w-12 h-12 text-gray-200 mb-2" />
                  <p className="text-sm font-medium">Tidak ada jadwal mengajar di hari {hariIni}</p>
                </div>
              )}
            </div>
          </div>

          {/* Today's Tasks/Assignments */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-orange-500 to-rose-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider">Tugas / PR Aktif</h3>
              </div>
              <span className="px-2.5 py-0.5 bg-white/20 text-white text-xs font-bold rounded-full">
                {tugasAktif.length} Tugas
              </span>
            </div>

            <div className="p-6">
              {tugasAktif.length > 0 ? (
                <div className="space-y-4">
                  {tugasAktif.map((t) => {
                    const mapelNama = data.mapel.find(m => m.id === t.mapelId)?.nama || 'Mata Pelajaran';
                    const selesaiCount = t.records.filter(r => r.status === 'Selesai').length;
                    const totalSiswaTugas = t.records.length;
                    const persentaseSelesai = totalSiswaTugas > 0 ? Math.round((selesaiCount / totalSiswaTugas) * 100) : 0;
                    return (
                      <div
                        key={t.id}
                        className="p-4 bg-gray-50 border border-gray-200/60 rounded-xl"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-gray-900 text-sm">{t.judulTugas}</h4>
                            <p className="text-xs text-gray-500 mt-1 font-medium">
                              {mapelNama} &bull; Batas Kumpul:{' '}
                              <span className="text-orange-600 font-semibold">{t.batasKumpul}</span>
                            </p>
                          </div>
                          <div className="md:text-right shrink-0">
                            <span className="inline-block px-2.5 py-1 bg-orange-50 text-orange-700 font-bold text-xs rounded-lg border border-orange-100">
                              {selesaiCount} / {totalSiswaTugas} Selesai ({persentaseSelesai}%)
                            </span>
                          </div>
                        </div>
                        {/* Simple Progress Bar */}
                        <div className="w-full bg-gray-200 h-1.5 rounded-full mt-3 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-orange-500 to-rose-500 h-1.5 rounded-full"
                            style={{ width: `${persentaseSelesai}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400 flex flex-col items-center justify-center">
                  <CheckCircle2 className="w-12 h-12 text-gray-200 mb-2" />
                  <p className="text-sm font-medium">Tidak ada tugas atau PR aktif saat ini</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Column 2: Today's Piket & Broken Inventory */}
        <div className="space-y-6">
          {/* Today's Duty Roster (Piket) */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-teal-500 to-emerald-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider">Petugas Piket Hari Ini</h3>
              </div>
            </div>

            <div className="p-6">
              {piketHariIni && siswaPiket.length > 0 ? (
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-100 p-3 rounded-xl leading-relaxed">
                    <strong>Area Tugas:</strong> {piketHariIni.areaTugas}
                    {piketHariIni.keterangan && (
                      <p className="mt-1 text-teal-600 font-medium">
                        <em>* {piketHariIni.keterangan}</em>
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {siswaPiket.map((siswa, idx) => (
                      <div
                        key={siswa.id}
                        className="px-4 py-2.5 bg-gray-50 border border-gray-200/60 rounded-xl text-sm font-semibold text-gray-800 flex items-center gap-3.5"
                      >
                        <span className="w-5 h-5 flex items-center justify-center bg-teal-100 text-teal-800 text-xs rounded-full font-bold">
                          {idx + 1}
                        </span>
                        <span>{siswa.nama}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400 flex flex-col items-center justify-center">
                  <Trash2 className="w-12 h-12 text-gray-200 mb-2" />
                  <p className="text-sm font-medium">Tidak ada tugas piket hari {hariIni}</p>
                </div>
              )}
            </div>
          </div>

          {/* Damaged Inventory Items */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-slate-600 to-slate-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider">Inventaris Rusak</h3>
              </div>
              <span className="px-2 py-0.5 bg-white/20 text-white text-xs font-bold rounded-full">
                {inventarisRusak.length} Item
              </span>
            </div>

            <div className="p-6">
              {inventarisRusak.length > 0 ? (
                <div className="space-y-3">
                  {inventarisRusak.map((i) => (
                    <div
                      key={i.id}
                      className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center justify-between gap-2"
                    >
                      <div className="truncate">
                        <h4 className="font-bold text-slate-800 text-sm truncate">{i.barang}</h4>
                        <p className="text-xs text-slate-500 mt-0.5 font-medium truncate">
                          Jumlah: <span className="font-bold text-slate-700">{i.jumlah}</span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                          i.kondisi === 'Rusak Berat'
                            ? 'bg-red-50 text-red-700 border-red-100'
                            : 'bg-amber-50 text-amber-700 border-amber-100'
                        }`}
                      >
                        {i.kondisi}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400 flex flex-col items-center justify-center">
                  <Package className="w-12 h-12 text-gray-200 mb-2" />
                  <p className="text-sm font-medium">Semua inventaris dalam kondisi Baik!</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
