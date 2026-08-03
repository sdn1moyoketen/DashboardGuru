import React, { useState } from 'react';
import { AppSetting, AppData, AppCredentials } from '../types';
import { Save, CheckCircle, AlertCircle, Download, Upload, RotateCcw, HelpCircle, UserPlus, UserCheck, Trash2, Users, Key, Sun, Moon, Sliders, Check, ZoomIn, Image as ImageIcon, Eye, Sparkles, Lock, Database, Search, Calendar, History, Clock, Loader2, User } from 'lucide-react';
import { exportBackup, importBackup } from '../utils/storage';

// High-quality automatic image processing using HTML5 Canvas & Custom Filters
const applyFilters = (
  imgSrc: string,
  ketajaman: number, // 0 to 100
  kontras: number, // 0 to 100
  kecerahan: number, // 0 to 100
  saturasi: number, // 0 to 100
  threshold: number, // 50 to 255
  onComplete: (processedBase64: string) => void
) => {
  if (!imgSrc) return;
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    let width = img.width;
    let height = img.height;

    // Maintain high resolution, cap at 1500px to avoid bloating local storage while staying extremely crisp
    const MAX_DIM = 1500;
    if (width > MAX_DIM || height > MAX_DIM) {
      if (width > height) {
        height = Math.round((height * MAX_DIM) / width);
        width = MAX_DIM;
      } else {
        width = Math.round((width * MAX_DIM) / height);
        height = MAX_DIM;
      }
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, width, height);

    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    // Parameters conversion
    const contrastFactor = (kontras - 50) / 50 + 1; // 0.0 to 2.0
    const brightnessOffset = (kecerahan - 50) * 1.5; // -75 to +75
    const saturationFactor = (saturasi - 50) / 50 + 1; // 0.0 to 2.0
    const sharpenAmount = ketajaman / 100; // 0.0 to 1.0

    // Multi-pass algorithm for background removal + color adjustments
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      let a = data[i + 3];

      if (a === 0) continue;

      // Intelligent background detection (how bright and close to paper-white the pixel is)
      const pixelBrightness = (r + g + b) / 3;

      // Soft anti-aliasing edge range
      const edgeTolerance = 16;
      if (pixelBrightness >= threshold) {
        data[i + 3] = 0; // Completely transparent
        continue;
      } else if (pixelBrightness > threshold - edgeTolerance) {
        // Soft gradient transition for natural anti-aliased borders
        const ratio = (threshold - pixelBrightness) / edgeTolerance;
        data[i + 3] = Math.round(ratio * 255);
      }

      // Brightness correction
      r = Math.min(255, Math.max(0, r + brightnessOffset));
      g = Math.min(255, Math.max(0, g + brightnessOffset));
      b = Math.min(255, Math.max(0, b + brightnessOffset));

      // Contrast enhancement
      r = Math.min(255, Math.max(0, (r - 128) * contrastFactor + 128));
      g = Math.min(255, Math.max(0, (g - 128) * contrastFactor + 128));
      b = Math.min(255, Math.max(0, (b - 128) * contrastFactor + 128));

      // Saturation restore (helps red/blue inks pop beautifully)
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      r = Math.min(255, Math.max(0, gray + (r - gray) * saturationFactor));
      g = Math.min(255, Math.max(0, gray + (g - gray) * saturationFactor));
      b = Math.min(255, Math.max(0, gray + (b - gray) * saturationFactor));

      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }

    ctx.putImageData(imgData, 0, 0);

    // Precise 3x3 convolution high-pass sharpening pass to crisp up ink edges without noise
    if (sharpenAmount > 0) {
      const sharpenedData = ctx.getImageData(0, 0, width, height);
      const src = imgData.data;
      const dst = sharpenedData.data;

      const w = sharpenAmount * 0.35; // optimal safe maximum sharpen intensity
      const centerWeight = 1 + 4 * w;

      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = (y * width + x) * 4;

          // Apply to R, G, B channels
          for (let c = 0; c < 3; c++) {
            const currentIdx = idx + c;
            const top = src[((y - 1) * width + x) * 4 + c];
            const bottom = src[((y + 1) * width + x) * 4 + c];
            const left = src[(y * width + (x - 1)) * 4 + c];
            const right = src[(y * width + (x + 1)) * 4 + c];
            const center = src[currentIdx];

            const val = center * centerWeight - (top + bottom + left + right) * w;
            dst[currentIdx] = Math.min(255, Math.max(0, val));
          }
          dst[idx + 3] = src[idx + 3]; // Preserve the processed alpha edge
        }
      }
      ctx.putImageData(sharpenedData, 0, 0);
    }

    const processedBase64 = canvas.toDataURL('image/png', 1.0);
    onComplete(processedBase64);
  };
  img.src = imgSrc;
};

interface SettingViewProps {
  setting: AppSetting;
  onSaveSetting: (setting: AppSetting) => void;
  onImportFullData: (data: AppData) => void;
  onResetFullData: () => void;
  fullData: AppData;
  onSaveFullData?: (data: AppData) => void;
  currentUser?: { id: string; nama: string; username: string; role: string; email?: string } | null;
  onUserProfileUpdate?: (user: any) => void;
}

export default function SettingView({
  setting,
  onSaveSetting,
  onImportFullData,
  onResetFullData,
  fullData,
  onSaveFullData,
  currentUser,
  onUserProfileUpdate,
}: SettingViewProps) {
  // Tab State
  const [activeSettingTab, setActiveSettingTab] = useState<'identitas' | 'ttdstempel' | 'database'>('identitas');

  // Setting Form State
  const [appName, setAppName] = useState(setting.appName);
  const [namaSekolah, setNamaSekolah] = useState(setting.namaSekolah);
  const [alamat, setAlamat] = useState(setting.alamat);
  const [namaGuru, setNamaGuru] = useState(setting.namaGuru);
  const [nipGuru, setNipGuru] = useState(setting.nipGuru);
  const [namaKepsek, setNamaKepsek] = useState(setting.namaKepsek);
  const [nipKepsek, setNipKepsek] = useState(setting.nipKepsek);
  const [kelasWali, setKelasWali] = useState(setting.kelasWali);
  const [temaWarna, setTemaWarna] = useState(setting.temaWarna);
  const [tahunPelajaran, setTahunPelajaran] = useState(setting.tahunPelajaran || '2026/2027');
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(setting.themeMode || 'light');

  // Signature & Stamp States
  const [ttdKepsek, setTtdKepsek] = useState(setting.ttdKepsek || '');
  const [stempelSekolah, setStempelSekolah] = useState(setting.stempelSekolah || '');
  const [ttdPosisi, setTtdPosisi] = useState<'kiri' | 'tengah' | 'kanan'>(setting.ttdPosisi || 'kanan');
  const [stempelPosisi, setStempelPosisi] = useState<'atas_ttd' | 'belakang_ttd' | 'samping_ttd'>(setting.stempelPosisi || 'belakang_ttd');
  const [ttdUkur, setTtdUkur] = useState<number>(setting.ttdUkur || 130);
  const [stempelUkur, setStempelUkur] = useState<number>(setting.stempelUkur || 130);
  const [stempelTransparansi, setStempelTransparansi] = useState<number>(setting.stempelTransparansi !== undefined ? setting.stempelTransparansi : 75);
  const [kepsekNama, setKepsekNama] = useState(setting.namaKepsek || '');
  const [kepsekNip, setKepsekNip] = useState(setting.nipKepsek || '');
  const [kepsekGelar, setKepsekGelar] = useState(setting.kepsekGelar || 'S.Pd., M.Pd.');
  const [kepsekJabatan, setKepsekJabatan] = useState(setting.kepsekJabatan || 'Kepala Sekolah');
  const [tempatTtd, setTempatTtd] = useState(setting.tempatTtd || 'Tulungagung');

  // Enhanced Stamp Processing States
  const [stempelSekolahOriginal, setStempelSekolahOriginal] = useState(setting.stempelSekolahOriginal || '');
  const [stempelKetajaman, setStempelKetajaman] = useState<number>(setting.stempelKetajaman !== undefined ? setting.stempelKetajaman : 30);
  const [stempelKontras, setStempelKontras] = useState<number>(setting.stempelKontras !== undefined ? setting.stempelKontras : 50);
  const [stempelKecerahan, setStempelKecerahan] = useState<number>(setting.stempelKecerahan !== undefined ? setting.stempelKecerahan : 50);
  const [stempelSaturasi, setStempelSaturasi] = useState<number>(setting.stempelSaturasi !== undefined ? setting.stempelSaturasi : 60);
  const [stempelThreshold, setStempelThreshold] = useState<number>(setting.stempelThreshold !== undefined ? setting.stempelThreshold : 220);

  // New states for fine-tuning stamp placement and class teacher's signature
  const [stempelOffsetX, setStempelOffsetX] = useState<number>(setting.stempelOffsetX !== undefined ? setting.stempelOffsetX : -15);
  const [stempelOffsetY, setStempelOffsetY] = useState<number>(setting.stempelOffsetY !== undefined ? setting.stempelOffsetY : -5);
  const [stempelRotasi, setStempelRotasi] = useState<number>(setting.stempelRotasi !== undefined ? setting.stempelRotasi : 0);
  const [ttdGuru, setTtdGuru] = useState(setting.ttdGuru || '');
  const [ttdGuruUkur, setTtdGuruUkur] = useState<number>(setting.ttdGuruUkur || 130);
  const [ttdGuruUploadStatus, setTtdGuruUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'failed'>('idle');
  const [ttdGuruErrorMessage, setTtdGuruErrorMessage] = useState('');

  const [stempelZoom, setStempelZoom] = useState<number>(100);
  const [stempelBgTest, setStempelBgTest] = useState<'white' | 'checker' | 'document'>('checker');
  const [stempelQualityLevel, setStempelQualityLevel] = useState<'sangat_baik' | 'baik' | 'cukup' | 'kurang' | null>(null);
  const [stempelQualityRecommendation, setStempelQualityRecommendation] = useState<string>('');
  const [stempelResolutionText, setStempelResolutionText] = useState<string>('');

  // Upload progress and error states
  const [ttdUploadStatus, setTtdUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'failed'>('idle');
  const [stempelUploadStatus, setStempelUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'failed'>('idle');
  const [ttdErrorMessage, setTtdErrorMessage] = useState('');
  const [stempelErrorMessage, setStempelErrorMessage] = useState('');

  // Notifications
  const [settingNotification, setSettingNotification] = useState<string | null>(null);
  const [importNotification, setImportNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Backup & Restore Database states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isGeneratingBackup, setIsGeneratingBackup] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreProgress, setRestoreProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [backupNotification, setBackupNotification] = useState<{ type: 'success' | 'error'; message: string; details?: string; fileName?: string; size?: string; time?: string } | null>(null);
  const [restoreNotification, setRestoreNotification] = useState<{ type: 'success' | 'error'; message: string; details?: string } | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // User Profile Form State (Self-managed)
  const [userProfileNama, setUserProfileNama] = useState(currentUser?.nama || '');
  const [userProfileEmail, setUserProfileEmail] = useState(currentUser?.email || '');
  const [userProfilePassword, setUserProfilePassword] = useState('');
  const [userProfileConfirmPassword, setUserProfileConfirmPassword] = useState('');
  const [userProfileNotification, setUserProfileNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  React.useEffect(() => {
    if (currentUser) {
      setUserProfileNama(currentUser.nama || '');
      setUserProfileEmail(currentUser.email || '');
    }
  }, [currentUser]);

  // Sync setting prop with local states on prop changes (e.g. after backup restore or reset)
  React.useEffect(() => {
    if (setting) {
      setAppName(setting.appName || '');
      setNamaSekolah(setting.namaSekolah || '');
      setAlamat(setting.alamat || '');
      setNamaGuru(setting.namaGuru || '');
      setNipGuru(setting.nipGuru || '');
      setNamaKepsek(setting.namaKepsek || '');
      setNipKepsek(setting.nipKepsek || '');
      setKelasWali(setting.kelasWali || '');
      setTemaWarna(setting.temaWarna || 'Hijau');
      setTahunPelajaran(setting.tahunPelajaran || '2026/2027');
      setThemeMode(setting.themeMode || 'light');
      setTtdKepsek(setting.ttdKepsek || '');
      setStempelSekolah(setting.stempelSekolah || '');
      setTtdPosisi(setting.ttdPosisi || 'kanan');
      setStempelPosisi(setting.stempelPosisi || 'belakang_ttd');
      setTtdUkur(setting.ttdUkur || 130);
      setStempelUkur(setting.stempelUkur || 130);
      setStempelTransparansi(setting.stempelTransparansi !== undefined ? setting.stempelTransparansi : 75);
      setKepsekNama(setting.namaKepsek || '');
      setKepsekNip(setting.nipKepsek || '');
      setKepsekGelar(setting.kepsekGelar || 'S.Pd., M.Pd.');
      setKepsekJabatan(setting.kepsekJabatan || 'Kepala Sekolah');
      setTempatTtd(setting.tempatTtd || 'Tulungagung');
      setStempelSekolahOriginal(setting.stempelSekolahOriginal || '');
      setStempelKetajaman(setting.stempelKetajaman !== undefined ? setting.stempelKetajaman : 30);
      setStempelKontras(setting.stempelKontras !== undefined ? setting.stempelKontras : 50);
      setStempelKecerahan(setting.stempelKecerahan !== undefined ? setting.stempelKecerahan : 50);
      setStempelSaturasi(setting.stempelSaturasi !== undefined ? setting.stempelSaturasi : 60);
      setStempelThreshold(setting.stempelThreshold !== undefined ? setting.stempelThreshold : 220);
      setStempelOffsetX(setting.stempelOffsetX !== undefined ? setting.stempelOffsetX : -15);
      setStempelOffsetY(setting.stempelOffsetY !== undefined ? setting.stempelOffsetY : -5);
      setStempelRotasi(setting.stempelRotasi !== undefined ? setting.stempelRotasi : 0);
      setTtdGuru(setting.ttdGuru || '');
      setTtdGuruUkur(setting.ttdGuruUkur || 130);
    }
  }, [setting]);

  const isAdmin = true;
  const canEditTtdStempel = true;

  const handleUserProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfileNotification(null);

    const nama = userProfileNama.trim();
    const email = userProfileEmail.trim();
    const password = userProfilePassword;
    const confirm = userProfileConfirmPassword;

    if (!nama) {
      setUserProfileNotification({ type: 'error', message: 'Nama lengkap tidak boleh kosong.' });
      return;
    }

    if (password && password !== confirm) {
      setUserProfileNotification({ type: 'error', message: 'Konfirmasi password tidak cocok.' });
      return;
    }

    setIsUpdatingProfile(true);
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama,
          email,
          password: password || undefined
        })
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setUserProfileNotification({ type: 'success', message: 'Profil dan password akun berhasil diperbarui!' });
        setUserProfilePassword('');
        setUserProfileConfirmPassword('');
        if (onUserProfileUpdate && result.user) {
          onUserProfileUpdate(result.user);
        }
      } else {
        setUserProfileNotification({ type: 'error', message: result.error || 'Gagal memperbarui profil.' });
      }
    } catch (err) {
      setUserProfileNotification({ type: 'error', message: 'Gagal terhubung ke server.' });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const processImageFile = (
    file: File,
    type: 'ttd' | 'stempel' | 'ttd_guru',
    removeWhite: boolean
  ) => {
    // Validation: 10 MB for stempel, 5 MB for ttd/ttd_guru
    const maxSize = type === 'stempel' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      const errMsg = `Ukuran file melebihi batas maksimal ${type === 'stempel' ? '10' : '5'} MB.`;
      if (type === 'ttd') {
        setTtdUploadStatus('failed');
        setTtdErrorMessage(errMsg);
      } else if (type === 'ttd_guru') {
        setTtdGuruUploadStatus('failed');
        setTtdGuruErrorMessage(errMsg);
      } else {
        setStempelUploadStatus('failed');
        setStempelErrorMessage(errMsg);
      }
      return;
    }

    if (!file.type.match('image.*')) {
      const errMsg = 'Tipe file harus berupa gambar (JPG, JPEG, PNG, WebP).';
      if (type === 'ttd') {
        setTtdUploadStatus('failed');
        setTtdErrorMessage(errMsg);
      } else if (type === 'ttd_guru') {
        setTtdGuruUploadStatus('failed');
        setTtdGuruErrorMessage(errMsg);
      } else {
        setStempelUploadStatus('failed');
        setStempelErrorMessage(errMsg);
      }
      return;
    }

    if (type === 'ttd') {
      setTtdUploadStatus('uploading');
      setTtdErrorMessage('');
    } else if (type === 'ttd_guru') {
      setTtdGuruUploadStatus('uploading');
      setTtdGuruErrorMessage('');
    } else {
      setStempelUploadStatus('uploading');
      setStempelErrorMessage('');
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const w = img.width;
        const h = img.height;

        // Resolution Validation for Stempel
        if (type === 'stempel') {
          if (w < 500 || h < 500) {
            setStempelUploadStatus('failed');
            setStempelErrorMessage(`Resolusi gambar terlalu rendah (${w} × ${h} px). Minimal resolusi yang didukung adalah 500 × 500 px.`);
            return;
          }

          setStempelResolutionText(`${w} × ${h} px`);

          // Quality Indicator
          if (w >= 1500 && h >= 1500) {
            setStempelQualityLevel('sangat_baik');
            setStempelQualityRecommendation('🟢 Sangat Baik: Resolusi sangat tinggi. Sangat tajam untuk cetak dokumen A4/F4 dan ekspor PDF.');
          } else if (w >= 1000 && h >= 1000) {
            setStempelQualityLevel('baik');
            setStempelQualityRecommendation('🟡 Baik: Resolusi memenuhi standar cetak tajam.');
          } else if (w >= 600 && h >= 600) {
            setStempelQualityLevel('cukup');
            setStempelQualityRecommendation('🟠 Cukup: Kualitas sedang. Disarankan memindai ulang dengan resolusi minimal 1000×1000 px agar lebih profesional.');
          } else {
            setStempelQualityLevel('kurang');
            setStempelQualityRecommendation('🔴 Kurang: Resolusi terlalu rendah. Gambar stempel akan terlihat pecah atau buram saat dicetak.');
          }
        }

        try {
          if (type === 'ttd' || type === 'ttd_guru') {
            const canvas = document.createElement('canvas');
            let width = w;
            let height = h;
            const MAX_DIM = 750;
            if (width > MAX_DIM || height > MAX_DIM) {
              if (width > height) {
                height = Math.round((height * MAX_DIM) / width);
                width = MAX_DIM;
              } else {
                width = Math.round((width * MAX_DIM) / height);
                height = MAX_DIM;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Gagal memproses context gambar');
            ctx.drawImage(img, 0, 0, width, height);

            if (removeWhite) {
              const imgData = ctx.getImageData(0, 0, width, height);
              const data = imgData.data;
              for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                if (r > 215 && g > 215 && b > 215) {
                  data[i + 3] = 0;
                }
              }
              ctx.putImageData(imgData, 0, 0);
            }
            const base64 = canvas.toDataURL('image/png', 0.85);
            if (type === 'ttd') {
              setTtdKepsek(base64);
              setTtdUploadStatus('success');
            } else {
              setTtdGuru(base64);
              setTtdGuruUploadStatus('success');
            }
          } else {
            // For stempel
            const originalBase64 = e.target?.result as string;
            setStempelSekolahOriginal(originalBase64);

            // Run automatic premium processing with default options
            applyFilters(originalBase64, 30, 50, 50, 60, 220, (processed) => {
              setStempelSekolah(processed);
              setStempelUploadStatus('success');
              setStempelKetajaman(30);
              setStempelKontras(50);
              setStempelKecerahan(50);
              setStempelSaturasi(60);
              setStempelThreshold(220);
            });
          }
        } catch (err: any) {
          if (type === 'ttd') {
            setTtdUploadStatus('failed');
            setTtdErrorMessage(err.message || 'Gagal memproses file.');
          } else if (type === 'ttd_guru') {
            setTtdGuruUploadStatus('failed');
            setTtdGuruErrorMessage(err.message || 'Gagal memproses file.');
          } else {
            setStempelUploadStatus('failed');
            setStempelErrorMessage(err.message || 'Gagal memproses file.');
          }
        }
      };
      img.onerror = () => {
        if (type === 'ttd') {
          setTtdUploadStatus('failed');
          setTtdErrorMessage('Gagal memuat objek gambar.');
        } else if (type === 'ttd_guru') {
          setTtdGuruUploadStatus('failed');
          setTtdGuruErrorMessage('Gagal memuat objek gambar.');
        } else {
          setStempelUploadStatus('failed');
          setStempelErrorMessage('Gagal memuat objek gambar.');
        }
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      if (type === 'ttd') {
        setTtdUploadStatus('failed');
        setTtdErrorMessage('Gagal membaca data file.');
      } else if (type === 'ttd_guru') {
        setTtdGuruUploadStatus('failed');
        setTtdGuruErrorMessage('Gagal membaca data file.');
      } else {
        setStempelUploadStatus('failed');
        setStempelErrorMessage('Gagal membaca data file.');
      }
    };
    reader.readAsDataURL(file);
  };

  // Effect to analyze resolution and set recommendations for preloaded stamp
  React.useEffect(() => {
    const src = stempelSekolahOriginal || stempelSekolah;
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      const w = img.width;
      const h = img.height;
      setStempelResolutionText(`${w} × ${h} px`);
      
      if (w >= 1500 && h >= 1500) {
        setStempelQualityLevel('sangat_baik');
        setStempelQualityRecommendation('🟢 Sangat Baik: Resolusi sangat tinggi. Sangat tajam untuk cetak dokumen A4/F4 dan ekspor PDF.');
      } else if (w >= 1000 && h >= 1000) {
        setStempelQualityLevel('baik');
        setStempelQualityRecommendation('🟡 Baik: Resolusi memenuhi standar cetak tajam.');
      } else if (w >= 600 && h >= 600) {
        setStempelQualityLevel('cukup');
        setStempelQualityRecommendation('🟠 Cukup: Kualitas sedang. Disarankan memindai ulang dengan resolusi minimal 1000×1000 px agar lebih profesional.');
      } else {
        setStempelQualityLevel('kurang');
        setStempelQualityRecommendation('🔴 Kurang: Resolusi terlalu rendah. Gambar stempel akan terlihat pecah atau buram saat dicetak.');
      }
    };
    img.src = src;
  }, [stempelSekolahOriginal, stempelSekolah]);

  // Effect to apply filters in real-time as sliders are dragged (debounced)
  React.useEffect(() => {
    if (!stempelSekolahOriginal) return;

    const delayDebounce = setTimeout(() => {
      applyFilters(
        stempelSekolahOriginal,
        stempelKetajaman,
        stempelKontras,
        stempelKecerahan,
        stempelSaturasi,
        stempelThreshold,
        (processed) => {
          setStempelSekolah(processed);
        }
      );
    }, 150); // buttery-smooth 150ms debounce while scrubbing sliders

    return () => clearTimeout(delayDebounce);
  }, [stempelSekolahOriginal, stempelKetajaman, stempelKontras, stempelKecerahan, stempelSaturasi, stempelThreshold]);

  const handleSubmitSetting = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSetting({
      ...setting,
      appName: appName.trim(),
      namaSekolah: namaSekolah.trim(),
      alamat: alamat.trim(),
      namaGuru: namaGuru.trim(),
      nipGuru: nipGuru.trim(),
      namaKepsek: namaKepsek.trim(),
      nipKepsek: nipKepsek.trim(),
      kelasWali: kelasWali.trim(),
      temaWarna,
      tempatTtd: tempatTtd.trim(),
      tahunPelajaran: tahunPelajaran.trim(),
      themeMode,
    });
    setSettingNotification('Pengaturan identitas sekolah & guru berhasil disimpan!');
    setTimeout(() => setSettingNotification(null), 3000);
  };

  const handleSubmitTtdStempel = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSetting({
      ...setting,
      appName: appName.trim(),
      namaSekolah: namaSekolah.trim(),
      alamat: alamat.trim(),
      namaGuru: namaGuru.trim(),
      nipGuru: nipGuru.trim(),
      namaKepsek: kepsekNama.trim(),
      nipKepsek: kepsekNip.trim(),
      kelasWali: kelasWali.trim(),
      temaWarna,
      tempatTtd: tempatTtd.trim(),
      tahunPelajaran: tahunPelajaran.trim(),
      themeMode,
      ttdKepsek,
      stempelSekolah,
      ttdPosisi,
      stempelPosisi,
      ttdUkur,
      stempelUkur,
      stempelTransparansi,
      kepsekGelar: kepsekGelar.trim(),
      kepsekJabatan: kepsekJabatan.trim(),
      stempelSekolahOriginal,
      stempelKetajaman,
      stempelKontras,
      stempelKecerahan,
      stempelSaturasi,
      stempelThreshold,
      stempelOffsetX,
      stempelOffsetY,
      stempelRotasi,
      ttdGuru,
      ttdGuruUkur,
    });
    setSettingNotification('Tanda tangan kepala sekolah & stempel resmi sekolah berhasil diperbarui!');
    setTimeout(() => setSettingNotification(null), 3000);
  };

  const getFormattedTimestamp = () => {
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const yyyy = now.getFullYear();
    const mm = pad(now.getMonth() + 1);
    const dd = pad(now.getDate());
    const hh = pad(now.getHours());
    const min = pad(now.getMinutes());
    const ss = pad(now.getSeconds());
    return `${yyyy}-${mm}-${dd}_${hh}-${min}-${ss}`;
  };

  const getReadableDateTime = (isoString?: string) => {
    const date = isoString ? new Date(isoString) : new Date();
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }) + ' WIB';
  };

  const downloadBackupFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBackupSekarang = async () => {
    setIsGeneratingBackup(true);
    setBackupNotification(null);
    
    // Asynchronous non-blocking background simulation (1.2 seconds)
    await new Promise((resolve) => setTimeout(resolve, 1200));

    try {
      const timestamp = getFormattedTimestamp();
      const fileName = `backup_database_${timestamp}.json`;
      const sizeBytes = JSON.stringify(fullData).length;
      const sizeStr = (sizeBytes / 1024).toFixed(2) + ' KB';
      
      const newBackupItem = {
        id: 'backup_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        namaFile: fileName,
        ukuranFile: sizeStr,
        tanggalBackup: new Date().toISOString(),
        dibuatOleh: currentUser?.nama || currentUser?.username || 'Sistem',
        jenisBackup: 'Manual' as const,
        status: 'Berhasil' as const,
        backupData: JSON.stringify(fullData)
      };

      const updatedHistory = [newBackupItem, ...(fullData.backupHistory || [])];
      
      // Log backup to activityLogs
      const newLog = {
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        timestamp: new Date().toISOString(),
        username: currentUser?.username || 'user',
        role: currentUser?.role || 'user',
        action: 'BACKUP_DB',
        details: `Membuat backup database manual: ${fileName} (${sizeStr})`,
        ipAddress: '127.0.0.1'
      };

      const updatedData: AppData = {
        ...fullData,
        backupHistory: updatedHistory,
        activityLogs: [newLog, ...(fullData.activityLogs || [])]
      };

      onSaveFullData(updatedData);

      setBackupNotification({
        type: 'success',
        message: 'Database berhasil dicadangkan!',
        fileName: fileName,
        size: sizeStr,
        time: getReadableDateTime()
      });

      // Automatically trigger file download
      downloadBackupFile(fileName, JSON.stringify(fullData, null, 2));
    } catch (err: any) {
      setBackupNotification({
        type: 'error',
        message: 'Gagal membuat backup database.',
        details: err.message || ''
      });
    } finally {
      setIsGeneratingBackup(false);
    }
  };

  const handleDownloadLatest = () => {
    const history = fullData.backupHistory || [];
    if (history.length === 0) {
      // If history is empty, fallback to downloading current state
      const timestamp = getFormattedTimestamp();
      downloadBackupFile(`backup_database_${timestamp}.json`, JSON.stringify(fullData, null, 2));
      return;
    }
    // Find the latest manual/automatic backup
    const latest = history[0]; // Chronologically first
    downloadBackupFile(latest.namaFile, latest.backupData || JSON.stringify(fullData));
  };

  const handleRestoreDatabase = async () => {
    if (!uploadedFile) return;

    const proceed = confirm(
      "Restore akan menggantikan seluruh data database saat ini dengan data dari file backup. Proses ini tidak dapat dibatalkan. Apakah Anda yakin ingin melanjutkan?"
    );
    if (!proceed) return;

    setIsRestoring(true);
    setRestoreProgress(10);
    setRestoreNotification(null);

    try {
      // Validate size (max 100MB)
      if (uploadedFile.size > 100 * 1024 * 1024) {
        throw new Error('Ukuran file terlalu besar. Maksimum ukuran file yang diperbolehkan adalah 100 MB.');
      }

      // Validate extension
      const ext = uploadedFile.name.split('.').pop()?.toLowerCase();
      if (ext !== 'json' && ext !== 'sql' && ext !== 'zip') {
        throw new Error('Format file tidak didukung. File backup harus berformat .json, .sql, atau .zip.');
      }

      setRestoreProgress(30);
      const fileContent = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = () => reject(new Error('Gagal membaca file dari komputer.'));
        reader.readAsText(uploadedFile);
      });

      setRestoreProgress(55);
      await new Promise((resolve) => setTimeout(resolve, 500));

      let restoredData: AppData;

      if (ext === 'json') {
        try {
          restoredData = JSON.parse(fileContent) as AppData;
        } catch (e) {
          throw new Error('Isi file JSON rusak atau tidak dapat di-parse.');
        }
      } else {
        // If they upload .sql or .zip we explain that JSON compatibility is needed
        throw new Error('Aplikasi saat ini menggunakan struktur database berbasis JSON (.json). Untuk file .sql atau .zip, pastikan berkas tersebut diekstrak atau dikonversi terlebih dahulu ke format data aplikasi .json yang valid.');
      }

      // Check key properties
      if (!restoredData.siswa || !restoredData.setting) {
        throw new Error('Database tidak valid. File backup harus mengandung sekurang-kurangnya data siswa dan pengaturan sekolah.');
      }

      setRestoreProgress(80);
      await new Promise((resolve) => setTimeout(resolve, 400));

      // Make a temporary automatic backup of current state
      const tempTimestamp = getFormattedTimestamp();
      const tempFileName = `temp_backup_before_restore_${tempTimestamp}.json`;
      const tempSizeStr = (JSON.stringify(fullData).length / 1024).toFixed(2) + ' KB';
      
      const tempBackupItem = {
        id: 'backup_temp_' + Date.now(),
        namaFile: tempFileName,
        ukuranFile: tempSizeStr,
        tanggalBackup: new Date().toISOString(),
        dibuatOleh: 'Sistem (Otomatis)',
        jenisBackup: 'Otomatis' as const,
        status: 'Berhasil' as const,
        backupData: JSON.stringify(fullData)
      };

      // Merge and deduplicate backup histories
      const mergedHistory = [
        tempBackupItem,
        ...(restoredData.backupHistory || []),
        ...(fullData.backupHistory || [])
      ].filter((item, index, self) => self.findIndex(t => t.id === item.id) === index);

      // Create restore log entry
      const restoreLog = {
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        timestamp: new Date().toISOString(),
        username: currentUser?.username || 'user',
        role: currentUser?.role || 'user',
        action: 'RESTORE_DB',
        details: `Berhasil memulihkan database sistem dari berkas: ${uploadedFile.name}. Backup sementara dibuat: ${tempFileName}.`,
        ipAddress: '127.0.0.1'
      };

      const finalRestoredData: AppData = {
        ...restoredData,
        backupHistory: mergedHistory,
        activityLogs: [restoreLog, ...(restoredData.activityLogs || fullData.activityLogs || [])]
      };

      setRestoreProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 300));

      onImportFullData(finalRestoredData);
      setRestoreNotification({
        type: 'success',
        message: 'Database berhasil dipulihkan!',
        details: `Sistem mendeteksi ${finalRestoredData.siswa?.length || 0} data siswa, ${finalRestoredData.nilai?.length || 0} data nilai, dan ${finalRestoredData.absensi?.length || 0} catatan absensi berhasil dimuat hulu ke hilir.`
      });
      setUploadedFile(null);
    } catch (err: any) {
      setRestoreNotification({
        type: 'error',
        message: 'Gagal memulihkan database.',
        details: err.message || 'Terjadi kesalahan tidak dikenal saat memproses berkas backup.'
      });
    } finally {
      setIsRestoring(false);
      setRestoreProgress(0);
    }
  };

  const handleRestoreFromHistory = async (item: any) => {
    const proceed = confirm(
      `Apakah Anda yakin ingin memulihkan database sistem ke kondisi pada tanggal ${getReadableDateTime(item.tanggalBackup)}? Seluruh data saat ini akan digantikan.`
    );
    if (!proceed) return;

    setIsRestoring(true);
    setRestoreProgress(20);
    setRestoreNotification(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      const restoredData = JSON.parse(item.backupData) as AppData;
      if (!restoredData.siswa || !restoredData.setting) {
        throw new Error('Data backup di riwayat tidak valid atau rusak.');
      }

      setRestoreProgress(60);
      // Create a temporary backup of current state BEFORE restoring
      const tempTimestamp = getFormattedTimestamp();
      const tempFileName = `temp_backup_before_restore_${tempTimestamp}.json`;
      const tempSizeStr = (JSON.stringify(fullData).length / 1024).toFixed(2) + ' KB';
      
      const tempBackupItem = {
        id: 'backup_temp_' + Date.now(),
        namaFile: tempFileName,
        ukuranFile: tempSizeStr,
        tanggalBackup: new Date().toISOString(),
        dibuatOleh: 'Sistem (Otomatis)',
        jenisBackup: 'Otomatis' as const,
        status: 'Berhasil' as const,
        backupData: JSON.stringify(fullData)
      };

      const mergedHistory = [
        tempBackupItem,
        ...(restoredData.backupHistory || []),
        ...(fullData.backupHistory || [])
      ].filter((item, index, self) => self.findIndex(t => t.id === item.id) === index);

      const restoreLog = {
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        timestamp: new Date().toISOString(),
        username: currentUser?.username || 'user',
        role: currentUser?.role || 'user',
        action: 'RESTORE_DB',
        details: `Berhasil memulihkan database sistem dari riwayat backup: ${item.namaFile}.`,
        ipAddress: '127.0.0.1'
      };

      const finalRestoredData: AppData = {
        ...restoredData,
        backupHistory: mergedHistory,
        activityLogs: [restoreLog, ...(restoredData.activityLogs || fullData.activityLogs || [])]
      };

      setRestoreProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 400));

      onImportFullData(finalRestoredData);
      setRestoreNotification({
        type: 'success',
        message: 'Database berhasil dipulihkan dari riwayat backup!',
        details: `Kondisi database dikembalikan ke tanggal ${getReadableDateTime(item.tanggalBackup)}.`
      });
    } catch (err: any) {
      setRestoreNotification({
        type: 'error',
        message: 'Gagal memulihkan database dari riwayat.',
        details: err.message || 'Terjadi kesalahan tidak dikenal.'
      });
    } finally {
      setIsRestoring(false);
      setRestoreProgress(0);
    }
  };

  const handleDeleteBackupFromHistory = (itemId: string) => {
    const item = (fullData.backupHistory || []).find((h) => h.id === itemId);
    if (!item) return;

    const proceed = confirm(`Apakah Anda yakin ingin menghapus berkas backup "${item.namaFile}" dari riwayat? Tindakan ini permanen.`);
    if (!proceed) return;

    try {
      const updatedHistory = (fullData.backupHistory || []).filter((h) => h.id !== itemId);
      
      const newLog = {
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        timestamp: new Date().toISOString(),
        username: currentUser?.username || 'user',
        role: currentUser?.role || 'user',
        action: 'DELETE_BACKUP',
        details: `Menghapus berkas backup dari riwayat: ${item.namaFile}`,
        ipAddress: '127.0.0.1'
      };

      const updatedData: AppData = {
        ...fullData,
        backupHistory: updatedHistory,
        activityLogs: [newLog, ...(fullData.activityLogs || [])]
      };

      onSaveFullData(updatedData);
      alert('Berkas backup berhasil dihapus dari riwayat.');
    } catch (err: any) {
      alert('Gagal menghapus berkas backup: ' + err.message);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const handleDatabaseReset = () => {
    if (confirm('PERINGATAN: Ini akan menghapus seluruh data siswa, nilai, presensi, jurnal, dll, dan mengembalikannya ke setelan bawaan pabrik (Default SDN 1 Moyoketen). Lanjutkan?')) {
      onResetFullData();
      alert('Aplikasi berhasil di-reset ke setelan awal!');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-6 bg-emerald-600 rounded-full inline-block"></span>
            <span>Pengaturan Sistem</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Konfigurasi identitas guru, wali kelas, pengguna, cadangan database, serta tanda tangan &amp; stempel sekolah.
          </p>
        </div>

        {/* Mode badge for security */}
        <div className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 self-start md:self-auto ${
          isAdmin 
            ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
            : 'bg-amber-50 border-amber-100 text-amber-800'
        }`}>
          <div className={`w-2 h-2 rounded-full ${isAdmin ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
          <span>Mode: {isAdmin ? 'Administrator (Akses Penuh)' : 'Guru / Wali Kelas (Akses Lihat)'}</span>
        </div>
      </div>

      {/* Tab Menu - school-themed emerald borders */}
      <div className="flex flex-wrap border-b border-gray-200 gap-1 md:gap-0">
        <button
          onClick={() => setActiveSettingTab('identitas')}
          className={`px-5 py-3 border-b-2 font-bold text-sm flex items-center gap-2 transition-all cursor-pointer ${
            activeSettingTab === 'identitas'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/10'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <Sliders className="w-4 h-4 text-emerald-600" />
          <span>Profil Sekolah</span>
        </button>
        <button
          onClick={() => setActiveSettingTab('ttdstempel')}
          className={`px-5 py-3 border-b-2 font-bold text-sm flex items-center gap-2 transition-all cursor-pointer ${
            activeSettingTab === 'ttdstempel'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/10'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <ImageIcon className="w-4 h-4 text-emerald-600" />
          <span>Tanda Tangan &amp; Stempel</span>
        </button>
        <button
          onClick={() => setActiveSettingTab('database')}
          className={`px-5 py-3 border-b-2 font-bold text-sm flex items-center gap-2 transition-all cursor-pointer ${
            activeSettingTab === 'database'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/10'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <Database className="w-4 h-4 text-emerald-600" />
          <span>Backup &amp; Restore Database</span>
        </button>
      </div>

      {activeSettingTab === 'identitas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
          
          {/* Left Side: General Profile Setting */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100">
                Identitas Sekolah &amp; Wali Kelas
              </h3>

              {settingNotification && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs rounded-xl animate-in slide-in-from-top-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span className="font-semibold">{settingNotification}</span>
                </div>
              )}

              <form onSubmit={handleSubmitSetting} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Aplikasi</label>
                    <input
                      type="text"
                      value={appName}
                      onChange={(e) => setAppName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Sekolah</label>
                    <input
                      type="text"
                      value={namaSekolah}
                      onChange={(e) => setNamaSekolah(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 font-bold"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Alamat Sekolah</label>
                    <input
                      type="text"
                      value={alamat}
                      onChange={(e) => setAlamat(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Lengkap Guru</label>
                    <input
                      type="text"
                      value={namaGuru}
                      onChange={(e) => setNamaGuru(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">NIP Guru</label>
                    <input
                      type="text"
                      value={nipGuru}
                      onChange={(e) => setNipGuru(e.target.value)}
                      placeholder="Masukkan NIP Guru"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Kepala Sekolah</label>
                    <input
                      type="text"
                      value={namaKepsek}
                      onChange={(e) => setNamaKepsek(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">NIP Kepala Sekolah</label>
                    <input
                      type="text"
                      value={nipKepsek}
                      onChange={(e) => setNipKepsek(e.target.value)}
                      placeholder="Masukkan NIP Kepsek"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kelas yang Diampu (Wali Kelas)</label>
                    <input
                      type="text"
                      value={kelasWali}
                      onChange={(e) => setKelasWali(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 font-bold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tahun Pelajaran</label>
                    <input
                      type="text"
                      value={tahunPelajaran}
                      onChange={(e) => setTahunPelajaran(e.target.value)}
                      placeholder="Contoh: 2026/2027"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none text-sm text-gray-900 font-bold"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t border-gray-100">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Pengaturan</span>
                  </button>
                </div>
              </form>
            </div>

          </div>

          {/* Right Side: Quick Instructions & Info */}
          <div className="space-y-6">
            {/* Quick instructions block */}
            <div className="bg-slate-900 text-slate-300 p-6 rounded-2xl space-y-3 border border-slate-800 leading-relaxed text-xs">
              <div className="flex items-center gap-2 text-white pb-2 border-b border-slate-800">
                <HelpCircle className="w-4 h-4 text-blue-400" />
                <strong className="text-white uppercase tracking-wider text-[10px]">Panduan Backup</strong>
              </div>
              <p>
                1. **Mengapa perlu backup?** Data Anda disimpan di memori lokal peramban (LocalStorage) laptop Anda. Jika Anda membersihkan riwayat penelusuran (clear cache), data bisa terhapus.
              </p>
              <p>
                2. **Rekomendasi:** Lakukan unduh backup seminggu sekali untuk menyimpan data penting Anda dengan aman dalam format berkas berkode `.json`.
              </p>
              <p>
                3. **Multi-device:** Anda juga bisa memindahkan database berkas `.json` ini ke komputer atau laptop lain dengan mengunggahnya melalui tombol pemulihan.
              </p>
            </div>
          </div>
        </div>
      )}





      {activeSettingTab === 'database' && (() => {
        // Compute database stats dynamically
        const dbSizeBytes = JSON.stringify(fullData).length;
        const dbSizeStr = (dbSizeBytes / 1024).toFixed(2) + ' KB';
        
        const tableKeys = ['siswa', 'mapel', 'jadwal', 'absensi', 'nilai', 'jurnal', 'tugas', 'catatan', 'piket', 'refleksi', 'inventaris', 'tabungan', 'usersList'];
        let tableCount = 0;
        tableKeys.forEach(k => {
          if (Array.isArray((fullData as any)[k])) tableCount++;
        });
        if (tableCount === 0) tableCount = 13; // Fallback to 13 standard school tables

        const historyList = fullData.backupHistory || [];
        const latestBackupDate = historyList.length > 0 ? getReadableDateTime(historyList[0].tanggalBackup) : 'Belum Pernah';

        // Filter and Paginate History list
        const filteredHistory = historyList.filter(item => {
          const matchesSearch = 
            item.namaFile.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.dibuatOleh.toLowerCase().includes(searchQuery.toLowerCase());
          
          if (!matchesSearch) return false;
          
          if (filterStartDate) {
            const itemTime = new Date(item.tanggalBackup).getTime();
            const startTime = new Date(filterStartDate).setHours(0,0,0,0);
            if (itemTime < startTime) return false;
          }
          if (filterEndDate) {
            const itemTime = new Date(item.tanggalBackup).getTime();
            const endTime = new Date(filterEndDate).setHours(23,59,59,999);
            if (itemTime > endTime) return false;
          }
          return true;
        });

        const itemsPerPage = 5;
        const totalPages = Math.ceil(filteredHistory.length / itemsPerPage) || 1;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const paginatedHistory = filteredHistory.slice(startIndex, startIndex + itemsPerPage);

        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header Description */}
            <div className="bg-emerald-50 border border-emerald-100 p-4.5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-emerald-600 animate-pulse" />
                  Pusat Cadangan & Pemulihan Data Sekolah
                </h3>
                <p className="text-xs text-emerald-700/90 leading-relaxed max-w-3xl">
                  Sistem pencadangan otomatis dan manual untuk mengamankan seluruh informasi SDN 1 Moyoketen. Baik Administrator maupun Guru/User dapat mengunduh dan memulihkan kondisi database secara aman dan langsung.
                </p>
              </div>
              <button
                onClick={handleDatabaseReset}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shrink-0 self-start md:self-auto cursor-pointer"
                title="Mengosongkan database ke setelan bawaan"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Database</span>
              </button>
            </div>

            {/* Top Cards Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Left Column: Database Stats & Quick Backup */}
              <div className="space-y-6">
                
                {/* CARD 1: Informasi Database */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/50 rounded-full blur-2xl -mr-6 -mt-6"></div>
                  
                  <div className="flex items-center justify-between pb-3 border-b border-gray-50">
                    <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-emerald-600" />
                      <span>Informasi Database</span>
                    </h3>
                    <div className="flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                      <span>Aktif</span>
                    </div>
                  </div>

                  <div className="space-y-3.5 text-xs">
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500">Nama Database</span>
                      <span className="font-mono font-bold text-slate-800 bg-slate-50 px-2 py-0.5 rounded-md">db.json (Server-side)</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500">Ukuran Saat Ini</span>
                      <span className="font-bold text-gray-900">{dbSizeStr}</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500">Jumlah Tabel Aktif</span>
                      <span className="font-bold text-gray-900 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">{tableCount} Tabel</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                      <span className="text-gray-500 text-right">Backup Terakhir</span>
                      <span className="font-semibold text-gray-800 text-right max-w-[160px] truncate" title={latestBackupDate}>
                        {latestBackupDate}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1.5">
                      <span className="text-gray-500">Sistem Penyimpanan</span>
                      <span className="text-gray-400 italic">Durable Cloud Persistence</span>
                    </div>
                  </div>
                </div>

                {/* CARD 2: Backup Actions */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-3 border-b border-gray-50">
                    <Download className="w-4 h-4 text-emerald-600" />
                    <span>Pencadangan Instan</span>
                  </h3>
                  
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Menekan tombol di bawah akan mengekstrak seluruh data siswa, absensi, nilai, tabungan, jurnal, and config sekolah secara real-time ke memori sementara dan langsung memicu unduhan berkas.
                  </p>

                  <div className="space-y-2.5 pt-2">
                    <button
                      onClick={handleBackupSekarang}
                      disabled={isGeneratingBackup}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow-xs"
                    >
                      {isGeneratingBackup ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Mencadangkan data...</span>
                        </>
                      ) : (
                        <>
                          <Database className="w-4 h-4" />
                          <span>Backup Sekarang</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleDownloadLatest}
                      className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Backup Terbaru</span>
                    </button>

                    <button
                      onClick={() => {
                        const el = document.getElementById('riwayat-backup-section');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full py-2.5 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer border border-gray-200"
                    >
                      <History className="w-4 h-4 text-gray-500" />
                      <span>Lihat Riwayat Backup ({historyList.length})</span>
                    </button>
                  </div>

                  {/* Backup notification */}
                  {backupNotification && (
                    <div className={`p-4 rounded-xl text-xs space-y-2 border animate-in slide-in-from-top-1 ${
                      backupNotification.type === 'success' 
                        ? 'bg-emerald-50/75 border-emerald-150 text-emerald-800' 
                        : 'bg-rose-50/75 border-rose-150 text-rose-800'
                    }`}>
                      <div className="flex items-start gap-2">
                        {backupNotification.type === 'success' ? (
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1">
                          <p className="font-bold">{backupNotification.message}</p>
                          {backupNotification.fileName && (
                            <div className="font-mono text-[10px] space-y-0.5 opacity-90 leading-tight">
                              <div>Berkas: {backupNotification.fileName}</div>
                              <div>Ukuran: {backupNotification.size}</div>
                              <div>Waktu: {backupNotification.time}</div>
                            </div>
                          )}
                          {backupNotification.details && <p className="text-[11px] leading-relaxed">{backupNotification.details}</p>}
                        </div>
                      </div>
                      {backupNotification.type === 'success' && (
                        <button
                          onClick={handleDownloadLatest}
                          className="mt-2 text-[10px] px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>Unduh (.json)</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column (2 spans): Restore Management */}
              <div className="xl:col-span-2 space-y-6">
                
                {/* CARD 3: Restore Database Area */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-3 border-b border-gray-50">
                    <Upload className="w-4 h-4 text-emerald-600" />
                    <span>Pemulihan Database</span>
                  </h3>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Sistem mendukung pemulihan database dari format <strong>.json</strong> (rekomendasi data penuh), <strong>.sql</strong>, atau <strong>.zip</strong>. Unggah berkas cadangan Anda di bawah ini. Sebelum pemulihan diterapkan, sistem akan membuat <strong>backup otomatis sementara</strong> untuk mengantisipasi kegagalan.
                  </p>

                  {/* Drag and Drop Area */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-6.5 text-center flex flex-col items-center justify-center gap-3 transition-all ${
                      dragOver 
                        ? 'border-emerald-600 bg-emerald-50/30' 
                        : uploadedFile 
                          ? 'border-emerald-500 bg-emerald-50/5' 
                          : 'border-gray-200 hover:border-gray-350 hover:bg-gray-50/20'
                    }`}
                  >
                    <div className={`p-3.5 rounded-full ${uploadedFile ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-50 text-gray-400'}`}>
                      <Upload className={`w-6 h-6 ${isRestoring ? 'animate-bounce' : ''}`} />
                    </div>

                    {!uploadedFile ? (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-gray-700">Tarik dan lepas file backup di sini</p>
                        <p className="text-[10px] text-gray-400">atau klik tombol di bawah untuk memilih file (Maks. 100 MB)</p>
                        
                        <label className="mt-3 inline-flex px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg items-center gap-1.5 cursor-pointer transition-all">
                          <span>Pilih File</span>
                          <input
                            type="file"
                            accept=".json,.sql,.zip"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) setUploadedFile(file);
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-emerald-800 font-mono truncate max-w-sm sm:max-w-md">{uploadedFile.name}</p>
                          <p className="text-[10px] text-gray-400">
                            Ukuran file: {uploadedFile.size > 1024 * 1024 
                              ? `${(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB` 
                              : `${(uploadedFile.size / 1024).toFixed(2)} KB`}
                          </p>
                        </div>
                        
                        <div className="flex items-center justify-center gap-2 pt-1">
                          <button
                            onClick={handleRestoreDatabase}
                            disabled={isRestoring}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Mulai Restore Database</span>
                          </button>
                          
                          <button
                            onClick={() => setUploadedFile(null)}
                            disabled={isRestoring}
                            className="px-3.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-700 border border-gray-200 text-xs font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Batal</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Restoring progress */}
                  {isRestoring && (
                    <div className="space-y-2 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                      <div className="flex justify-between items-center text-xs font-bold text-emerald-800">
                        <span className="flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                          {restoreProgress < 30 ? 'Memverifikasi file...' : restoreProgress < 60 ? 'Mengekstrak tabel...' : restoreProgress < 90 ? 'Sinkronisasi server...' : 'Hampir Selesai!'}
                        </span>
                        <span>{restoreProgress}%</span>
                      </div>
                      <div className="w-full bg-emerald-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-600 h-full transition-all duration-300" 
                          style={{ width: `${restoreProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* Restore notification */}
                  {restoreNotification && (
                    <div className={`p-4 rounded-xl text-xs space-y-1 border animate-in slide-in-from-top-1 ${
                      restoreNotification.type === 'success' 
                        ? 'bg-emerald-50 border-emerald-150 text-emerald-800' 
                        : 'bg-rose-50 border-rose-150 text-rose-800'
                    }`}>
                      <div className="flex items-start gap-2">
                        {restoreNotification.type === 'success' ? (
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="font-bold">{restoreNotification.message}</p>
                          {restoreNotification.details && <p className="text-[11px] leading-relaxed mt-1 opacity-90">{restoreNotification.details}</p>}
                        </div>
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </div>

            {/* Bottom Card: Riwayat Backup */}
            <div id="riwayat-backup-section" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-50">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <History className="w-4 h-4 text-emerald-600" />
                    <span>Daftar Riwayat Backup Database</span>
                  </h3>
                  <p className="text-[11px] text-gray-400">Total riwayat tersimpan: {filteredHistory.length} berkas</p>
                </div>
                
                {/* Search & Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Cari file/pembuat..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 text-xs rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white w-full sm:w-44 transition-all"
                    />
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-gray-500 bg-gray-50 border border-gray-200 px-2 py-1 rounded-xl">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <input
                      type="date"
                      value={filterStartDate}
                      onChange={(e) => {
                        setFilterStartDate(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-[11px] text-gray-600 cursor-pointer"
                      title="Tanggal Mulai"
                    />
                    <span className="px-0.5 text-gray-400">s/d</span>
                    <input
                      type="date"
                      value={filterEndDate}
                      onChange={(e) => {
                        setFilterEndDate(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-[11px] text-gray-600 cursor-pointer"
                      title="Tanggal Akhir"
                    />
                    {(filterStartDate || filterEndDate) && (
                      <button
                        onClick={() => {
                          setFilterStartDate('');
                          setFilterEndDate('');
                          setCurrentPage(1);
                        }}
                        className="ml-1 text-rose-500 hover:text-rose-700 font-bold hover:scale-115 transition-all text-[11px]"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* History Table */}
              {paginatedHistory.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-gray-150 rounded-xl space-y-2">
                  <p className="text-xs text-gray-500 font-medium">Tidak ada data riwayat pencadangan ditemukan.</p>
                  <p className="text-[10px] text-gray-400">Silakan tekan tombol "Backup Sekarang" untuk membuat titik pengamanan baru.</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-gray-100 rounded-xl">
                  <table className="min-w-full divide-y divide-gray-100 text-xs">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left font-bold text-gray-500 uppercase tracking-wider">Berkas &amp; Tanggal</th>
                        <th className="px-4 py-3 text-left font-bold text-gray-500 uppercase tracking-wider">Ukuran &amp; Pembuat</th>
                        <th className="px-4 py-3 text-left font-bold text-gray-500 uppercase tracking-wider">Tipe &amp; Status</th>
                        <th className="px-4 py-3 text-right font-bold text-gray-500 uppercase tracking-wider">Aksi Pengamanan</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {paginatedHistory.map((item, index) => {
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-3.5 space-y-1">
                              <div className="font-mono font-bold text-slate-800 break-all">{item.namaFile}</div>
                              <div className="flex items-center gap-1 text-[10px] text-gray-400">
                                <Clock className="w-3 h-3 text-gray-300" />
                                <span>{getReadableDateTime(item.tanggalBackup)}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 space-y-1">
                              <div className="font-bold text-gray-700">{item.ukuranFile}</div>
                              <div className="flex items-center gap-1 text-[10px] text-gray-400">
                                <User className="w-3 h-3 text-gray-300" />
                                <span>{item.dibuatOleh}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 space-y-1.5">
                              <div>
                                {item.jenisBackup === 'Otomatis' ? (
                                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[9px] font-bold rounded-md uppercase tracking-wider border border-blue-100">
                                    Otomatis
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[9px] font-bold rounded-md uppercase tracking-wider border border-slate-200">
                                    Manual
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                <span className="text-[10px] font-semibold text-emerald-800">Berhasil</span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => downloadBackupFile(item.namaFile, item.backupData || JSON.stringify(fullData))}
                                  className="p-1.5 hover:bg-slate-100 hover:text-slate-900 text-slate-500 rounded-lg transition-all cursor-pointer"
                                  title="Download Berkas Backup"
                                >
                                  <Download className="w-4 h-4" />
                                </button>
                                
                                <button
                                  onClick={() => handleRestoreFromHistory(item)}
                                  className="p-1.5 hover:bg-emerald-50 hover:text-emerald-700 text-slate-500 rounded-lg transition-all cursor-pointer"
                                  title="Kembalikan Database ke Titik Ini"
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() => handleDeleteBackupFromHistory(item.id)}
                                  className="p-1.5 hover:bg-rose-50 hover:text-rose-600 text-slate-400 rounded-lg transition-all cursor-pointer"
                                  title="Hapus Berkas dari Riwayat"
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
                </div>
              )}

              {/* Pagination Footer */}
              {filteredHistory.length > itemsPerPage && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 text-[11px] text-gray-500 border-t border-gray-50 leading-none">
                  <div>
                    Menampilkan <span className="font-bold text-gray-800">{startIndex + 1}</span> - <span className="font-bold text-gray-800">{Math.min(startIndex + itemsPerPage, filteredHistory.length)}</span> dari <span className="font-bold text-gray-800">{filteredHistory.length}</span> backup
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-auto">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-gray-50 border border-gray-200 rounded-lg transition-all font-bold cursor-pointer"
                    >
                      Sebelumnya
                    </button>
                    
                    <span className="px-3">Halaman <strong>{currentPage}</strong> dari <strong>{totalPages}</strong></span>

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-gray-50 border border-gray-200 rounded-lg transition-all font-bold cursor-pointer"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        );
      })()}

      {activeSettingTab === 'ttdstempel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-200">
          
          {/* Left Column: Form Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Notification area */}
            {settingNotification && (
              <div className="flex items-center gap-2.5 p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs font-semibold rounded-2xl shadow-sm animate-in slide-in-from-top-2">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                <span>{settingNotification}</span>
              </div>
            )}

            <form onSubmit={handleSubmitTtdStempel} className="space-y-6">
              
              {/* Card 1: Upload Tanda Tangan */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                    ✍️ Tanda Tangan Kepala Sekolah
                  </h3>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Maks 5 MB &bull; Transparansi Otomatis</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  {/* Drag and Drop Region */}
                  <div 
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (!canEditTtdStempel) return;
                      const file = e.dataTransfer.files?.[0];
                      if (file) processImageFile(file, 'ttd', true);
                    }}
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer flex flex-col items-center justify-center min-h-[140px] transition-all ${
                      !canEditTtdStempel 
                        ? 'bg-gray-50 border-gray-200 cursor-not-allowed'
                        : 'border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50/10'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-emerald-500 mb-2" />
                    <p className="text-xs font-bold text-gray-800">Geser &amp; Letakkan Berkas</p>
                    <p className="text-[10px] text-gray-400 mt-1 mb-2">Mendukung format JPG, PNG, WebP</p>
                    
                    <label className={`px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl items-center cursor-pointer inline-flex gap-1.5 transition-all ${!canEditTtdStempel ? 'opacity-50 pointer-events-none' : ''}`}>
                      <span>Pilih File</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        disabled={!canEditTtdStempel}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) processImageFile(file, 'ttd', true);
                        }}
                        className="hidden" 
                      />
                    </label>
                  </div>

                  {/* Right: Upload Status & Options */}
                  <div className="space-y-3">
                    <div className="p-3 border border-gray-100 rounded-xl bg-gray-50/50 flex flex-col justify-center min-h-[100px]">
                      <div className="text-[10px] text-gray-400 font-extrabold uppercase mb-1.5">Status Unggahan:</div>
                      
                      {ttdUploadStatus === 'uploading' && (
                        <div className="text-xs text-amber-600 font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                          <span>⏳ Sedang mengunggah...</span>
                        </div>
                      )}
                      {ttdUploadStatus === 'failed' && (
                        <div className="text-xs text-rose-600 font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-rose-500" />
                          <span>❌ Upload gagal: {ttdErrorMessage}</span>
                        </div>
                      )}
                      {ttdUploadStatus === 'success' && (
                        <div className="text-xs text-emerald-700 font-extrabold flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>✅ Berhasil diunggah</span>
                        </div>
                      )}
                      {ttdUploadStatus === 'idle' && (
                        <div className="text-xs text-gray-500 font-medium">
                          {ttdKepsek ? '✅ Berhasil diunggah (Tersimpan)' : 'Belum ada file tanda tangan yang diunggah'}
                        </div>
                      )}

                      {ttdKepsek && (
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!canEditTtdStempel}
                            onClick={() => {
                              // Simulate Replace via click
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*';
                              input.onchange = (e: any) => {
                                const file = e.target.files?.[0];
                                if (file) processImageFile(file, 'ttd', true);
                              };
                              input.click();
                            }}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[10px] font-bold rounded-lg transition-all disabled:opacity-50"
                          >
                            Ganti
                          </button>
                          <button
                            type="button"
                            disabled={!canEditTtdStempel}
                            onClick={() => {
                              setTtdKepsek('');
                              setTtdUploadStatus('idle');
                            }}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[10px] font-bold rounded-lg transition-all disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 p-1.5 bg-emerald-50/50 rounded-xl border border-emerald-100/30">
                      <input 
                        type="checkbox" 
                        id="autoRemoveBg" 
                        defaultChecked 
                        disabled 
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5" 
                      />
                      <label htmlFor="autoRemoveBg" className="text-[10px] text-emerald-800 font-extrabold select-none">
                        Otomatis hilangkan background putih (transparan)
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 1B: Upload Tanda Tangan Guru Kelas */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                    ✍️ Tanda Tangan Guru Kelas
                  </h3>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Maks 5 MB &bull; Transparansi Otomatis</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  {/* Drag and Drop Region */}
                  <div 
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (!canEditTtdStempel) return;
                      const file = e.dataTransfer.files?.[0];
                      if (file) processImageFile(file, 'ttd_guru', true);
                    }}
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer flex flex-col items-center justify-center min-h-[140px] transition-all ${
                      !canEditTtdStempel 
                        ? 'bg-gray-50 border-gray-200 cursor-not-allowed'
                        : 'border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50/10'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-emerald-500 mb-2" />
                    <p className="text-xs font-bold text-gray-800">Geser &amp; Letakkan Berkas</p>
                    <p className="text-[10px] text-gray-400 mt-1 mb-2">Mendukung format JPG, PNG, WebP</p>
                    
                    <label className={`px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl items-center cursor-pointer inline-flex gap-1.5 transition-all ${!canEditTtdStempel ? 'opacity-50 pointer-events-none' : ''}`}>
                      <span>Pilih File</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        disabled={!canEditTtdStempel}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) processImageFile(file, 'ttd_guru', true);
                        }}
                        className="hidden" 
                      />
                    </label>
                  </div>

                  {/* Right: Upload Status & Options */}
                  <div className="space-y-3">
                    <div className="p-3 border border-gray-100 rounded-xl bg-gray-50/50 flex flex-col justify-center min-h-[100px]">
                      <div className="text-[10px] text-gray-400 font-extrabold uppercase mb-1.5">Status Unggahan:</div>
                      
                      {ttdGuruUploadStatus === 'uploading' && (
                        <div className="text-xs text-amber-600 font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                          <span>⏳ Sedang mengunggah...</span>
                        </div>
                      )}
                      {ttdGuruUploadStatus === 'failed' && (
                        <div className="text-xs text-rose-600 font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-rose-500" />
                          <span>❌ Upload gagal: {ttdGuruErrorMessage}</span>
                        </div>
                      )}
                      {ttdGuruUploadStatus === 'success' && (
                        <div className="text-xs text-emerald-700 font-extrabold flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>✅ Berhasil diunggah</span>
                        </div>
                      )}
                      {ttdGuruUploadStatus === 'idle' && (
                        <div className="text-xs text-gray-500 font-medium">
                          {ttdGuru ? '✅ Berhasil diunggah (Tersimpan)' : 'Belum ada file tanda tangan yang diunggah'}
                        </div>
                      )}

                      {ttdGuru && (
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!canEditTtdStempel}
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*';
                              input.onchange = (e: any) => {
                                const file = e.target.files?.[0];
                                if (file) processImageFile(file, 'ttd_guru', true);
                              };
                              input.click();
                            }}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[10px] font-bold rounded-lg transition-all disabled:opacity-50"
                          >
                            Ganti
                          </button>
                          <button
                            type="button"
                            disabled={!canEditTtdStempel}
                            onClick={() => {
                              setTtdGuru('');
                              setTtdGuruUploadStatus('idle');
                            }}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[10px] font-bold rounded-lg transition-all disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 p-1.5 bg-emerald-50/50 rounded-xl border border-emerald-100/30">
                      <input 
                        type="checkbox" 
                        id="autoRemoveBgGuru" 
                        defaultChecked 
                        disabled 
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5" 
                      />
                      <label htmlFor="autoRemoveBgGuru" className="text-[10px] text-emerald-800 font-extrabold select-none">
                        Otomatis hilangkan background putih (transparan)
                      </label>
                    </div>
                  </div>
                </div>

                {/* Size Slider for Class Teacher Signature */}
                {ttdGuru && (
                  <div className="space-y-1.5 pt-2 border-t border-gray-50">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-600 uppercase">Lebar Tanda Tangan Guru Kelas</label>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">{ttdGuruUkur} px</span>
                    </div>
                    <input
                      type="range"
                      min="80"
                      max="240"
                      disabled={!canEditTtdStempel}
                      value={ttdGuruUkur}
                      onChange={(e) => setTtdGuruUkur(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* Card 2: Upload Stempel Resmi Sekolah Berkualitas Tinggi */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-50 rounded-xl">
                      <Sparkles className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                        💮 Stempel Resmi Sekolah Berkualitas Tinggi
                      </h3>
                      <p className="text-[11px] text-gray-400 font-medium">Resolusi tinggi &amp; pemrosesan latar belakang otomatis</p>
                    </div>
                  </div>
                  <span className="self-start sm:self-center px-2.5 py-1 bg-emerald-50 border border-emerald-100 rounded-lg text-[10px] text-emerald-800 font-extrabold uppercase">
                    Maks 10 MB &bull; Transparan Otomatis
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column: File Dropzone & Quality Validation (5 cols) */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5 uppercase tracking-wider">
                      <ImageIcon className="w-4 h-4 text-emerald-600" />
                      <span>Berkas Gambar</span>
                    </div>

                    <div 
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (!canEditTtdStempel) return;
                        const file = e.dataTransfer.files?.[0];
                        if (file) processImageFile(file, 'stempel', false);
                      }}
                      className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[180px] transition-all duration-300 ${
                        !canEditTtdStempel 
                          ? 'bg-gray-50 border-gray-200 cursor-not-allowed'
                          : 'border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50/10'
                      }`}
                    >
                      <Upload className="w-9 h-9 text-emerald-500 mb-2.5 animate-bounce" />
                      <p className="text-xs font-bold text-gray-800">Geser &amp; Letakkan Berkas Stempel</p>
                      <p className="text-[10px] text-gray-400 mt-1 mb-3">Mendukung format PNG, JPG, JPEG, WebP</p>
                      
                      <label className={`px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold rounded-xl items-center cursor-pointer inline-flex gap-1.5 transition-all shadow-sm ${!canEditTtdStempel ? 'opacity-50 pointer-events-none' : ''}`}>
                        <span>Pilih Gambar</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          disabled={!canEditTtdStempel}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) processImageFile(file, 'stempel', false);
                          }}
                          className="hidden" 
                        />
                      </label>
                    </div>

                    {/* Upload Status & Verification Metrics */}
                    <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/70 space-y-3.5">
                      <div className="flex items-center justify-between border-b border-gray-200/50 pb-2">
                        <span className="text-[10px] text-gray-400 font-extrabold uppercase">Metrik Verifikasi</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-extrabold ${
                          stempelUploadStatus === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                        }`}>
                          {stempelUploadStatus === 'uploading' ? 'PROSES' : stempelUploadStatus === 'success' ? 'AKTIF' : 'KOSONG'}
                        </span>
                      </div>

                      {stempelUploadStatus === 'uploading' && (
                        <div className="text-xs text-amber-600 font-bold flex items-center gap-1.5 animate-pulse">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
                          <span>⏳ Sedang mengolah &amp; menajamkan stempel...</span>
                        </div>
                      )}

                      {stempelUploadStatus === 'failed' && (
                        <div className="text-xs text-rose-600 font-bold flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                            <span>Resolusi Kurang / Gagal</span>
                          </div>
                          <p className="text-[10px] text-rose-500 font-medium pl-6 leading-relaxed">{stempelErrorMessage}</p>
                        </div>
                      )}

                      {/* Display Image Info and Indicators when available */}
                      {stempelSekolah && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="p-2 bg-white rounded-lg border border-gray-100">
                              <div className="text-[9px] text-gray-400 font-bold uppercase">Dimensi Asli</div>
                              <div className="font-extrabold text-gray-800 mt-0.5">{stempelResolutionText || 'Terdeteksi'}</div>
                            </div>
                            <div className="p-2 bg-white rounded-lg border border-gray-100">
                              <div className="text-[9px] text-gray-400 font-bold uppercase">Format Output</div>
                              <div className="font-extrabold text-emerald-700 mt-0.5">PNG Transparan</div>
                            </div>
                          </div>

                          {/* Quality Indicator Badge */}
                          {stempelQualityLevel && (
                            <div className={`p-2.5 rounded-xl border text-[11px] leading-relaxed font-bold ${
                              stempelQualityLevel === 'sangat_baik' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                              stempelQualityLevel === 'baik' ? 'bg-amber-50 border-amber-200 text-amber-850' :
                              stempelQualityLevel === 'cukup' ? 'bg-orange-50 border-orange-200 text-orange-800' :
                              'bg-rose-50 border-rose-200 text-rose-800'
                            }`}>
                              {stempelQualityRecommendation}
                            </div>
                          )}

                          {/* Quick File Controls */}
                          <div className="flex items-center gap-2 pt-1 border-t border-gray-200/50">
                            <button
                              type="button"
                              disabled={!canEditTtdStempel}
                              onClick={() => {
                                const input = document.createElement('input');
                                input.type = 'file';
                                input.accept = 'image/*';
                                input.onchange = (e: any) => {
                                  const file = e.target.files?.[0];
                                  if (file) processImageFile(file, 'stempel', false);
                                };
                                input.click();
                              }}
                              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-850 text-[10.5px] font-bold rounded-lg transition-all disabled:opacity-50 flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Ganti File</span>
                            </button>
                            <button
                              type="button"
                              disabled={!canEditTtdStempel}
                              onClick={() => {
                                setStempelSekolah('');
                                setStempelSekolahOriginal('');
                                setStempelUploadStatus('idle');
                                setStempelQualityLevel(null);
                                setStempelResolutionText('');
                              }}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[10.5px] font-bold rounded-lg transition-all disabled:opacity-50 flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {!stempelSekolah && stempelUploadStatus === 'idle' && (
                        <div className="text-[11px] text-gray-500 font-medium">
                          Belum ada file stempel yang diunggah. Silakan seret gambar stempel basah sekolah Anda ke kotak unggah di atas.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Comparison Dual-Preview & Live Sliders (7 cols) */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5 uppercase tracking-wider">
                        <Eye className="w-4 h-4 text-emerald-600" />
                        <span>Pratinjau Studio &amp; Perbandingan Interaktif</span>
                      </div>

                      {/* Preview Background Selection & Zoom */}
                      {stempelSekolah && (
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Zoom Selectors */}
                          <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-[10px] font-extrabold">
                            {([100, 200, 400] as const).map((z) => (
                              <button
                                key={z}
                                type="button"
                                onClick={() => setStempelZoom(z)}
                                className={`px-2 py-0.5 rounded transition-all ${
                                  stempelZoom === z ? 'bg-white shadow-xs text-emerald-700' : 'text-gray-500 hover:text-gray-800'
                                }`}
                              >
                                {z}%
                              </button>
                            ))}
                          </div>

                          {/* Simulated Background Buttons */}
                          <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-[10px] font-extrabold">
                            {(['white', 'checker', 'document'] as const).map((bg) => (
                              <button
                                key={bg}
                                type="button"
                                onClick={() => setStempelBgTest(bg)}
                                className={`px-2 py-0.5 rounded transition-all uppercase ${
                                  stempelBgTest === bg ? 'bg-white shadow-xs text-emerald-700' : 'text-gray-500 hover:text-gray-800'
                                }`}
                              >
                                {bg === 'white' ? 'Putih' : bg === 'checker' ? 'Grid' : 'Dokumen'}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Dual Preview Box Container */}
                    <div className="border border-gray-150 rounded-2xl overflow-hidden bg-gray-50">
                      {stempelSekolah ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-gray-100">
                          {/* BEFORE: Original Image */}
                          <div className="p-3 border-r border-gray-100 flex flex-col items-center">
                            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-2">SEBELUM (ASLI)</span>
                            <div className="relative w-full h-[190px] rounded-lg border border-gray-200 bg-white overflow-auto flex items-center justify-center">
                              <img 
                                src={stempelSekolahOriginal || stempelSekolah} 
                                alt="Stempel Asli" 
                                className="max-h-full max-w-full object-contain pointer-events-none transition-all"
                                style={{ transform: `scale(${stempelZoom / 100})` }}
                              />
                            </div>
                          </div>

                          {/* AFTER: Processed Transparent Image with Active Background Test */}
                          <div className="p-3 flex flex-col items-center">
                            <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                              <span>SESUDAH (OLAHAN)</span>
                              <Sparkles className="w-3 h-3" />
                            </span>
                            <div 
                              className={`relative w-full h-[190px] rounded-lg border border-gray-200 overflow-auto flex items-center justify-center transition-all ${
                                stempelBgTest === 'white' ? 'bg-white' :
                                stempelBgTest === 'checker' ? 'bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:12px_12px] bg-white' :
                                'bg-[#fcfbf7] border-amber-100/60 p-4' // administrative document mock paper
                              }`}
                            >
                              {stempelBgTest === 'document' && (
                                <div className="absolute inset-0 p-4 text-[9px] text-gray-300 pointer-events-none select-none font-sans overflow-hidden leading-relaxed opacity-60">
                                  <div className="border-b-2 border-double border-gray-200 pb-1 mb-2 text-center uppercase tracking-wider font-bold">PEMERINTAH KABUPATEN TULUNGAGUNG</div>
                                  <p className="font-bold">KEPUTUSAN KEPALA SEKOLAH</p>
                                  <p>Nomor: 800/142/SDN-1/2026</p>
                                  <p className="mt-1">Menimbang, memutuskan, dan menetapkan kelulusan siswa tahun pelajaran 2026/2027.</p>
                                  <div className="absolute bottom-3 right-3 text-right">
                                    <p>Kepala Sekolah,</p>
                                    <p className="mt-8 font-bold text-gray-400">Dra. SITI RAHAYU, M.Pd.</p>
                                  </div>
                                </div>
                              )}
                              
                              <img 
                                src={stempelSekolah} 
                                alt="Stempel Terproses" 
                                className="max-h-full max-w-full object-contain pointer-events-none transition-all"
                                style={{ transform: `scale(${stempelZoom / 100})` }}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="h-[238px] flex flex-col items-center justify-center text-center p-6 text-gray-400">
                          <Sliders className="w-10 h-10 text-gray-300 mb-2" />
                          <p className="text-xs font-bold text-gray-500">Workspace Kosong</p>
                          <p className="text-[10px] text-gray-400 mt-1 max-w-[280px]">Unggah berkas stempel sekolah terlebih dahulu untuk membuka studio kontrol dan manual tuning.</p>
                        </div>
                      )}

                      {/* Bottom Alert/Notes info inside comparison box */}
                      <div className="bg-emerald-50/40 p-2.5 px-4 text-[10px] text-emerald-800 flex items-start gap-2 border-t border-gray-100">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-relaxed font-semibold">
                          Studio secara otomatis melakukan peningkatan kontras warna asli, pembersihan bercak kertas, penajaman tepi (anti-aliasing), dan transparansi alpha instan.
                        </span>
                      </div>
                    </div>

                    {/* CONTROL CENTER SLIDERS - Advanced Image Tuning */}
                    {stempelSekolah && (
                      <div className="p-4 border border-emerald-100 bg-emerald-50/10 rounded-2xl space-y-4">
                        <div className="text-[11px] font-bold text-emerald-900 flex items-center gap-1.5 uppercase tracking-wider">
                          <Sliders className="w-4 h-4 text-emerald-600" />
                          <span>Panel Penyelarasan Manual (Fine-Tuning)</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3.5">
                          {/* Sharpen (Ketajaman) */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <label className="font-bold text-gray-700">Ketajaman Tepi (Sharpen)</label>
                              <span className="font-mono text-emerald-700 font-extrabold">{stempelKetajaman}%</span>
                            </div>
                            <input 
                              type="range"
                              min="0"
                              max="100"
                              disabled={!canEditTtdStempel}
                              value={stempelKetajaman}
                              onChange={(e) => setStempelKetajaman(Number(e.target.value))}
                              className="w-full accent-emerald-600 cursor-pointer"
                            />
                            <div className="flex justify-between text-[8px] text-gray-400">
                              <span>Halus (Asli)</span>
                              <span>Sangat Tajam (Ultra)</span>
                            </div>
                          </div>

                          {/* Contrast (Kontras) */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <label className="font-bold text-gray-700">Kontras Warna (Contrast)</label>
                              <span className="font-mono text-emerald-700 font-extrabold">{stempelKontras}%</span>
                            </div>
                            <input 
                              type="range"
                              min="0"
                              max="100"
                              disabled={!canEditTtdStempel}
                              value={stempelKontras}
                              onChange={(e) => setStempelKontras(Number(e.target.value))}
                              className="w-full accent-emerald-600 cursor-pointer"
                            />
                            <div className="flex justify-between text-[8px] text-gray-400">
                              <span>Pudar</span>
                              <span>Pekat &amp; Jelas</span>
                            </div>
                          </div>

                          {/* Brightness (Kecerahan) */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <label className="font-bold text-gray-700">Kecerahan Warna (Brightness)</label>
                              <span className="font-mono text-emerald-700 font-extrabold">{stempelKecerahan}%</span>
                            </div>
                            <input 
                              type="range"
                              min="0"
                              max="100"
                              disabled={!canEditTtdStempel}
                              value={stempelKecerahan}
                              onChange={(e) => setStempelKecerahan(Number(e.target.value))}
                              className="w-full accent-emerald-600 cursor-pointer"
                            />
                            <div className="flex justify-between text-[8px] text-gray-400">
                              <span>Gelap</span>
                              <span>Terang (Putih Bersih)</span>
                            </div>
                          </div>

                          {/* Saturation (Saturasi) */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <label className="font-bold text-gray-700">Intensitas Tinta (Saturation)</label>
                              <span className="font-mono text-emerald-700 font-extrabold">{stempelSaturasi}%</span>
                            </div>
                            <input 
                              type="range"
                              min="0"
                              max="100"
                              disabled={!canEditTtdStempel}
                              value={stempelSaturasi}
                              onChange={(e) => setStempelSaturasi(Number(e.target.value))}
                              className="w-full accent-emerald-600 cursor-pointer"
                            />
                            <div className="flex justify-between text-[8px] text-gray-400">
                              <span>Monokrom</span>
                              <span>Vibrant (Tinta Basah)</span>
                            </div>
                          </div>

                          {/* Threshold Transparansi */}
                          <div className="space-y-1 sm:col-span-2">
                            <div className="flex items-center justify-between text-[11px]">
                              <label className="font-bold text-gray-700">Ambang Penghapusan Kertas (Tolerance Threshold)</label>
                              <span className="font-mono text-emerald-700 font-extrabold">{stempelThreshold}</span>
                            </div>
                            <input 
                              type="range"
                              min="50"
                              max="255"
                              disabled={!canEditTtdStempel}
                              value={stempelThreshold}
                              onChange={(e) => setStempelThreshold(Number(e.target.value))}
                              className="w-full accent-emerald-600 cursor-pointer"
                            />
                            <div className="flex justify-between text-[8px] text-gray-400">
                              <span>Minim (Hanya putih pekat dihapus)</span>
                              <span>Ekstrim (Bersihkan bayangan abu-abu hasil scan)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 3: Form Data Penandatangan */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100">
                  📋 Data Pejabat Penandatangan (Kepala Sekolah)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Nama Kepala Sekolah</label>
                    <input
                      type="text"
                      required
                      value={kepsekNama}
                      disabled={!canEditTtdStempel}
                      onChange={(e) => setKepsekNama(e.target.value)}
                      placeholder="Contoh: Dra. SITI RAHAYU"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-gray-900 font-semibold disabled:bg-gray-50 disabled:text-gray-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Gelar (Belakang Nama)</label>
                    <input
                      type="text"
                      value={kepsekGelar}
                      disabled={!canEditTtdStempel}
                      onChange={(e) => setKepsekGelar(e.target.value)}
                      placeholder="Contoh: M.Pd."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-gray-900 disabled:bg-gray-50 disabled:text-gray-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">NIP Kepala Sekolah</label>
                    <input
                      type="text"
                      required
                      value={kepsekNip}
                      disabled={!canEditTtdStempel}
                      onChange={(e) => setKepsekNip(e.target.value)}
                      placeholder="Contoh: 19680514 199303 2 003"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-gray-900 disabled:bg-gray-50 disabled:text-gray-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Jabatan Resmi</label>
                    <input
                      type="text"
                      required
                      value={kepsekJabatan}
                      disabled={!canEditTtdStempel}
                      onChange={(e) => setKepsekJabatan(e.target.value)}
                      placeholder="Contoh: Kepala Sekolah / Plt. Kepala Sekolah"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-gray-900 disabled:bg-gray-50 disabled:text-gray-400"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Tempat Penandatanganan (Kecamatan/Kota)</label>
                    <input
                      type="text"
                      required
                      value={tempatTtd}
                      disabled={!canEditTtdStempel}
                      onChange={(e) => setTempatTtd(e.target.value)}
                      placeholder="Contoh: Tulungagung"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-gray-900 disabled:bg-gray-50 disabled:text-gray-400"
                    />
                  </div>
                </div>
              </div>

              {/* Card 4: Pengaturan Posisi, Ukuran & Opacity */}
              <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-5">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100 flex items-center gap-2">
                  <Sliders className="w-4.5 h-4.5 text-emerald-600" />
                  <span>📏 Posisi, Ukuran, &amp; Transparansi Dokumen</span>
                </h3>

                {/* Grid selectors for position */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Position of Signature Block */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-gray-500 uppercase">Posisi Tanda Tangan (Blok TTD)</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['kiri', 'tengah', 'kanan'] as const).map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          disabled={!canEditTtdStempel}
                          onClick={() => setTtdPosisi(pos)}
                          className={`px-3 py-2 border rounded-xl text-xs font-bold capitalize transition-all ${
                            ttdPosisi === pos
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Position of Stamp */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-gray-500 uppercase">Posisi Stempel Sekolah</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: 'atas_ttd', label: 'Di atas tanda tangan' },
                        { id: 'belakang_ttd', label: 'Di belakang tanda tangan (Overlap)' },
                        { id: 'samping_ttd', label: 'Di samping tanda tangan' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          disabled={!canEditTtdStempel}
                          onClick={() => setStempelPosisi(item.id as any)}
                          className={`px-3 py-2 border rounded-xl text-left text-xs font-bold transition-all flex items-center justify-between ${
                            stempelPosisi === item.id
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          <span>{item.label}</span>
                          {stempelPosisi === item.id && <Check className="w-4 h-4 text-emerald-600" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Size Sliders */}
                <div className="space-y-5 pt-3 border-t border-gray-100">
                  
                  {/* Signature Size */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-600 uppercase">Lebar TTD Kepala Sekolah (Principal Sig. Size)</label>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">{ttdUkur} px</span>
                    </div>
                    <input
                      type="range"
                      min="80"
                      max="240"
                      disabled={!canEditTtdStempel}
                      value={ttdUkur}
                      onChange={(e) => setTtdUkur(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Teacher Signature Size */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-600 uppercase">Lebar TTD Guru Kelas (Teacher Sig. Size)</label>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">{ttdGuruUkur} px</span>
                    </div>
                    <input
                      type="range"
                      min="80"
                      max="240"
                      disabled={!canEditTtdStempel}
                      value={ttdGuruUkur}
                      onChange={(e) => setTtdGuruUkur(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Stamp Size */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-600 uppercase">Lebar Stempel Sekolah (Stamp Size)</label>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">{stempelUkur} px</span>
                    </div>
                    <input
                      type="range"
                      min="80"
                      max="240"
                      disabled={!canEditTtdStempel}
                      value={stempelUkur}
                      onChange={(e) => setStempelUkur(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Stamp Opacity */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-600 uppercase">Transparansi Stempel (Stamp Opacity)</label>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">{stempelTransparansi}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      disabled={!canEditTtdStempel}
                      value={stempelTransparansi}
                      onChange={(e) => setStempelTransparansi(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Stamp Offset X (Horizontal Shift) */}
                  <div className="space-y-2 pt-2 border-t border-gray-50">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-600 uppercase">Letak Horisontal Stempel (X Offset)</label>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">{stempelOffsetX} px</span>
                    </div>
                    <input
                      type="range"
                      min="-120"
                      max="120"
                      disabled={!canEditTtdStempel}
                      value={stempelOffsetX}
                      onChange={(e) => setStempelOffsetX(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-gray-400">
                      <span>← Kiri</span>
                      <span>Tengah (0)</span>
                      <span>Kanan →</span>
                    </div>
                  </div>

                  {/* Stamp Offset Y (Vertical Shift) */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-600 uppercase">Letak Vertikal Stempel (Y Offset)</label>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">{stempelOffsetY} px</span>
                    </div>
                    <input
                      type="range"
                      min="-120"
                      max="120"
                      disabled={!canEditTtdStempel}
                      value={stempelOffsetY}
                      onChange={(e) => setStempelOffsetY(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-gray-400">
                      <span>↑ Atas</span>
                      <span>Tengah (0)</span>
                      <span>Bawah ↓</span>
                    </div>
                  </div>

                  {/* Stamp Rotation (Rotasi) */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-600 uppercase">Rotasi Kemiringan Stempel (Rotation)</label>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">{stempelRotasi}°</span>
                    </div>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      disabled={!canEditTtdStempel}
                      value={stempelRotasi}
                      onChange={(e) => setStempelRotasi(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-gray-400">
                      <span>-180° Putar Kiri</span>
                      <span>Normal (0°)</span>
                      <span>180° Putar Kanan</span>
                    </div>
                  </div>
                </div>

                {/* Save button for settings */}
                <div className="flex justify-end pt-3 border-t border-gray-100">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-emerald-600/10 hover:shadow-lg active:scale-95 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan TTD &amp; Stempel</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Right Column: Live Printed-Document Preview (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="sticky top-6 space-y-4">
              
              <div className="flex items-center gap-1.5 text-xs text-gray-500 font-bold uppercase tracking-wider pl-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                <span>Live Preview Dokumen Resmi</span>
              </div>

              {/* White realistic card representing an official document bottom signature zone */}
              <div className="bg-white border-2 border-gray-300 p-8 rounded-2xl shadow-lg relative min-h-[400px] flex flex-col justify-between overflow-hidden select-none">
                
                {/* Visual header to simulate document text content */}
                <div className="space-y-2 opacity-35">
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-4/5"></div>
                  <div className="h-4 bg-gray-200 rounded w-11/12"></div>
                  <div className="h-8"></div> {/* Blank spacer */}
                </div>

                {/* Interactive Dynamic Signature & Stamp rendering area */}
                <div className="mt-10 grid grid-cols-2 gap-4">
                  
                  {/* Left Side: Teacher Signature Block */}
                  <div className="text-center relative flex flex-col items-center justify-center">
                    <p className="text-[11px] font-medium text-gray-700 leading-tight">
                      Mengetahui,
                    </p>
                    <p className="text-[11px] font-bold text-gray-900 leading-tight mt-1">
                      Guru Kelas {kelasWali || 'Wali Kelas'}
                    </p>

                    {/* Interactive signature zone */}
                    <div className="h-32 w-full flex items-center justify-center relative my-1">
                      <div className="relative z-10 flex items-center justify-center">
                        {ttdGuru ? (
                          <img 
                            src={ttdGuru} 
                            alt="Tanda Tangan Guru Kelas" 
                            referrerPolicy="no-referrer"
                            className="object-contain"
                            style={{ 
                              width: `${ttdGuruUkur}px`,
                              maxHeight: '120px'
                            }}
                          />
                        ) : (
                          /* Visual beautiful placeholder for missing signature */
                          <div className="border border-dashed border-gray-200 bg-gray-50/50 rounded-xl px-4 py-6 text-center text-gray-450 max-w-[150px] leading-tight">
                            <p className="text-[9px] font-bold">Tanda Tangan Guru Belum Diunggah</p>
                            <p className="text-[8px] mt-0.5 font-medium text-gray-400">Pilih file di kiri</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Name & NIP segment */}
                    <p className="text-[11px] font-extrabold text-gray-950 underline leading-none tracking-wide">
                      {namaGuru || 'Nama Guru Kelas'}
                    </p>
                    <p className="text-[9px] text-gray-500 font-semibold mt-1">
                      NIP. {nipGuru || '-'}
                    </p>
                  </div>

                  {/* Right Side: Principal Signature Block */}
                  <div className="text-center relative flex flex-col items-center justify-center">
                    
                    {/* Place and Date line */}
                    <p className="text-[11px] font-medium text-gray-700 leading-tight">
                      {tempatTtd || 'Tulungagung'}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <p className="text-[11px] font-bold text-gray-900 leading-tight mt-1">
                      {kepsekJabatan || 'Kepala Sekolah'}
                    </p>

                    {/* Interactive signature zone */}
                    <div className="h-32 w-full flex items-center justify-center relative my-1">
                      
                      {/* 1. Behind stamp layout */}
                      {stempelSekolah && stempelPosisi === 'belakang_ttd' && (
                        <div 
                          className="absolute pointer-events-none transition-all duration-150"
                          style={{
                            width: `${stempelUkur}px`,
                            opacity: stempelTransparansi / 100,
                            zIndex: 0,
                            transform: `translate(${stempelOffsetX}px, ${stempelOffsetY}px) rotate(${stempelRotasi}deg)`
                          }}
                        >
                          <img 
                            src={stempelSekolah} 
                            alt="Stempel Sekolah" 
                            referrerPolicy="no-referrer"
                            className="w-full object-contain filter drop-shadow-md"
                          />
                        </div>
                      )}

                      {/* 2. Signature image container */}
                      <div className="relative z-10 flex items-center justify-center">
                        {ttdKepsek ? (
                          <img 
                            src={ttdKepsek} 
                            alt="Tanda Tangan Kepsek" 
                            referrerPolicy="no-referrer"
                            className="object-contain"
                            style={{ 
                              width: `${ttdUkur}px`,
                              maxHeight: '120px'
                            }}
                          />
                        ) : (
                          /* Visual beautiful placeholder for missing signature */
                          <div className="border border-dashed border-gray-300 bg-gray-50/50 rounded-xl px-4 py-6 text-center text-gray-450 max-w-[150px] leading-tight">
                            <p className="text-[9px] font-bold">Tanda Tangan Kepsek Belum Diunggah</p>
                            <p className="text-[8px] mt-0.5 font-medium text-gray-400">Pilih file di kiri</p>
                          </div>
                        )}
                      </div>

                      {/* 3. Stamp at above or side position */}
                      {stempelSekolah && stempelPosisi === 'atas_ttd' && (
                        <div 
                          className="absolute bottom-full left-1/2 mb-1 transition-all duration-150"
                          style={{
                            width: `${stempelUkur}px`,
                            opacity: stempelTransparansi / 100,
                            zIndex: 15,
                            transform: `translate(calc(-50% + ${stempelOffsetX}px), ${stempelOffsetY}px) rotate(${stempelRotasi}deg)`
                          }}
                        >
                          <img 
                            src={stempelSekolah} 
                            alt="Stempel Sekolah" 
                            referrerPolicy="no-referrer"
                            className="w-full object-contain"
                          />
                        </div>
                      )}

                      {stempelSekolah && stempelPosisi === 'samping_ttd' && (
                        <div 
                          className="absolute left-[calc(100%-40px)] top-1/2 transition-all duration-150"
                          style={{
                            width: `${stempelUkur}px`,
                            opacity: stempelTransparansi / 100,
                            zIndex: 15,
                            transform: `translate(${stempelOffsetX}px, calc(-50% + ${stempelOffsetY}px)) rotate(${stempelRotasi}deg)`
                          }}
                        >
                          <img 
                            src={stempelSekolah} 
                            alt="Stempel Sekolah" 
                            referrerPolicy="no-referrer"
                            className="w-full object-contain"
                          />
                        </div>
                      )}

                      {/* 4. Display a fallback stempel placeholder if not uploaded yet but signature exists */}
                      {!stempelSekolah && (
                        <div className="absolute right-0 top-6 border-2 border-dashed border-gray-200 text-gray-300 w-16 h-16 rounded-full flex flex-col items-center justify-center text-[7px] font-bold uppercase p-1 leading-none">
                          <span>Stempel</span>
                          <span className="mt-0.5 text-[6px]">Belum Ada</span>
                        </div>
                      )}
                    </div>

                    {/* Name & NIP segment */}
                    <p className="text-[11px] font-extrabold text-gray-950 underline leading-none tracking-wide">
                      {kepsekNama || 'Nama Kepala Sekolah'}{kepsekGelar ? `, ${kepsekGelar}` : ''}
                    </p>
                    <p className="text-[9px] text-gray-500 font-semibold mt-1">
                      NIP. {kepsekNip || '-'}
                    </p>
                  </div>
                </div>

                {/* Decorative school document bottom frame */}
                <div className="border-t border-gray-100 pt-3 mt-6 flex justify-between items-center text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                  <span>SD NEGERI 1 MOYOKETEN</span>
                  <span>DOKUMEN RESMI RAPOR</span>
                </div>
              </div>

              {/* Informative info-box below preview */}
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-950 text-xs leading-relaxed space-y-1.5 shadow-sm">
                <strong className="text-emerald-900 block font-bold">ℹ️ Integrasi Otomatis</strong>
                <p>
                  Semua dokumen cetak di dalam sistem (Rapor, Surat Keterangan, Surat Tugas, Kwitansi, dan Rekapitulasi) akan menggunakan tanda tangan dan stempel ini secara langsung.
                </p>
                <p className="text-[10px] text-emerald-800 font-medium">
                  *Anda tidak perlu mengunggah ulang file setiap kali akan mencetak. Cukup perbarui di halaman ini sekali saja.
                </p>
              </div>

            </div>
          </div>

        </div>
      )}
    </div>
  );
}
