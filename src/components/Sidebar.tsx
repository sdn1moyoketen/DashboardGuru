import React from 'react';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Calendar,
  CheckSquare,
  Award,
  FileText,
  CheckCircle2,
  ClipboardList,
  Trash2,
  Brain,
  Package,
  BarChart3,
  Settings,
  Menu,
  X,
  LogOut,
  Wallet,
  UserCheck
} from 'lucide-react';
import { AppSetting } from '../types';
import SchoolLogo from './SchoolLogo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setting: AppSetting;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onLogout?: () => void;
  currentUser?: { id: string; nama: string; username: string; role: string; email?: string } | null;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  setting,
  isOpen,
  setIsOpen,
  onLogout,
  currentUser,
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'siswa', label: 'Data Siswa', icon: Users },
    { id: 'mapel', label: 'Mata Pelajaran', icon: BookOpen },
    { id: 'jadwal', label: 'Jadwal Pelajaran', icon: Calendar },
    { id: 'absensi', label: 'Presensi Harian', icon: CheckSquare },
    { id: 'nilai', label: 'Nilai Siswa', icon: Award },
    { id: 'jurnal', label: 'Jurnal Mengajar', icon: FileText },
    { id: 'tugasSiswa', label: 'Tugas Siswa', icon: CheckCircle2 },
    { id: 'catatanSiswa', label: 'Catatan Siswa', icon: ClipboardList },
    { id: 'tabunganSiswa', label: 'Tabungan Siswa', icon: Wallet },
    { id: 'piket', label: 'Jadwal Piket', icon: Trash2 },
    { id: 'refleksiMingguan', label: 'Refleksi Mingguan', icon: Brain },
    { id: 'inventaris', label: 'Inventaris Kelas', icon: Package },
    { id: 'rekap', label: 'Rekapitulasi', icon: BarChart3 },
    ...(currentUser?.role === 'admin' ? [{ id: 'manajemenUser', label: 'Manajemen Pengguna', icon: UserCheck }] : []),
    { id: 'setting', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-slate-900 text-white sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <SchoolLogo className="w-8 h-8" />
          <span className="font-bold text-sm tracking-tight truncate max-w-[200px]">
            {setting.appName || 'Aplikasi Kelas'}
          </span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 hover:bg-slate-800 rounded-lg focus:outline-none"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-100 flex flex-col justify-between border-r border-slate-800 transition-transform duration-300 transform lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Sidebar Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SchoolLogo className="w-11 h-11" />
              <div>
                <h1 className="font-bold text-sm tracking-tight text-white leading-tight truncate w-36">
                  {setting.appName || 'Aplikasi Kelas'}
                </h1>
                <p className="text-xs text-emerald-400 font-medium mt-0.5 leading-none">
                  {setting.kelasWali || 'Wali Kelas'}
                </p>
              </div>
            </div>
            {/* Mobile close button */}
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* School & Guru Info Badge */}
          <div className="px-6 py-3 border-b border-slate-800 bg-slate-950/40 text-xs text-slate-400 space-y-1">
            <div className="truncate">
              <strong className="text-slate-200">Sekolah:</strong>{' '}
              {setting.namaSekolah || 'SDN 1 MOYOKETEN'}
            </div>
            <div className="truncate">
              <strong className="text-slate-200">Guru:</strong>{' '}
              {setting.namaGuru || 'BUDI SANTOSO, S.Pd.'}
            </div>
          </div>



          {/* Navigation Links */}
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-270px)]">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>



        {/* Sidebar Footer */}
        <div className="border-t border-slate-800 bg-slate-950/40 p-4 space-y-3">
          {currentUser && (
            <div className="flex items-center gap-2.5 px-2.5 py-2 bg-slate-900/60 rounded-xl border border-slate-800/40">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                {currentUser.nama.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-100 truncate leading-tight">{currentUser.nama}</div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-none mt-1">
                  {currentUser.role === 'admin' ? 'Administrator' : 'Guru Kelas'}
                </div>
              </div>
            </div>
          )}

          {onLogout && (
            <button
              onClick={onLogout}
              className="w-full py-2.5 px-4 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-rose-500/20 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>KELUAR APLIKASI</span>
            </button>
          )}

          <div className="text-center text-[10px] text-slate-600 font-bold uppercase tracking-wider">
            {setting.appName || 'Aplikasi Kelas'} v1.0
          </div>
        </div>
      </aside>

      {/* Sidebar Backdrop on Mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
        />
      )}
    </>
  );
}
