export interface Siswa {
  id: string;
  noAbsen: number;
  nisn: string;
  nis: string;
  nama: string;
  gender: 'L' | 'P';
  alamat: string;
  kelas: string;
}

export interface Mapel {
  id: string;
  kode: string;
  nama: string;
  kkm: number;
}

export interface Jadwal {
  id: string;
  hari: string; // Senin, Selasa, Rabu, Kamis, Jumat, Sabtu
  kelas: string;
  mapelIds: string[]; // List of Mapel IDs
  jamMulai: string; // e.g. "07:00"
  jamSelesai: string; // e.g. "08:15"
}

export interface AbsensiItem {
  siswaId: string;
  status: 'H' | 'S' | 'I' | 'A'; // Hadir, Sakit, Izin, Alfa
}

export interface AbsensiRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kelas: string;
  records: AbsensiItem[];
  keterangan?: string;
  createdAt: string;
}

export interface NilaiItem {
  siswaId: string;
  nilai: number;
}

export interface NilaiRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kelas: string;
  mapelId: string;
  kategori: string; // UH, UTS, UAS, Tugas, Praktik
  bab: string;
  tujuanPembelajaran?: string;
  bentukAsesmen?: string;
  records: NilaiItem[];
  createdAt: string;
}

export interface JurnalRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // e.g. "1-2"
  kelas: string;
  mapelId: string;
  materi: string;
  hambatan?: string;
  solusi?: string;
  createdAt: string;
}

export interface TugasSiswaRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kelas: string;
  mapelId: string;
  judulTugas: string;
  batasKumpul: string; // YYYY-MM-DD
  keterangan?: string;
  records: { siswaId: string; status: 'Belum' | 'Selesai'; nilai?: number }[];
  createdAt: string;
}

export interface CatatanSiswaItem {
  siswaId: string;
  catatan: string;
  kategori: 'Positif' | 'Negatif' | 'Netral';
  tindakLanjut?: string;
}

export interface CatatanSiswaRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kelas: string;
  records: CatatanSiswaItem[];
  createdAt: string;
}

export interface PiketItem {
  id: string;
  hari: string; // Senin, Selasa, dll
  kelas: string;
  siswaIds: string[]; // List of Siswa IDs
  areaTugas: string; // e.g. "Menyapu, Papan Tulis"
  keterangan?: string;
}

export interface RefleksiRecord {
  id: string;
  tanggal: string;
  kelas: string;
  minggu: number;
  bulan: string;
  tahun: number;
  hambatan: string;
  solusi: string;
  rencanaTindakLanjut: string;
  createdAt: string;
}

export interface TabunganTransaksi {
  id: string;
  tanggal: string; // YYYY-MM-DD
  siswaId: string;
  kelas: string;
  jenis: 'Setoran' | 'Penarikan';
  jumlah: number;
  keterangan?: string;
  createdAt: string;
}

export interface InventarisRecord {
  id: string;
  tanggal: string;
  kelas: string;
  barang: string;
  jumlah: number;
  kondisi: 'Baik' | 'Rusak Ringan' | 'Rusak Berat';
  sumber: string; // BOS, Hibah, dll
  tahun: string;
  keterangan?: string;
  createdAt: string;
}

export interface Guru {
  id: string;

  nama: string;

  nip: string;

  nuptk: string;

  gender: "L" | "P";

  tempatLahir: string;

  tanggalLahir: string;

  alamat: string;

  noHp: string;

  email: string;

  mapel: string;

  kelas: string;

  status:
    | "ASN"
    | "PPPK"
    | "Honorer"
    | "GTY"
    | "GTT";

  foto?: string;

  createdAt: string;

  updatedAt: string;
}
export interface Guru {
  id: string;

  nama: string;

  nip: string;

  nuptk: string;

  gender: "L" | "P";

  tempatLahir: string;

  tanggalLahir: string;

  alamat: string;

  noHp: string;

  email: string;

  mapel: string;

  kelas: string;

  status:
    | "ASN"
    | "PPPK"
    | "Honorer"
    | "GTY"
    | "GTT";

  foto?: string;

  createdAt: string;

  updatedAt: string;
}
export interface AppSetting {
  appName: string;
  namaSekolah: string;
  alamat: string;
  namaGuru: string;
  nipGuru: string;
  namaKepsek: string;
  nipKepsek: string;
  kelasWali: string;
  temaWarna: 'Biru' | 'Hijau' | 'Oranye' | 'Ceria' | 'Klasik';
  tempatTtd?: string;
  tahunPelajaran?: string;
  themeMode?: 'light' | 'dark';
  logoPemda?: string; // base64 string
  logoSekolah?: string; // base64 string
  kopKabupaten?: string; // custom government name
  kopDinas?: string; // custom department name
  kopBaris3?: string; // optional line 3 e.g. UNIT PELAYANAN...
  kopBaris4?: string; // optional line 4 e.g. KECAMATAN...
  ttdKepsek?: string; // base64 string of principal's signature
  stempelSekolah?: string; // base64 string of official school stamp
  ttdPosisi?: 'kiri' | 'tengah' | 'kanan'; // position of the signature block
  stempelPosisi?: 'atas_ttd' | 'belakang_ttd' | 'samping_ttd'; // stamp overlap mode
  ttdUkur?: number; // size in pixels (e.g. 100 to 200)
  stempelUkur?: number; // size in pixels (e.g. 100 to 200)
  stempelTransparansi?: number; // opacity percentage (0 to 100)
  kepsekGelar?: string; // Gelar Kepala Sekolah
  kepsekJabatan?: string; // Jabatan e.g. Kepala Sekolah / Plt. Kepala Sekolah
  stempelSekolahOriginal?: string; // base64 string of raw un-processed stamp
  stempelKetajaman?: number; // sharpen amount
  stempelKontras?: number; // contrast adjustment
  stempelKecerahan?: number; // brightness adjustment
  stempelSaturasi?: number; // saturation adjustment
  stempelThreshold?: number; // background removal color threshold
  stempelOffsetX?: number; // X offset for stamp placement
  stempelOffsetY?: number; // Y offset for stamp placement
  stempelRotasi?: number; // rotation in degrees for stamp
  ttdGuru?: string; // base64 string of class teacher signature
  ttdGuruUkur?: number; // width in pixels for class teacher signature
  lastUpdated?: number; // timestamp of when settings/data was last updated for cloud sync
  allowResetPassword?: boolean; // Whether password reset flow is active
}

export interface AppCredentials {
  username: string;
  passwordHash: string; // Simple local password check
}

export interface UserItem {
  id: string;
  nama: string;
  username: string;
  email: string;
  passwordHash: string; // Bcrypt hashed password
  role: 'admin' | 'user';
  status: 'aktif' | 'nonaktif';
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  username: string;
  role: string;
  action: string;
  details: string;
  ipAddress?: string;
}

export interface BackupHistoryItem {
  id: string;
  namaFile: string;
  ukuranFile: string;
  tanggalBackup: string;
  dibuatOleh: string;
  jenisBackup: 'Manual' | 'Otomatis';
  status: 'Berhasil' | 'Gagal';
  backupData?: string; // Standard JSON string of AppData for download and restore operations
}

export interface AppData {
  siswa: Siswa[];
  guru: Guru[];
  mapel: Mapel[];
  jadwal: Jadwal[];
  absensi: AbsensiRecord[];
  nilai: NilaiRecord[];
  jurnal: JurnalRecord[];
  tugas: TugasSiswaRecord[];
  catatan: CatatanSiswaRecord[];
  piket: PiketItem[];
  refleksi: RefleksiRecord[];
  inventaris: InventarisRecord[];
  setting: AppSetting;
  credentials: AppCredentials;
  users?: AppCredentials[];
  usersList?: UserItem[];
  activityLogs?: ActivityLogItem[];
  tabungan?: TabunganTransaksi[];
  backupHistory?: BackupHistoryItem[];
}
