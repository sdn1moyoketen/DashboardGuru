import { AppData } from '../types';
import { DEFAULT_APP_DATA } from '../data/defaultData';

const STORAGE_KEY = 'sdn2_sanggrahan_guru_dashboard_state';

export function loadAppData(): AppData {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      // Initialize with default data
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_APP_DATA));
      return DEFAULT_APP_DATA;
    }
    const parsed = JSON.parse(serialized);
    
    // Ensure all collections are initialized
    return {
      siswa: parsed.siswa || [],
      mapel: parsed.mapel || [],
      jadwal: parsed.jadwal || [],
      absensi: parsed.absensi || [],
      nilai: parsed.nilai || [],
      jurnal: parsed.jurnal || [],
      tugas: parsed.tugas || [],
      catatan: parsed.catatan || [],
      piket: parsed.piket || [],
      refleksi: parsed.refleksi || [],
      inventaris: parsed.inventaris || [],
      tabungan: parsed.tabungan || [],
      setting: parsed.setting || DEFAULT_APP_DATA.setting,
      credentials: parsed.credentials || DEFAULT_APP_DATA.credentials,
      usersList: parsed.usersList || [],
      activityLogs: parsed.activityLogs || [],
      backupHistory: parsed.backupHistory || [],
    };
  } catch (error) {
    console.error('Error loading app data from localStorage:', error);
    return DEFAULT_APP_DATA;
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving app data to localStorage:', error);
  }
}

export function exportBackup(data: AppData): void {
  try {
    if (!data) {
      console.error('No data provided to exportBackup');
      return;
    }
    const schoolName = data.setting?.namaSekolah || 'Sekolah';
    const sanitizedSchoolName = schoolName.replace(/\s+/g, '_');
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `backup_dashboard_guru_${sanitizedSchoolName}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  } catch (error) {
    console.error('Error exporting backup:', error);
  }
}

export function importBackup(file: File): Promise<AppData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content) as AppData;
        if (parsed.siswa && parsed.setting) {
          // If credentials are missing (e.g. exported under a non-admin session),
          // fallback to the default app data credentials so it remains valid.
          const sanitized: AppData = {
            ...parsed,
            credentials: parsed.credentials || DEFAULT_APP_DATA.credentials,
          };
          resolve(sanitized);
        } else {
          reject(new Error('Format file backup tidak valid. Data siswa atau pengaturan tidak ditemukan.'));
        }
      } catch (error) {
        reject(new Error('Gagal membaca atau mem-parse file JSON.'));
      }
    };
    reader.onerror = () => reject(new Error('Error membaca file.'));
    reader.readAsText(file);
  });
}
