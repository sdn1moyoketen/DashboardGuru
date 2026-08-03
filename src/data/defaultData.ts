import { AppData } from '../types';

export const DEFAULT_APP_DATA: AppData = {
  siswa: [
    { id: 'siswa_1', noAbsen: 1, nisn: '0123456781', nis: '4501', nama: 'Aditya Pratama', gender: 'L', alamat: 'Dukuh Sanggrahan RT 01/RW 02', kelas: 'Kelas 4B' },
    { id: 'siswa_2', noAbsen: 2, nisn: '0123456782', nis: '4502', nama: 'Budi Wijaya', gender: 'L', alamat: 'Dukuh Krajan RT 03/RW 01', kelas: 'Kelas 4B' },
    { id: 'siswa_3', noAbsen: 3, nisn: '0123456783', nis: '4503', nama: 'Citra Lestari', gender: 'P', alamat: 'Perum Gading Indah No. 12', kelas: 'Kelas 4B' },
    { id: 'siswa_4', noAbsen: 4, nisn: '0123456784', nis: '4504', nama: 'Dwi Susilo', gender: 'L', alamat: 'Dukuh Sanggrahan RT 02/RW 02', kelas: 'Kelas 4B' },
    { id: 'siswa_5', noAbsen: 5, nisn: '0123456785', nis: '4505', nama: 'Eka Saputri', gender: 'P', alamat: 'Dukuh Jetis RT 01/RW 04', kelas: 'Kelas 4B' },
    { id: 'siswa_6', noAbsen: 6, nisn: '0123456786', nis: '4506', nama: 'Fajar Nugroho', gender: 'L', alamat: 'Dukuh Sanggrahan RT 04/RW 02', kelas: 'Kelas 4B' },
    { id: 'siswa_7', noAbsen: 7, nisn: '0123456787', nis: '4507', nama: 'Gita Wardani', gender: 'P', alamat: 'Perum Sanggrahan Permai B-3', kelas: 'Kelas 4B' },
    { id: 'siswa_8', noAbsen: 8, nisn: '0123456788', nis: '4508', nama: 'Hadi Wibowo', gender: 'L', alamat: 'Dukuh Mojo RT 02/RW 01', kelas: 'Kelas 4B' },
    { id: 'siswa_9', noAbsen: 9, nisn: '0123456789', nis: '4509', nama: 'Indah Permatasari', gender: 'P', alamat: 'Dukuh Krajan RT 01/RW 01', kelas: 'Kelas 4B' },
    { id: 'siswa_10', noAbsen: 10, nisn: '0123456790', nis: '4510', nama: 'Joko Susanto', gender: 'L', alamat: 'Dukuh Sanggrahan RT 03/RW 02', kelas: 'Kelas 4B' },
  ],
  mapel: [
    { id: 'mapel_1', kode: 'IND', nama: 'Bahasa Indonesia', kkm: 75 },
    { id: 'mapel_2', kode: 'MAT', nama: 'Matematika', kkm: 70 },
    { id: 'mapel_3', kode: 'IPA', nama: 'Ilmu Pengetahuan Alam', kkm: 72 },
    { id: 'mapel_4', kode: 'IPS', nama: 'Ilmu Pengetahuan Sosial', kkm: 75 },
    { id: 'mapel_5', kode: 'PPN', nama: 'Pendidikan Pancasila', kkm: 75 },
    { id: 'mapel_6', kode: 'PJK', nama: 'Pendidikan Jasmani Olahraga Kesehatan', kkm: 75 },
    { id: 'mapel_7', kode: 'SBD', nama: 'Seni Budaya dan Prakarya', kkm: 75 },
    { id: 'mapel_8', kode: 'ING', nama: 'Bahasa Inggris', kkm: 70 },
  ],
  jadwal: [
    { id: 'j_senin_1', hari: 'Senin', kelas: 'Kelas 4B', mapelIds: ['mapel_5', 'mapel_1'], jamMulai: '07:00', jamSelesai: '09:30' },
    { id: 'j_senin_2', hari: 'Senin', kelas: 'Kelas 4B', mapelIds: ['mapel_2'], jamMulai: '10:00', jamSelesai: '12:00' },
    { id: 'j_selasa_1', hari: 'Selasa', kelas: 'Kelas 4B', mapelIds: ['mapel_3', 'mapel_8'], jamMulai: '07:00', jamSelesai: '10:00' },
    { id: 'j_selasa_2', hari: 'Selasa', kelas: 'Kelas 4B', mapelIds: ['mapel_7'], jamMulai: '10:30', jamSelesai: '12:00' },
    { id: 'j_rabu_1', hari: 'Rabu', kelas: 'Kelas 4B', mapelIds: ['mapel_2', 'mapel_1'], jamMulai: '07:00', jamSelesai: '10:00' },
    { id: 'j_kamis_1', hari: 'Kamis', kelas: 'Kelas 4B', mapelIds: ['mapel_6'], jamMulai: '07:00', jamSelesai: '09:30' },
    { id: 'j_kamis_2', hari: 'Kamis', kelas: 'Kelas 4B', mapelIds: ['mapel_4'], jamMulai: '10:00', jamSelesai: '12:00' },
    { id: 'j_jumat_1', hari: 'Jumat', kelas: 'Kelas 4B', mapelIds: ['mapel_5'], jamMulai: '07:00', jamSelesai: '09:00' },
    { id: 'j_sabtu_1', hari: 'Sabtu', kelas: 'Kelas 4B', mapelIds: ['mapel_7'], jamMulai: '07:00', jamSelesai: '10:30' },
  ],
  absensi: [
    {
      id: 'absen_1',
      tanggal: '2026-07-06',
      kelas: 'Kelas 4B',
      records: [
        { siswaId: 'siswa_1', status: 'H' },
        { siswaId: 'siswa_2', status: 'H' },
        { siswaId: 'siswa_3', status: 'S' }, // Sakit
        { siswaId: 'siswa_4', status: 'H' },
        { siswaId: 'siswa_5', status: 'H' },
        { siswaId: 'siswa_6', status: 'H' },
        { siswaId: 'siswa_7', status: 'I' }, // Izin
        { siswaId: 'siswa_8', status: 'H' },
        { siswaId: 'siswa_9', status: 'H' },
        { siswaId: 'siswa_10', status: 'H' },
      ],
      keterangan: 'Upacara bendera berjalan khidmat. Citra sakit demam, Gita izin acara keluarga.',
      createdAt: '2026-07-06T12:00:00Z',
    },
    {
      id: 'absen_2',
      tanggal: '2026-07-07',
      kelas: 'Kelas 4B',
      records: [
        { siswaId: 'siswa_1', status: 'H' },
        { siswaId: 'siswa_2', status: 'H' },
        { siswaId: 'siswa_3', status: 'H' },
        { siswaId: 'siswa_4', status: 'H' },
        { siswaId: 'siswa_5', status: 'H' },
        { siswaId: 'siswa_6', status: 'A' }, // Alfa
        { siswaId: 'siswa_7', status: 'H' },
        { siswaId: 'siswa_8', status: 'H' },
        { siswaId: 'siswa_9', status: 'H' },
        { siswaId: 'siswa_10', status: 'H' },
      ],
      keterangan: 'Fajar tidak masuk tanpa keterangan.',
      createdAt: '2026-07-07T12:00:00Z',
    }
  ],
  nilai: [
    {
      id: 'nilai_1',
      tanggal: '2026-07-06',
      kelas: 'Kelas 4B',
      mapelId: 'mapel_2', // Matematika
      kategori: 'UH', // Ulangan Harian
      bab: 'Bab 1: Bilangan Cacah Besar',
      tujuanPembelajaran: 'Siswa dapat membaca dan menulis bilangan cacah besar sampai 100.000',
      bentukAsesmen: 'Tes Tulis',
      records: [
        { siswaId: 'siswa_1', nilai: 85 },
        { siswaId: 'siswa_2', nilai: 78 },
        { siswaId: 'siswa_3', nilai: 0 }, // Sakit (bisa susulan)
        { siswaId: 'siswa_4', nilai: 90 },
        { siswaId: 'siswa_5', nilai: 88 },
        { siswaId: 'siswa_6', nilai: 65 }, // Di bawah KKM (70)
        { siswaId: 'siswa_7', nilai: 0 }, // Izin
        { siswaId: 'siswa_8', nilai: 82 },
        { siswaId: 'siswa_9', nilai: 95 },
        { siswaId: 'siswa_10', nilai: 72 },
      ],
      createdAt: '2026-07-06T13:00:00Z',
    }
  ],
  jurnal: [
    {
      id: 'jurnal_1',
      tanggal: '2026-07-06',
      jam: '1-2',
      kelas: 'Kelas 4B',
      mapelId: 'mapel_5', // Pendidikan Pancasila
      materi: 'Makna sila-sila Pancasila dan penerapannya dalam kehidupan sehari-hari.',
      hambatan: 'Beberapa siswa masih sulit membedakan penerapan Sila ke-2 dan Sila ke-5.',
      solusi: 'Memberikan contoh konkrit berupa gambar aktivitas sehari-hari.',
      createdAt: '2026-07-06T09:30:00Z',
    },
    {
      id: 'jurnal_2',
      tanggal: '2026-07-06',
      jam: '3-4',
      kelas: 'Kelas 4B',
      mapelId: 'mapel_2', // Matematika
      materi: 'Latihan soal membaca bilangan cacah besar dan Ulangan Harian 1.',
      hambatan: 'Siswa lambat menyelesaikan soal cerita.',
      solusi: 'Membimbing cara memahami kata kunci dalam soal cerita.',
      createdAt: '2026-07-06T12:00:00Z',
    }
  ],
  tugas: [
    {
      id: 'tugas_1',
      tanggal: '2026-07-06',
      kelas: 'Kelas 4B',
      mapelId: 'mapel_1', // Bahasa Indonesia
      judulTugas: 'Membuat karangan singkat tentang liburan sekolah',
      batasKumpul: '2026-07-10',
      keterangan: 'Panjang karangan minimal 3 paragraf, ditulis di buku tugas.',
      records: [
        { siswaId: 'siswa_1', status: 'Selesai', nilai: 85 },
        { siswaId: 'siswa_2', status: 'Selesai', nilai: 80 },
        { siswaId: 'siswa_3', status: 'Belum' },
        { siswaId: 'siswa_4', status: 'Selesai', nilai: 90 },
        { siswaId: 'siswa_5', status: 'Selesai', nilai: 88 },
        { siswaId: 'siswa_6', status: 'Belum' },
        { siswaId: 'siswa_7', status: 'Belum' },
        { siswaId: 'siswa_8', status: 'Selesai', nilai: 75 },
        { siswaId: 'siswa_9', status: 'Selesai', nilai: 92 },
        { siswaId: 'siswa_10', status: 'Selesai', nilai: 80 },
      ],
      createdAt: '2026-07-06T14:00:00Z',
    }
  ],
  catatan: [
    {
      id: 'catatan_1',
      tanggal: '2026-07-06',
      kelas: 'Kelas 4B',
      records: [
        { siswaId: 'siswa_4', catatan: 'Membantu merapikan meja guru tanpa diminta.', kategori: 'Positif', tindakLanjut: 'Diberikan pujian di depan kelas untuk memotivasi yang lain.' },
        { siswaId: 'siswa_6', catatan: 'Sering mengobrol saat penjelasan pelajaran matematika.', kategori: 'Negatif', tindakLanjut: 'Ditegur secara personal dan dipindahkan tempat duduknya.' }
      ],
      createdAt: '2026-07-06T14:30:00Z',
    }
  ],
  piket: [
    { id: 'p_1', hari: 'Senin', kelas: 'Kelas 4B', siswaIds: ['siswa_1', 'siswa_2', 'siswa_3'], areaTugas: 'Menyapu lantai, membersihkan kaca jendela', keterangan: 'Pastikan pintu dikunci setelah selesai.' },
    { id: 'p_2', hari: 'Selasa', kelas: 'Kelas 4B', siswaIds: ['siswa_4', 'siswa_5', 'siswa_6'], areaTugas: 'Merapikan meja-kursi, menghapus papan tulis', keterangan: 'Kosongkan tempat sampah kelas.' },
    { id: 'p_3', hari: 'Rabu', kelas: 'Kelas 4B', siswaIds: ['siswa_7', 'siswa_8', 'siswa_9'], areaTugas: 'Menyiram tanaman kelas, menyapu lantai', keterangan: 'Tanaman di depan kelas disiram secukupnya.' },
    { id: 'p_4', hari: 'Kamis', kelas: 'Kelas 4B', siswaIds: ['siswa_10', 'siswa_1', 'siswa_4'], areaTugas: 'Mengepel lantai, membersihkan debu meja', keterangan: 'Gunakan cairan pel aroma lavender.' },
    { id: 'p_5', hari: 'Jumat', kelas: 'Kelas 4B', siswaIds: ['siswa_2', 'siswa_3', 'siswa_5'], areaTugas: 'Merapikan pojok baca, menyapu teras', keterangan: 'Buku-buku dirapikan berdasarkan kategori.' },
    { id: 'p_6', hari: 'Sabtu', kelas: 'Kelas 4B', siswaIds: ['siswa_6', 'siswa_7', 'siswa_8', 'siswa_9', 'siswa_10'], areaTugas: 'Kerja bakti mingguan bersama', keterangan: 'Semua anggota piket wajib berpartisipasi.' },
  ],
  refleksi: [
    {
      id: 'refleksi_1',
      tanggal: '2026-07-09',
      kelas: 'Kelas 4B',
      minggu: 1,
      bulan: 'Juli',
      tahun: 2026,
      hambatan: 'Siswa masih beradaptasi dengan jadwal kelas baru dan beberapa materi kurikulum merdeka.',
      solusi: 'Mengadakan ice breaking di sela-sela mengajar agar siswa tidak jenuh.',
      rencanaTindakLanjut: 'Berdiskusi dengan guru kelas paralel mengenai metode pengajaran materi pancasila.',
      createdAt: '2026-07-09T08:00:00Z',
    }
  ],
  inventaris: [
    { id: 'inv_1', tanggal: '2026-07-01', kelas: 'Kelas 4B', barang: 'Papan Tulis Whiteboard', jumlah: 1, kondisi: 'Baik', sumber: 'BOS', tahun: '2024', keterangan: 'Kondisi masih mulus dan bersih.', createdAt: '2026-07-01T12:00:00Z' },
    { id: 'inv_2', tanggal: '2026-07-01', kelas: 'Kelas 4B', barang: 'Meja Guru', jumlah: 1, kondisi: 'Baik', sumber: 'BOS', tahun: '2023', keterangan: 'Bahan kayu jati.', createdAt: '2026-07-01T12:00:00Z' },
    { id: 'inv_3', tanggal: '2026-07-01', kelas: 'Kelas 4B', barang: 'Kursi Siswa', jumlah: 30, kondisi: 'Baik', sumber: 'BOS', tahun: '2023', keterangan: 'Kombinasi kayu dan besi.', createdAt: '2026-07-01T12:00:00Z' },
    { id: 'inv_4', tanggal: '2026-07-05', kelas: 'Kelas 4B', barang: 'Kipas Angin Dinding', jumlah: 2, kondisi: 'Rusak Ringan', sumber: 'Hibah Paguyuban', tahun: '2025', keterangan: 'Satu kipas berbunyi bising saat dinyalakan.', createdAt: '2026-07-05T12:00:00Z' },
    { id: 'inv_5', tanggal: '2026-07-05', kelas: 'Kelas 4B', barang: 'Sapu Ijuk', jumlah: 4, kondisi: 'Rusak Berat', sumber: 'Iuran Kelas', tahun: '2025', keterangan: 'Satu gagang sapu patah.', createdAt: '2026-07-05T12:00:00Z' },
  ],
  setting: {
    appName: 'SDN 1 Moyoketen',
    namaSekolah: 'SD NEGERI 1 MOYOKETEN',
    alamat: 'Moyoketen, Boyolangu, Tulungagung, Jawa Timur',
    namaGuru: 'BUDI SANTOSO, S.Pd.',
    nipGuru: '19850312 201001 1 005',
    namaKepsek: 'Dra. SITI RAHAYU, M.Pd.',
    nipKepsek: '19680514 199303 2 003',
    kelasWali: 'Kelas 4B',
    temaWarna: 'Hijau',
    tempatTtd: 'Tulungagung',
    tahunPelajaran: '2026/2027',
    themeMode: 'light',
  },
  credentials: {
    username: 'Ervin',
    passwordHash: 'qwerty123', // Default username/password is Ervin/qwerty123
  },
  users: [
    { username: 'Ervin', passwordHash: 'qwerty123' }
  ],
  tabungan: [],
  backupHistory: []
};
