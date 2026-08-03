import React, { useState, useEffect } from 'react';
import { AppData, Siswa, Mapel, Jadwal, AbsensiRecord, NilaiRecord, JurnalRecord, TugasSiswaRecord, CatatanSiswaRecord, PiketItem, RefleksiRecord, InventarisRecord, AppSetting, TabunganTransaksi } from './types';
import { loadAppData, saveAppData } from './utils/storage';
import { DEFAULT_APP_DATA } from './data/defaultData';

// Component Imports
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import SiswaView from './components/SiswaView';
import MapelView from './components/MapelView';
import JadwalView from './components/JadwalView';
import AbsensiView from './components/AbsensiView';
import NilaiView from './components/NilaiView';
import JurnalView from './components/JurnalView';
import TugasSiswaView from './components/TugasSiswaView';
import CatatanSiswaView from './components/CatatanSiswaView';
import TabunganSiswaView from './components/TabunganSiswaView';
import PiketView from './components/PiketView';
import RefleksiView from './components/RefleksiView';
import InventarisView from './components/InventarisView';
import RekapView from './components/RekapView';
import SettingView from './components/SettingView';
import Login from './components/Login';
import ManajemenUserView from './components/ManajemenUserView';
import { ShieldAlert } from 'lucide-react';

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<{ id: string; username: string; nama: string; role: 'admin' | 'user' } | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('school_is_logged_in') === 'true' ||
           sessionStorage.getItem('school_is_logged_in') === 'true';
  });

  const handleLogout = () => {
    localStorage.removeItem('school_is_logged_in');
    sessionStorage.removeItem('school_is_logged_in');
    setCurrentUser(null);
    setIsLoggedIn(false);
    fetch('/api/auth/logout', { method: 'POST' }).catch((e) => console.error('Logout failed', e));
  };

  // Session verification and fetch interceptor
  useEffect(() => {
    const checkSession = async () => {
      try {
        if (isLoggedIn) {
          const res = await fetch('/api/auth/me');
          if (res.ok) {
            const result = await res.json();
            if (result.success && result.user) {
              setCurrentUser(result.user);
              setIsLoggedIn(true);
            } else {
              handleLogout();
            }
          } else {
            handleLogout();
          }
        }
      } catch (err) {
        console.error('Session verification failed', err);
        handleLogout();
      }
    };

    if (isLoggedIn) {
      checkSession();
    }

    // Intercept 401/403 responses globally
    let fetchInterceded = false;
    const originalFetch = window.fetch;
    try {
      Object.defineProperty(window, 'fetch', {
        value: async function(...args: any[]) {
          const response = await originalFetch(...(args as [RequestInfo | URL, RequestInit?]));
          if (response.status === 401 || response.status === 403) {
            handleLogout();
          }
          return response;
        },
        writable: true,
        configurable: true
      });
      fetchInterceded = true;
    } catch (e) {
      console.warn('Could not intercept fetch via Object.defineProperty:', e);
      try {
        window.fetch = async (...args) => {
          const response = await originalFetch(...args);
          if (response.status === 401 || response.status === 403) {
            handleLogout();
          }
          return response;
        };
        fetchInterceded = true;
      } catch (err) {
        console.warn('Could not intercept fetch globally. API responses with 401/403 status will be handled locally.', err);
      }
    }

    return () => {
      if (fetchInterceded) {
        try {
          Object.defineProperty(window, 'fetch', {
            value: originalFetch,
            writable: true,
            configurable: true
          });
        } catch (e) {
          try {
            window.fetch = originalFetch;
          } catch (err) {
            // ignore
          }
        }
      }
    };
  }, [isLoggedIn]);

  // Load state once on initial render
  useEffect(() => {
    const fetchServerData = async () => {
      let localData: AppData | null = null;
      try {
        localData = loadAppData();
      } catch (err) {
        console.error('Failed to load local app data:', err);
      }

      if (isLoggedIn) {
        try {
          const response = await fetch('/api/data');
          if (response.ok) {
            const serverData = await response.json();
            
            // Sync check: Compare lastUpdated of local vs server
            const serverLastUpdated = serverData?.setting?.lastUpdated || 0;
            const localLastUpdated = localData?.setting?.lastUpdated || 0;
            
            // Determine if the server data is just the default/empty seed state
            const isServerDefault = !serverData?.setting?.lastUpdated || 
                                    (serverData.siswa?.length === 10 && 
                                     serverData.setting?.namaSekolah === 'SD NEGERI 1 MOYOKETEN' && 
                                     !serverData.setting?.ttdKepsek && 
                                     !serverData.setting?.stempelSekolah);

            // If local data is newer and server is defaulted or older, upload local to server
            if (localData && localLastUpdated > serverLastUpdated && (isServerDefault || localLastUpdated > 0)) {
              console.log('Local data is newer/more customized. Syncing local storage to server.');
              
              try {
                await fetch('/api/data', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(localData)
                });
              } catch (postErr) {
                console.error('Failed to sync local data to server', postErr);
              }
              
              setData(localData);
              return;
            } else {
              // Server data is newer or local is empty, use server data
              let changed = false;
              if (serverData.setting && (serverData.setting.namaSekolah === 'SD NEGERI 1 MOYOKETEN' || serverData.setting.namaSekolah === 'SDN 1 MOYOKETEN')) {
                serverData.setting.namaSekolah = 'SD NEGERI 1 MOYOKETEN';
                serverData.setting.appName = 'SDN 1 Moyoketen';
                serverData.setting.alamat = 'Moyoketen, Boyolangu, Tulungagung, Jawa Timur';
                serverData.setting.temaWarna = 'Hijau';
                changed = true;
              }
              if (serverData.setting && !serverData.setting.tempatTtd) {
                serverData.setting.tempatTtd = 'Tulungagung';
                changed = true;
              }
              if (serverData.setting && !serverData.setting.tahunPelajaran) {
                serverData.setting.tahunPelajaran = '2026/2027';
                changed = true;
              }
              if (serverData.setting && !serverData.setting.themeMode) {
                serverData.setting.themeMode = 'light';
                changed = true;
              }

              // Preserve credentials in local storage if serverData doesn't contain it
              const mergedServerData = {
                ...serverData,
                credentials: serverData.credentials || localData?.credentials
              };

              if (changed) {
                saveAppData(mergedServerData);
                try {
                  await fetch('/api/data', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(mergedServerData)
                  });
                } catch (postErr) {
                  console.error('Failed to post updated server data', postErr);
                }
              } else {
                saveAppData(mergedServerData);
              }
              setData(mergedServerData);
              return;
            }
          }
        } catch (err) {
          console.error('Failed to fetch from server, falling back to local storage', err);
        }
      }

      // Fallback to local storage (or for login screen state)
      if (localData) {
        let changed = false;
        if (localData.setting.namaSekolah === 'SD NEGERI 1 MOYOKETEN' || localData.setting.namaSekolah === 'SDN 1 MOYOKETEN') {
          localData.setting.namaSekolah = 'SD NEGERI 1 MOYOKETEN';
          localData.setting.appName = 'SDN 1 Moyoketen';
          localData.setting.alamat = 'Moyoketen, Boyolangu, Tulungagung, Jawa Timur';
          localData.setting.temaWarna = 'Hijau';
          changed = true;
        }
        if (!localData.setting.tempatTtd) {
          localData.setting.tempatTtd = 'Tulungagung';
          changed = true;
        }
        if (!localData.setting.tahunPelajaran) {
          localData.setting.tahunPelajaran = '2026/2027';
          changed = true;
        }
        if (!localData.setting.themeMode) {
          localData.setting.themeMode = 'light';
          changed = true;
        }
        if (changed) {
          saveAppData(localData);
        }
        
        try {
          await fetch('/api/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(localData)
          });
        } catch (serverErr) {
          console.error('Failed to save fallback data to server', serverErr);
        }
        setData(localData);
      } else {
        // Seed default app data if absolutely empty
        setData(DEFAULT_APP_DATA);
        saveAppData(DEFAULT_APP_DATA);
      }
    };

    fetchServerData();
  }, []);

  // Save state whenever data changes
  const updateData = (newData: AppData) => {
    const updatedSetting = {
      ...newData.setting,
      lastUpdated: Date.now()
    };
    const finalData = {
      ...newData,
      setting: updatedSetting
    };

    setData(finalData);
    saveAppData(finalData);

    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(finalData)
    }).catch((error) => {
      console.error('Failed to save data to server', error);
    });
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 font-medium">
        Memuat aplikasi...
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <Login 
        data={data} 
        onLoginSuccess={(user, rememberMe) => {
          setCurrentUser(user);
          setIsLoggedIn(true);
          if (rememberMe) {
            localStorage.setItem('school_is_logged_in', 'true');
          } else {
            sessionStorage.setItem('school_is_logged_in', 'true');
          }
        }} 
      />
    );
  }

  // State action handlers
  const handleSaveSiswa = (siswa: Siswa) => {
    const idx = data.siswa.findIndex((s) => s.id === siswa.id);
    let updated: Siswa[];
    if (idx >= 0) {
      updated = [...data.siswa];
      updated[idx] = siswa;
    } else {
      updated = [...data.siswa, siswa];
    }
    updateData({ ...data, siswa: updated });
  };

  const handleDeleteSiswa = (id: string) => {
    updateData({
      ...data,
      siswa: data.siswa.filter((s) => s.id !== id),
    });
  };

  const handleDeleteAllSiswa = () => {
    updateData({
      ...data,
      siswa: [],
    });
  };

  const handleImportSiswaMassal = (newSiswaList: Omit<Siswa, 'id'>[]) => {
    const itemsToAdd: Siswa[] = newSiswaList.map((item, idx) => ({
      ...item,
      id: `siswa_${Date.now()}_${idx}`,
    }));
    updateData({
      ...data,
      siswa: [...data.siswa, ...itemsToAdd],
    });
  };

  const handleSaveMapel = (mapel: Mapel) => {
    const idx = data.mapel.findIndex((m) => m.id === mapel.id);
    let updated: Mapel[];
    if (idx >= 0) {
      updated = [...data.mapel];
      updated[idx] = mapel;
    } else {
      updated = [...data.mapel, mapel];
    }
    updateData({ ...data, mapel: updated });
  };

  const handleDeleteMapel = (id: string) => {
    updateData({
      ...data,
      mapel: data.mapel.filter((m) => m.id !== id),
    });
  };

  const handleSaveJadwal = (jadwal: Jadwal) => {
    const idx = data.jadwal.findIndex((j) => j.id === jadwal.id);
    let updated: Jadwal[];
    if (idx >= 0) {
      updated = [...data.jadwal];
      updated[idx] = jadwal;
    } else {
      updated = [...data.jadwal, jadwal];
    }
    updateData({ ...data, jadwal: updated });
  };

  const handleDeleteJadwal = (id: string) => {
    updateData({
      ...data,
      jadwal: data.jadwal.filter((j) => j.id !== id),
    });
  };

  const handleSaveAbsensi = (record: AbsensiRecord) => {
    const idx = data.absensi.findIndex((a) => a.tanggal === record.tanggal && a.kelas === record.kelas);
    let updated: AbsensiRecord[];
    if (idx >= 0) {
      updated = [...data.absensi];
      updated[idx] = record;
    } else {
      updated = [...data.absensi, record];
    }
    updateData({ ...data, absensi: updated });
  };

  const handleSaveNilai = (record: NilaiRecord) => {
    const idx = data.nilai.findIndex(
      (n) =>
        n.tanggal === record.tanggal &&
        n.kelas === record.kelas &&
        n.mapelId === record.mapelId &&
        n.kategori === record.kategori &&
        n.bab === record.bab
    );
    let updated: NilaiRecord[];
    if (idx >= 0) {
      updated = [...data.nilai];
      updated[idx] = record;
    } else {
      updated = [...data.nilai, record];
    }
    updateData({ ...data, nilai: updated });
  };

  const handleSaveJurnal = (record: JurnalRecord) => {
    const idx = data.jurnal.findIndex((j) => j.id === record.id);
    let updated: JurnalRecord[];
    if (idx >= 0) {
      updated = [...data.jurnal];
      updated[idx] = record;
    } else {
      updated = [...data.jurnal, record];
    }
    updateData({ ...data, jurnal: updated });
  };

  const handleDeleteJurnal = (id: string) => {
    updateData({
      ...data,
      jurnal: data.jurnal.filter((j) => j.id !== id),
    });
  };

  const handleSaveTugas = (record: TugasSiswaRecord) => {
    const idx = data.tugas.findIndex((t) => t.id === record.id);
    let updated: TugasSiswaRecord[];
    if (idx >= 0) {
      updated = [...data.tugas];
      updated[idx] = record;
    } else {
      updated = [...data.tugas, record];
    }
    updateData({ ...data, tugas: updated });
  };

  const handleDeleteTugas = (id: string) => {
    updateData({
      ...data,
      tugas: data.tugas.filter((t) => t.id !== id),
    });
  };

  const handleSaveCatatan = (record: CatatanSiswaRecord) => {
    const idx = data.catatan.findIndex((c) => c.id === record.id);
    let updated: CatatanSiswaRecord[];
    if (idx >= 0) {
      updated = [...data.catatan];
      updated[idx] = record;
    } else {
      updated = [...data.catatan, record];
    }
    updateData({ ...data, catatan: updated });
  };

  const handleDeleteCatatan = (id: string) => {
    updateData({
      ...data,
      catatan: data.catatan.filter((c) => c.id !== id),
    });
  };

  const handleSavePiket = (item: PiketItem) => {
    const idx = data.piket.findIndex((p) => p.id === item.id);
    let updated: PiketItem[];
    if (idx >= 0) {
      updated = [...data.piket];
      updated[idx] = item;
    } else {
      updated = [...data.piket, item];
    }
    updateData({
      ...data,
      piket: updated,
    });
  };

  const handleDeletePiket = (id: string) => {
    updateData({
      ...data,
      piket: data.piket.filter((p) => p.id !== id),
    });
  };

  const handleSaveRefleksi = (record: RefleksiRecord) => {
    const idx = data.refleksi.findIndex((r) => r.id === record.id);
    let updated: RefleksiRecord[];
    if (idx >= 0) {
      updated = [...data.refleksi];
      updated[idx] = record;
    } else {
      updated = [...data.refleksi, record];
    }
    updateData({ ...data, refleksi: updated });
  };

  const handleDeleteRefleksi = (id: string) => {
    updateData({
      ...data,
      refleksi: data.refleksi.filter((r) => r.id !== id),
    });
  };

  const handleSaveInventaris = (record: InventarisRecord) => {
    const idx = data.inventaris.findIndex((i) => i.id === record.id);
    let updated: InventarisRecord[];
    if (idx >= 0) {
      updated = [...data.inventaris];
      updated[idx] = record;
    } else {
      updated = [...data.inventaris, record];
    }
    updateData({ ...data, inventaris: updated });
  };

  const handleDeleteInventaris = (id: string) => {
    updateData({
      ...data,
      inventaris: data.inventaris.filter((i) => i.id !== id),
    });
  };

  const handleSaveTransaksi = (transaksi: TabunganTransaksi) => {
    const list = data.tabungan || [];
    const idx = list.findIndex((t) => t.id === transaksi.id);
    let updated: TabunganTransaksi[];
    if (idx >= 0) {
      updated = [...list];
      updated[idx] = transaksi;
    } else {
      updated = [...list, transaksi];
    }
    updateData({ ...data, tabungan: updated });
  };

  const handleDeleteTransaksi = (id: string) => {
    const list = data.tabungan || [];
    updateData({
      ...data,
      tabungan: list.filter((t) => t.id !== id),
    });
  };

  const handleSaveSetting = (setting: AppSetting) => {
    updateData({ ...data, setting });
  };

  const handleImportFullDatabase = (importedData: AppData) => {
    updateData(importedData);
  };

  const handleResetFullDatabase = () => {
    updateData(DEFAULT_APP_DATA);
  };

  // Render view depending on selected active tab
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView data={data} setActiveTab={setActiveTab} />;
      case 'siswa':
        return (
          <SiswaView
            siswaList={data.siswa}
            onSaveSiswa={handleSaveSiswa}
            onDeleteSiswa={handleDeleteSiswa}
            onDeleteAllSiswa={handleDeleteAllSiswa}
            onImportSiswaMassal={handleImportSiswaMassal}
            kelasWali={data.setting.kelasWali}
            isAdmin={currentUser?.role === 'admin' || currentUser?.role === 'user'}
          />
        );
      case 'mapel':
        return (
          <MapelView
            mapelList={data.mapel}
            onSaveMapel={handleSaveMapel}
            onDeleteMapel={handleDeleteMapel}
            isAdmin={currentUser?.role === 'admin' || currentUser?.role === 'user'}
          />
        );
      case 'jadwal':
        return (
          <JadwalView
            jadwalList={data.jadwal}
            mapelList={data.mapel}
            onSaveJadwal={handleSaveJadwal}
            onDeleteJadwal={handleDeleteJadwal}
            kelasWali={data.setting.kelasWali}
            isAdmin={currentUser?.role === 'admin' || currentUser?.role === 'user'}
          />
        );
      case 'absensi':
        return (
          <AbsensiView
            siswaList={data.siswa}
            absensiList={data.absensi}
            onSaveAbsensi={handleSaveAbsensi}
            kelasWali={data.setting.kelasWali}
          />
        );
      case 'nilai':
        return (
          <NilaiView
            siswaList={data.siswa}
            mapelList={data.mapel}
            nilaiList={data.nilai}
            onSaveNilai={handleSaveNilai}
            kelasWali={data.setting.kelasWali}
          />
        );
      case 'jurnal':
        return (
          <JurnalView
            jurnalList={data.jurnal}
            mapelList={data.mapel}
            onSaveJurnal={handleSaveJurnal}
            onDeleteJurnal={handleDeleteJurnal}
            kelasWali={data.setting.kelasWali}
          />
        );
      case 'tugasSiswa':
        return (
          <TugasSiswaView
            tugasList={data.tugas}
            siswaList={data.siswa}
            mapelList={data.mapel}
            onSaveTugas={handleSaveTugas}
            onDeleteTugas={handleDeleteTugas}
            kelasWali={data.setting.kelasWali}
          />
        );
      case 'catatanSiswa':
        return (
          <CatatanSiswaView
            catatanList={data.catatan}
            siswaList={data.siswa}
            onSaveCatatan={handleSaveCatatan}
            onDeleteCatatan={handleDeleteCatatan}
            kelasWali={data.setting.kelasWali}
          />
        );
      case 'tabunganSiswa':
        return (
          <TabunganSiswaView
            siswaList={data.siswa}
            tabunganList={data.tabungan || []}
            onSaveTransaksi={handleSaveTransaksi}
            onDeleteTransaksi={handleDeleteTransaksi}
            kelasWali={data.setting.kelasWali}
            setting={data.setting}
          />
        );
      case 'piket':
        return (
          <PiketView
            piketList={data.piket}
            siswaList={data.siswa}
            onSavePiket={handleSavePiket}
            onDeletePiket={handleDeletePiket}
            kelasWali={data.setting.kelasWali}
          />
        );
      case 'refleksiMingguan':
        return (
          <RefleksiView
            refleksiList={data.refleksi}
            onSaveRefleksi={handleSaveRefleksi}
            onDeleteRefleksi={handleDeleteRefleksi}
            kelasWali={data.setting.kelasWali}
          />
        );
      case 'inventaris':
        return (
          <InventarisView
            inventarisList={data.inventaris}
            onSaveInventaris={handleSaveInventaris}
            onDeleteInventaris={handleDeleteInventaris}
            kelasWali={data.setting.kelasWali}
          />
        );
      case 'rekap':
        return <RekapView data={data} onSaveSetting={handleSaveSetting} />;
      case 'setting':
        return (
          <SettingView
            setting={data.setting}
            onSaveSetting={handleSaveSetting}
            onImportFullData={handleImportFullDatabase}
            onResetFullData={handleResetFullDatabase}
            fullData={data}
            onSaveFullData={updateData}
            currentUser={currentUser}
            onUserProfileUpdate={(updatedUser) => setCurrentUser(updatedUser)}
          />
        );
      case 'manajemenUser':
        if (currentUser?.role !== 'admin') {
          return (
            <div className="p-8 bg-white border border-rose-100 rounded-3xl text-center space-y-4 shadow-sm shadow-slate-100/50">
              <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto" />
              <h1 className="text-xl font-bold text-rose-800">Akses Ditolak</h1>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Maaf, Anda login sebagai <strong>{currentUser?.nama || 'User'}</strong>. Hanya akun Administrator yang berhak mengakses menu Manajemen Pengguna.
              </p>
            </div>
          );
        }
        return <ManajemenUserView currentUser={currentUser} fullData={data} onSaveFullData={updateData} />;
      default:
        return <DashboardView data={data} setActiveTab={setActiveTab} />;
    }
  };

  const getThemeClass = () => {
    if (!data?.setting?.temaWarna) return 'theme-hijau';
    switch (data.setting.temaWarna) {
      case 'Biru': return 'theme-biru';
      case 'Hijau': return 'theme-hijau';
      case 'Oranye': return 'theme-oranye';
      case 'Ceria': return 'theme-ceria';
      case 'Klasik': return 'theme-klasik';
      default: return 'theme-hijau';
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50/50 flex flex-col lg:flex-row text-gray-800 font-sans ${getThemeClass()}`}>
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setting={data.setting}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onLogout={handleLogout}
        currentUser={currentUser}
      />

      {/* Main Panel Area */}
      <main className="flex-1 min-w-0 p-4 lg:p-8 lg:ml-64 transition-all duration-200">
        <div className="max-w-7xl mx-auto space-y-6">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
}
