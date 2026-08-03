import React, { useState, useEffect } from 'react';
import { AppData, Siswa, Mapel, AppSetting } from '../types';
import { BarChart3, Printer, Download, BookOpen, Users, FileText, CheckCircle2, MapPin, FileSpreadsheet, Settings, Upload, X, RotateCcw, ClipboardList, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import PemdaLogo from './PemdaLogo';
import SchoolLogo from './SchoolLogo';

interface RekapViewProps {
  data: AppData;
  onSaveSetting?: (setting: AppSetting) => void;
}

export default function RekapView({ data, onSaveSetting }: RekapViewProps) {
  const [rekapTab, setRekapTab] = useState<'presensi' | 'nilai' | 'jurnal' | 'catatan'>('presensi');
  const [selectedMonth, setSelectedMonth] = useState<string>('Semua');
  const [rekapMode, setRekapMode] = useState<'tunggal' | 'rentang'>('tunggal');
  const [startMonth, setStartMonth] = useState<string>('Juli');
  const [endMonth, setEndMonth] = useState<string>('Desember');
  const [tempatTtdInput, setTempatTtdInput] = useState(data.setting.tempatTtd || 'Tulungagung');
  const [selectedKategori, setSelectedKategori] = useState<string>('Semua');
  const [selectedMapelId, setSelectedMapelId] = useState<string>('Semua');

  // Catatan Siswa Rekap States
  const [catatanSearch, setCatatanSearch] = useState<string>('');
  const [catatanKategori, setCatatanKategori] = useState<string>('Semua');
  const [catatanUrutan, setCatatanUrutan] = useState<'terbaru' | 'terlama'>('terbaru');
  const [catatanSiswaId, setCatatanSiswaId] = useState<string>('Semua');
  const [catatanStartDate, setCatatanStartDate] = useState<string>('');
  const [catatanEndDate, setCatatanEndDate] = useState<string>('');
  const [catatanSemester, setCatatanSemester] = useState<'Ganjil' | 'Genap'>('Ganjil');
  const [catatanTahunAjaran, setCatatanTahunAjaran] = useState<string>(data.setting.tahunPelajaran || '2026/2027');

  // Kop Identitas Lembaga Edit Modal States
  const [showKopModal, setShowKopModal] = useState(false);
  const [kopKabupaten, setKopKabupaten] = useState(data.setting.kopKabupaten || 'Pemerintah Kabupaten Tulungagung');
  const [kopDinas, setKopDinas] = useState(data.setting.kopDinas || 'Dinas Pendidikan Pemuda dan Olahraga');
  const [kopBaris3, setKopBaris3] = useState(data.setting.kopBaris3 || '');
  const [kopBaris4, setKopBaris4] = useState(data.setting.kopBaris4 || '');
  const [kopNamaSekolah, setKopNamaSekolah] = useState(data.setting.namaSekolah || 'SD NEGERI 1 MOYOKETEN');
  const [kopAlamat, setKopAlamat] = useState(data.setting.alamat || 'Sanggahan, Boyolali, Jawa Tengah');
  const [tempLogoPemda, setTempLogoPemda] = useState<string | undefined>(data.setting.logoPemda);
  const [tempLogoSekolah, setTempLogoSekolah] = useState<string | undefined>(data.setting.logoSekolah);

  // Sync state if setting changes
  useEffect(() => {
    setKopKabupaten(data.setting.kopKabupaten || 'Pemerintah Kabupaten Tulungagung');
    setKopDinas(data.setting.kopDinas || 'Dinas Pendidikan Pemuda dan Olahraga');
    setKopBaris3(data.setting.kopBaris3 || '');
    setKopBaris4(data.setting.kopBaris4 || '');
    setKopNamaSekolah(data.setting.namaSekolah || 'SD NEGERI 1 MOYOKETEN');
    setKopAlamat(data.setting.alamat || 'Sanggahan, Boyolali, Jawa Tengah');
    setTempLogoPemda(data.setting.logoPemda);
    setTempLogoSekolah(data.setting.logoSekolah);
  }, [data.setting]);

  const handleLogoPemdaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        alert('Format file tidak didukung. Silakan upload file JPG, JPEG, atau PNG.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setTempLogoPemda(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoSekolahUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        alert('Format file tidak didukung. Silakan upload file JPG, JPEG, atau PNG.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setTempLogoSekolah(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveKop = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSaveSetting) {
      onSaveSetting({
        ...data.setting,
        kopKabupaten,
        kopDinas,
        kopBaris3,
        kopBaris4,
        namaSekolah: kopNamaSekolah,
        alamat: kopAlamat,
        logoPemda: tempLogoPemda,
        logoSekolah: tempLogoSekolah,
      });
    }
    setShowKopModal(false);
  };

  useEffect(() => {
    if (data.setting.tempatTtd) {
      setTempatTtdInput(data.setting.tempatTtd);
    }
  }, [data.setting.tempatTtd]);

  const handleTempatTtdChange = (value: string) => {
    setTempatTtdInput(value);
    if (onSaveSetting) {
      onSaveSetting({
        ...data.setting,
        tempatTtd: value
      });
    }
  };

  // Subjects and Students references
  const mapelList = data.mapel;
  const siswaList = data.siswa.filter(s => s.kelas === data.setting.kelasWali);

  // Filter student records (catatan)
  const getFilteredCatatan = () => {
    const items: {
      id: string;
      tanggal: string;
      kelas: string;
      siswaId: string;
      siswaNama: string;
      siswaNis: string;
      siswaNisn: string;
      catatan: string;
      kategori: 'Positif' | 'Negatif' | 'Netral';
      tindakLanjut?: string;
      pencatat: string;
    }[] = [];

    (data.catatan || []).forEach((record) => {
      if (record.kelas !== data.setting.kelasWali) return;

      (record.records || []).forEach((sub) => {
        const student = data.siswa.find((s) => s.id === sub.siswaId);
        if (!student) return;

        if (catatanSiswaId !== 'Semua' && sub.siswaId !== catatanSiswaId) return;

        if (catatanKategori !== 'Semua' && sub.kategori !== catatanKategori) return;

        if (catatanStartDate && record.tanggal < catatanStartDate) return;
        if (catatanEndDate && record.tanggal > catatanEndDate) return;

        if (catatanSearch.trim()) {
          const query = catatanSearch.toLowerCase();
          const matchName = student.nama.toLowerCase().includes(query);
          const matchNis = (student.nis || '').toLowerCase().includes(query) || (student.nisn || '').toLowerCase().includes(query);
          const matchText = sub.catatan.toLowerCase().includes(query) || (sub.tindakLanjut || '').toLowerCase().includes(query);
          if (!matchName && !matchNis && !matchText) return;
        }

        items.push({
          id: `${record.id}_${sub.siswaId}`,
          tanggal: record.tanggal,
          kelas: record.kelas,
          siswaId: sub.siswaId,
          siswaNama: student.nama,
          siswaNis: student.nis || '-',
          siswaNisn: student.nisn || '-',
          catatan: sub.catatan,
          kategori: sub.kategori,
          tindakLanjut: sub.tindakLanjut,
          pencatat: data.setting.namaGuru || 'Guru Kelas',
        });
      });
    });

    return items.sort((a, b) => {
      if (catatanUrutan === 'terbaru') {
        return b.tanggal.localeCompare(a.tanggal);
      } else {
        return a.tanggal.localeCompare(b.tanggal);
      }
    });
  };

  const filteredCatatan = getFilteredCatatan();

  const monthsList = [
    'Semua', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const monthsForRange = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const monthIndexMap: { [key: string]: number } = {
    'Januari': 0, 'Februari': 1, 'Maret': 2, 'April': 3, 'Mei': 4, 'Juni': 5,
    'Juli': 6, 'Agustus': 7, 'September': 8, 'Oktober': 9, 'November': 10, 'Desember': 11
  };

  const getIndonesianMonth = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      return months[date.getMonth()];
    } catch {
      return '';
    }
  };

  // --- ATTENDANCE RECAP LOGIC ---
  const filteredAbsensi = data.absensi.filter((a) => {
    if (a.kelas !== data.setting.kelasWali) return false;
    if (rekapMode === 'rentang') {
      const mName = getIndonesianMonth(a.tanggal);
      const mIdx = monthIndexMap[mName];
      const startIdx = monthIndexMap[startMonth];
      const endIdx = monthIndexMap[endMonth];
      if (mIdx === undefined || startIdx === undefined || endIdx === undefined) return false;
      if (startIdx <= endIdx) {
        return mIdx >= startIdx && mIdx <= endIdx;
      } else {
        return mIdx >= startIdx || mIdx <= endIdx;
      }
    } else {
      if (selectedMonth === 'Semua') return true;
      return getIndonesianMonth(a.tanggal) === selectedMonth;
    }
  });

  const getSiswaAbsensiCount = (siswaId: string) => {
    let H = 0, S = 0, I = 0, A = 0;
    filteredAbsensi.forEach((record) => {
      const match = record.records.find((r) => r.siswaId === siswaId);
      if (match) {
        if (match.status === 'H') H++;
        else if (match.status === 'S') S++;
        else if (match.status === 'I') I++;
        else if (match.status === 'A') A++;
      }
    });
    const total = H + S + I + A;
    const persen = total > 0 ? Math.round((H / total) * 100) : 100;
    return { H, S, I, A, total, persen };
  };

  // --- KATEGORI MATCHING HELPERS ---
  const getKategoriLabel = (value: string) => {
    switch (value) {
      case 'UH': return 'Ulangan Harian (UH)';
      case 'UTS': return 'Asesmen Tengah Semester (UTS/ATS)';
      case 'UAS': return 'Asesmen Akhir Semester (UAS/AAS)';
      case 'Tugas': return 'Tugas / PR';
      case 'Praktik': return 'Praktik / Proyek';
      default: return value;
    }
  };

  const matchKategori = (kategori: string, selected: string) => {
    if (selected === 'Semua') return true;
    if (!kategori) return false;
    
    const katUpper = kategori.trim().toUpperCase();
    const selUpper = selected.trim().toUpperCase();
    
    if (katUpper === selUpper) return true;
    
    // Check specific short/long forms mapping
    if (selUpper === 'UH') {
      return katUpper === 'UH' || katUpper.includes('ULANGAN HARIAN') || katUpper.includes('(UH)');
    }
    if (selUpper === 'UTS') {
      return katUpper === 'UTS' || katUpper === 'ATS' || katUpper.includes('TENGAH SEMESTER') || katUpper.includes('(UTS)') || katUpper.includes('(ATS)');
    }
    if (selUpper === 'UAS') {
      return katUpper === 'UAS' || katUpper === 'AAS' || katUpper.includes('AKHIR SEMESTER') || katUpper.includes('(UAS)') || katUpper.includes('(AAS)');
    }
    if (selUpper === 'TUGAS') {
      return katUpper === 'TUGAS' || katUpper.includes('TUGAS') || katUpper.includes('PR');
    }
    if (selUpper === 'PRAKTIK') {
      return katUpper === 'PRAKTIK' || katUpper.includes('PRAKTIK') || katUpper.includes('PROYEK');
    }
    
    return katUpper.includes(selUpper) || selUpper.includes(katUpper);
  };

  // --- GRADES RECAP LOGIC ---
  const getSiswaGradesMap = (siswaId: string) => {
    const map: { [mapelId: string]: { total: number; count: number } } = {};
    
    // Process standard grades
    data.nilai
      .filter((n) => {
        if (n.kelas !== data.setting.kelasWali) return false;
        if (selectedKategori !== 'Semua' && !matchKategori(n.kategori, selectedKategori)) return false;
        return true;
      })
      .forEach((record) => {
        const item = record.records.find((r) => r.siswaId === siswaId);
        if (item && item.nilai > 0) {
          if (!map[record.mapelId]) {
            map[record.mapelId] = { total: 0, count: 0 };
          }
          map[record.mapelId].total += item.nilai;
          map[record.mapelId].count += 1;
        }
      });

    // Process tasks/assignments grades from data.tugas (only if category matches)
    if (matchKategori('Tugas', selectedKategori)) {
      (data.tugas || [])
        .filter((t) => {
          if (t.kelas !== data.setting.kelasWali) return false;
          return true;
        })
        .forEach((record) => {
          const item = record.records.find((r) => r.siswaId === siswaId);
          if (item && item.nilai !== undefined && item.nilai > 0) {
            if (!map[record.mapelId]) {
              map[record.mapelId] = { total: 0, count: 0 };
            }
            map[record.mapelId].total += item.nilai;
            map[record.mapelId].count += 1;
          }
        });
    }

    const averages: { [mapelId: string]: number } = {};
    let grandTotal = 0;
    let grandCount = 0;

    mapelList.forEach((m) => {
      if (map[m.id] && map[m.id].count > 0) {
        const avg = Math.round(map[m.id].total / map[m.id].count);
        averages[m.id] = avg;
        grandTotal += avg;
        grandCount++;
      } else {
        averages[m.id] = 0; // No grades recorded
      }
    });

    const overallAverage = grandCount > 0 ? Math.round(grandTotal / grandCount) : 0;
    return { averages, overallAverage };
  };

  const activeAssessments = (() => {
    // 1. Regular assessments from data.nilai
    const normalNilai = data.nilai
      .filter((n) => {
        if (n.kelas !== data.setting.kelasWali) return false;
        if (selectedMapelId !== 'Semua' && n.mapelId !== selectedMapelId) return false;
        if (selectedKategori !== 'Semua' && !matchKategori(n.kategori, selectedKategori)) return false;
        return true;
      })
      .map((n) => ({
        id: n.id,
        tanggal: n.tanggal,
        kelas: n.kelas,
        mapelId: n.mapelId,
        kategori: n.kategori,
        bab: n.bab,
        records: n.records.map((r) => ({
          siswaId: r.siswaId,
          nilai: r.nilai,
        })),
      }));

    // 2. Tugas records from data.tugas (only if selectedKategori is 'Semua' or 'Tugas')
    const tugasNilai = matchKategori('Tugas', selectedKategori)
      ? (data.tugas || [])
          .filter((t) => {
            if (t.kelas !== data.setting.kelasWali) return false;
            if (selectedMapelId !== 'Semua' && t.mapelId !== selectedMapelId) return false;
            return true;
          })
          .map((t) => ({
            id: t.id,
            tanggal: t.tanggal,
            kelas: t.kelas,
            mapelId: t.mapelId,
            kategori: 'Tugas',
            bab: t.judulTugas,
            records: t.records
              .filter((r) => r.nilai !== undefined && r.nilai > 0)
              .map((r) => ({
                siswaId: r.siswaId,
                nilai: r.nilai as number,
              })),
          }))
      : [];

    return [...normalNilai, ...tugasNilai].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  })();

  const getSiswaAssessmentScores = (siswaId: string) => {
    const scores: { [nilaiId: string]: number } = {};
    let total = 0;
    let count = 0;
    
    activeAssessments.forEach((n) => {
      const item = n.records.find((r) => r.siswaId === siswaId);
      if (item && item.nilai > 0) {
        scores[n.id] = item.nilai;
        total += item.nilai;
        count++;
      }
    });

    const average = count > 0 ? Math.round(total / count) : 0;
    return { scores, average };
  };

  // --- DOWNLOAD CSV SIMULATION ---
  const handleDownloadCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    if (rekapTab === 'presensi') {
      csvContent += 'No Absen,Nama Siswa,Hadir (H),Sakit (S),Izin (I),Alfa (A),Persentase (%)\n';
      siswaList.forEach((s) => {
        const stats = getSiswaAbsensiCount(s.id);
        csvContent += `"${s.noAbsen}","${s.nama}","${stats.H}","${stats.S}","${stats.I}","${stats.A}","${stats.persen}%"\n`;
      });
    } else if (rekapTab === 'nilai') {
      if (selectedMapelId === 'Semua') {
        let headers = 'No Absen,Nama Siswa,';
        mapelList.forEach((m) => {
          headers += `${m.nama},`;
        });
        headers += 'Rata-rata Keseluruhan\n';
        csvContent += headers;

        siswaList.forEach((s) => {
          const grades = getSiswaGradesMap(s.id);
          let row = `"${s.noAbsen}","${s.nama}",`;
          mapelList.forEach((m) => {
            row += `"${grades.averages[m.id] || 0}",`;
          });
          row += `"${grades.overallAverage}"\n`;
          csvContent += row;
        });
      } else {
        const activeMapelName = mapelList.find(m => m.id === selectedMapelId)?.nama || '';
        let headers = `No Absen,Nama Siswa (Mapel: ${activeMapelName}),`;
        activeAssessments.forEach((n) => {
          headers += `"${n.bab} (${n.kategori})",`;
        });
        headers += 'Rata-rata\n';
        csvContent += headers;

        siswaList.forEach((s) => {
          const scoresInfo = getSiswaAssessmentScores(s.id);
          let row = `"${s.noAbsen}","${s.nama}",`;
          activeAssessments.forEach((n) => {
            row += `"${scoresInfo.scores[n.id] || 0}",`;
          });
          row += `"${scoresInfo.average}"\n`;
          csvContent += row;
        });
      }
    } else if (rekapTab === 'jurnal') {
      csvContent += 'Tanggal,Jam Pelajaran,Mata Pelajaran,Materi Pembelajaran,Hambatan,Solusi\n';
      data.jurnal
        .filter((j) => j.kelas === data.setting.kelasWali)
        .forEach((j) => {
          const mName = mapelList.find((m) => m.id === j.mapelId)?.nama || '';
          csvContent += `"${j.tanggal}","${j.jam}","${mName}","${j.materi}","${j.hambatan || ''}","${j.solusi || ''}"\n`;
        });
    } else if (rekapTab === 'catatan') {
      csvContent += 'No,Tanggal,Nama Siswa,NIS/NISN,Kelas,Kategori,Catatan Kejadian,Tindak Lanjut,Pencatat\n';
      filteredCatatan.forEach((item, idx) => {
        csvContent += `"${idx + 1}","${item.tanggal}","${item.siswaNama}","'${item.siswaNis}/${item.siswaNisn}","${item.kelas}","${item.kategori}","${item.catatan.replace(/"/g, '""')}","${(item.tindakLanjut || '').replace(/"/g, '""')}","${item.pencatat}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rekap_${rekapTab}_${data.setting.kelasWali.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // --- DOWNLOAD EXCEL (XLSX) ---
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const wsData: any[][] = [];

    if (rekapTab === 'presensi') {
      wsData.push([`REKAPITULASI PRESENSI HARIAN MURID`]);
      wsData.push([`Kelas: ${data.setting.kelasWali} | Tahun Pelajaran: ${data.setting.tahunPelajaran || '2026/2027'}`]);
      const filterDesc = rekapMode === 'rentang' ? `${startMonth} s.d. ${endMonth}` : (selectedMonth === 'Semua' ? 'Semua Bulan' : selectedMonth);
      wsData.push([`Periode: ${filterDesc}`]);
      wsData.push([]); // Spacing

      wsData.push(['No', 'No Absen', 'Nama Siswa', 'Hadir (H)', 'Sakit (S)', 'Izin (I)', 'Alfa (A)', 'Persentase Kehadiran']);
      siswaList.forEach((s, idx) => {
        const stats = getSiswaAbsensiCount(s.id);
        wsData.push([
          idx + 1,
          s.noAbsen,
          s.nama,
          stats.H,
          stats.S,
          stats.I,
          stats.A,
          `${stats.persen}%`
        ]);
      });
    } else if (rekapTab === 'nilai') {
      if (selectedMapelId === 'Semua') {
        wsData.push([`REKAPITULASI NILAI ASESMEN SISWA`]);
        wsData.push([`Kelas: ${data.setting.kelasWali} | Tahun Pelajaran: ${data.setting.tahunPelajaran || '2026/2027'}`]);
        wsData.push([`Kategori: ${selectedKategori === 'Semua' ? 'Semua Kategori' : getKategoriLabel(selectedKategori)}`]);
        wsData.push([]); // Spacing

        const headers = ['No', 'No Absen', 'Nama Siswa'];
        mapelList.forEach((m) => {
          headers.push(m.nama);
        });
        headers.push('Rata-rata Keseluruhan');
        wsData.push(headers);

        siswaList.forEach((s, idx) => {
          const grades = getSiswaGradesMap(s.id);
          const row: any[] = [idx + 1, s.noAbsen, s.nama];
          mapelList.forEach((m) => {
            row.push(grades.averages[m.id] || '-');
          });
          row.push(grades.overallAverage || '-');
          wsData.push(row);
        });
      } else {
        const activeMapelName = mapelList.find(m => m.id === selectedMapelId)?.nama || '';
        wsData.push([`REKAPITULASI NILAI ${selectedKategori === 'Semua' ? 'ASESMEN' : getKategoriLabel(selectedKategori).toUpperCase()} - ${activeMapelName.toUpperCase()}`]);
        wsData.push([`Kelas: ${data.setting.kelasWali} | Tahun Pelajaran: ${data.setting.tahunPelajaran || '2026/2027'}`]);
        wsData.push([]); // Spacing

        const headers = ['No', 'No Absen', 'Nama Siswa'];
        activeAssessments.forEach((n) => {
          headers.push(`${n.bab} (${n.kategori})`);
        });
        headers.push('Rata-rata');
        wsData.push(headers);

        siswaList.forEach((s, idx) => {
          const scoresInfo = getSiswaAssessmentScores(s.id);
          const row: any[] = [idx + 1, s.noAbsen, s.nama];
          activeAssessments.forEach((n) => {
            row.push(scoresInfo.scores[n.id] || '-');
          });
          row.push(scoresInfo.average || '-');
          wsData.push(row);
        });
      }
    } else if (rekapTab === 'jurnal') {
      wsData.push([`REKAPITULASI CATATAN JURNAL MENGAJAR GURU`]);
      wsData.push([`Kelas: ${data.setting.kelasWali} | Tahun Pelajaran: ${data.setting.tahunPelajaran || '2026/2027'}`]);
      wsData.push([]); // Spacing

      wsData.push(['No', 'Tanggal', 'Jam Pelajaran', 'Mata Pelajaran', 'Materi Pembelajaran', 'Hambatan', 'Solusi']);
      
      const filteredJurnal = data.jurnal.filter((j) => j.kelas === data.setting.kelasWali);
      filteredJurnal.forEach((j, idx) => {
        const mName = mapelList.find((m) => m.id === j.mapelId)?.nama || '';
        wsData.push([
          idx + 1,
          j.tanggal,
          j.jam,
          mName,
          j.materi,
          j.hambatan || '',
          j.solusi || ''
        ]);
      });
    } else if (rekapTab === 'catatan') {
      wsData.push([`REKAPITULASI CATATAN / PERILAKU SISWA`]);
      wsData.push([`Kelas: ${data.setting.kelasWali} | Semester: ${catatanSemester} | Tahun Pelajaran: ${catatanTahunAjaran}`]);
      wsData.push([`Kategori: ${catatanKategori} | Periode: ${catatanStartDate || '-'} s.d. ${catatanEndDate || '-'}`]);
      wsData.push([]); // Spacing

      wsData.push(['No', 'Tanggal', 'Nama Siswa', 'NIS / NISN', 'Kelas', 'Kategori', 'Catatan Kejadian', 'Tindak Lanjut', 'Pencatat']);
      filteredCatatan.forEach((item, idx) => {
        wsData.push([
          idx + 1,
          item.tanggal,
          item.siswaNama,
          `${item.siswaNis} / ${item.siswaNisn}`,
          item.kelas,
          item.kategori,
          item.catatan,
          item.tindakLanjut || '',
          item.pencatat
        ]);
      });
    }

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Rekapitulasi');
    
    const categoryName = rekapTab === 'nilai' 
      ? `Nilai_${selectedKategori}_${selectedMapelId === 'Semua' ? 'SemuaMapel' : 'Mapel'}` 
      : rekapTab;
    const filename = `rekap_${categoryName}_${data.setting.kelasWali.replace(/\s+/g, '_')}.xlsx`;
    XLSX.writeFile(wb, filename);
  };

  // --- PRINT DOCUMENT ---
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Rekapitulasi Laporan Guru</h2>
          <p className="text-xs text-gray-500 mt-1">
            Unduh rekap presensi murid bulanan, rata-rata nilai, atau cetak lembar dokumen kurikulum
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowKopModal(true)}
            className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
            title="Edit kop identitas lembaga"
          >
            <Settings className="w-4 h-4 text-gray-500" />
            <span>Atur Kop Lembaga</span>
          </button>

          <button
            onClick={handleDownloadCSV}
            className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
            title="Unduh format data text CSV"
          >
            <Download className="w-4 h-4" />
            <span>Unduh (.CSV)</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
            title="Ekspor ke dokumen Microsoft Excel spreadsheet"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Ekspor Excel (.XLSX)</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* Printable CSS style overlay */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm 15mm 15mm 15mm;
          }
          body {
            background: white !important;
            color: black !important;
            font-family: 'Times New Roman', 'Arial', serif !important;
          }
          /* Hide non-printable panels */
          aside, header, .print\\:hidden, button, select, input, nav {
            display: none !important;
          }
          main {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
          }
          .print-container {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          /* Formal table borders */
          table {
            border-collapse: collapse !important;
            width: 100% !important;
          }
          table, th, td {
            border: 1px solid #000000 !important;
          }
          th {
            background-color: #f3f4f6 !important;
            color: #000000 !important;
            font-weight: bold !important;
          }
          tr {
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Tabs list */}
      <div className="flex border-b border-gray-150 gap-4 overflow-x-auto print:hidden">
        {[
          { id: 'presensi', label: 'Rekap Presensi', icon: Users },
          { id: 'nilai', label: 'Rekap Nilai Siswa', icon: BookOpen },
          { id: 'jurnal', label: 'Rekap Jurnal Mengajar', icon: FileText },
          { id: 'catatan', label: 'Rekap Catatan Siswa', icon: ClipboardList },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = rekapTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setRekapTab(tab.id as any)}
              className={`pb-3 text-sm font-bold flex items-center gap-2 transition-all border-b-2 cursor-pointer shrink-0 ${
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filters & Settings inside Rekap */}
      <div className="bg-white p-4 lg:p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-center gap-5">
          {rekapTab === 'presensi' && (
            <div className="flex flex-wrap items-center gap-4">
              {/* Filter Mode Toggle */}
              <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-xl border border-gray-150">
                <button
                  type="button"
                  onClick={() => setRekapMode('tunggal')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    rekapMode === 'tunggal'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-850'
                  }`}
                >
                  Bulan Tunggal
                </button>
                <button
                  type="button"
                  onClick={() => setRekapMode('rentang')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    rekapMode === 'rentang'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-855'
                  }`}
                >
                  Rentang Bulan
                </button>
              </div>

              {rekapMode === 'tunggal' ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pilih Bulan:</span>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-gray-200 focus:outline-none text-xs text-gray-900 bg-white font-semibold"
                  >
                    {monthsList.map((m) => (
                      <option key={m} value={m}>
                        {m === 'Semua' ? 'Semua Bulan' : m}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Dari:</span>
                  <select
                    value={startMonth}
                    onChange={(e) => setStartMonth(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-gray-200 focus:outline-none text-xs text-gray-900 bg-white font-semibold"
                  >
                    {monthsForRange.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>

                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">S.d:</span>
                  <select
                    value={endMonth}
                    onChange={(e) => setEndMonth(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-gray-200 focus:outline-none text-xs text-gray-900 bg-white font-semibold"
                  >
                    {monthsForRange.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {rekapTab === 'nilai' && (
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Kategori Asesmen:</span>
                <select
                  value={selectedKategori}
                  onChange={(e) => setSelectedKategori(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-gray-200 focus:outline-none text-xs text-gray-900 bg-white font-semibold"
                >
                  <option value="Semua">Semua Kategori (Rata-rata)</option>
                  <option value="UH">Ulangan Harian (UH)</option>
                  <option value="UTS">Asesmen Tengah Semester (UTS/ATS)</option>
                  <option value="UAS">Asesmen Akhir Semester (UAS/AAS)</option>
                  <option value="Tugas">Tugas / PR</option>
                  <option value="Praktik">Praktik / Proyek</option>
                </select>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Mata Pelajaran:</span>
                <select
                  value={selectedMapelId}
                  onChange={(e) => setSelectedMapelId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-gray-200 focus:outline-none text-xs text-gray-900 bg-white font-semibold"
                >
                  <option value="Semua">Semua Mata Pelajaran</option>
                  {mapelList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {rekapTab === 'catatan' && (
            <div className="flex flex-wrap items-center gap-4 text-xs">
              {/* Semester */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Semester:</span>
                <select
                  value={catatanSemester}
                  onChange={(e) => setCatatanSemester(e.target.value as any)}
                  className="px-2 py-1 rounded-lg border border-gray-200 focus:outline-none bg-white font-semibold text-gray-900"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>

              {/* Tahun Ajaran */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Tahun Pelajaran:</span>
                <input
                  type="text"
                  value={catatanTahunAjaran}
                  onChange={(e) => setCatatanTahunAjaran(e.target.value)}
                  placeholder="e.g. 2026/2027"
                  className="px-2 py-1 rounded-lg border border-gray-200 focus:outline-none bg-white font-semibold text-gray-900 w-24"
                />
              </div>

              {/* Pilih Siswa */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Siswa:</span>
                <select
                  value={catatanSiswaId}
                  onChange={(e) => setCatatanSiswaId(e.target.value)}
                  className="px-2 py-1 rounded-lg border border-gray-200 focus:outline-none bg-white font-semibold text-gray-900 max-w-[150px]"
                >
                  <option value="Semua">Semua Siswa</option>
                  {siswaList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama}
                    </option>
                  ))}
                </select>
              </div>

              {/* Jenis Catatan (Kategori) */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Jenis:</span>
                <select
                  value={catatanKategori}
                  onChange={(e) => setCatatanKategori(e.target.value)}
                  className="px-2 py-1 rounded-lg border border-gray-200 focus:outline-none bg-white font-semibold text-gray-900"
                >
                  <option value="Semua">Semua Jenis</option>
                  <option value="Positif">Positif (Prestasi)</option>
                  <option value="Negatif">Negatif (Hambatan/Pelanggaran)</option>
                  <option value="Netral">Netral (Sikap/Akademik)</option>
                </select>
              </div>

              {/* Rentang Tanggal */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Dari:</span>
                <input
                  type="date"
                  value={catatanStartDate}
                  onChange={(e) => setCatatanStartDate(e.target.value)}
                  className="px-2 py-1 rounded-lg border border-gray-200 focus:outline-none bg-white font-semibold text-gray-900"
                />
                <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">S.d:</span>
                <input
                  type="date"
                  value={catatanEndDate}
                  onChange={(e) => setCatatanEndDate(e.target.value)}
                  className="px-2 py-1 rounded-lg border border-gray-200 focus:outline-none bg-white font-semibold text-gray-900"
                />
              </div>

              {/* Urutan */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Urutan:</span>
                <select
                  value={catatanUrutan}
                  onChange={(e) => setCatatanUrutan(e.target.value as any)}
                  className="px-2 py-1 rounded-lg border border-gray-200 focus:outline-none bg-white font-semibold text-gray-900"
                >
                  <option value="terbaru">Terbaru</option>
                  <option value="terlama">Terlama</option>
                </select>
              </div>

              {/* Pencarian (Search Input) */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">Cari:</span>
                <input
                  type="text"
                  value={catatanSearch}
                  onChange={(e) => setCatatanSearch(e.target.value)}
                  placeholder="Cari siswa/catatan..."
                  className="px-2 py-1 rounded-lg border border-gray-200 focus:outline-none bg-white font-semibold text-gray-900 w-36"
                />
              </div>
            </div>
          )}

          {/* Tempat Penandatanganan input */}
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tempat TTD:</span>
            <div className="relative flex items-center">
              <input
                type="text"
                value={tempatTtdInput}
                onChange={(e) => handleTempatTtdChange(e.target.value)}
                placeholder="Contoh: Tulungagung"
                className="pl-3 pr-8 py-1.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs text-gray-900 bg-white w-44 font-semibold"
              />
              <span className="absolute right-2.5 text-gray-400">
                <MapPin className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-gray-400 font-medium sm:text-right">
          * Tempat TTD otomatis disimpan dan langsung diperbarui pada cetakan dokumen
        </div>
      </div>

      {/* Printable Report Document Card */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 lg:p-10 shadow-sm print-container">
        {/* Document Kop Surat (School Letterhead Style) */}
        <div className="flex items-center justify-between gap-4 border-b-4 border-double border-gray-900 pb-4 mb-8">
          {/* Left Logo: Pemda Logo */}
          <div className="w-16 h-20 flex-shrink-0 flex items-center justify-center">
            {data.setting.logoPemda ? (
              <img src={data.setting.logoPemda} alt="Logo Pemda" className="max-w-full max-h-full object-contain w-16 h-20" referrerPolicy="no-referrer" />
            ) : (
              <PemdaLogo className="w-16 h-20" />
            )}
          </div>

          {/* Center Text Header */}
          <div className="text-center flex-1 space-y-1">
            <h3 className="text-xs lg:text-sm font-bold text-gray-800 uppercase tracking-wide leading-tight">
              {data.setting.kopKabupaten || 'Pemerintah Kabupaten Tulungagung'}
            </h3>
            <h4 className="text-xs lg:text-sm font-bold text-gray-800 uppercase tracking-wide leading-tight">
              {data.setting.kopDinas || 'Dinas Pendidikan Pemuda dan Olahraga'}
            </h4>
            {data.setting.kopBaris3 && (
              <h5 className="text-[10px] lg:text-xs font-bold text-gray-800 uppercase tracking-wide leading-tight">
                {data.setting.kopBaris3}
              </h5>
            )}
            {data.setting.kopBaris4 && (
              <h5 className="text-[10px] lg:text-xs font-bold text-gray-800 uppercase tracking-wide leading-tight">
                {data.setting.kopBaris4}
              </h5>
            )}
            <h1 className="text-base lg:text-xl font-black text-gray-950 uppercase tracking-tight leading-none">
              {data.setting.namaSekolah || 'SD NEGERI 1 MOYOKETEN'}
            </h1>
            <p className="text-[10px] text-gray-600 font-semibold uppercase leading-tight mt-1 max-w-xl mx-auto">
              {data.setting.alamat || 'Sanggahan, Boyolali, Jawa Tengah'}
            </p>
            <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wider mt-1">
              Laporan Administrasi Pembelajaran &bull; Wali Kelas {data.setting.kelasWali}
            </div>
          </div>

          {/* Right Logo: School Logo */}
          <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center">
            {data.setting.logoSekolah ? (
              <img src={data.setting.logoSekolah} alt="Logo Sekolah" className="max-w-full max-h-full object-contain w-16 h-16" referrerPolicy="no-referrer" />
            ) : (
              <SchoolLogo className="w-16 h-16" />
            )}
          </div>
        </div>

        {/* Section Title */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-gray-900 uppercase tracking-tight">
              {rekapTab === 'presensi'
                ? `REKAPITULASI PRESENSI HARIAN MURID`
                : rekapTab === 'nilai'
                ? (selectedMapelId !== 'Semua'
                    ? `REKAPITULASI NILAI ${selectedKategori === 'Semua' ? 'ASESMEN' : getKategoriLabel(selectedKategori).toUpperCase()} - ${(mapelList.find(m => m.id === selectedMapelId)?.nama || '').toUpperCase()}`
                    : `REKAPITULASI NILAI ${selectedKategori === 'Semua' ? 'ASESMEN' : getKategoriLabel(selectedKategori).toUpperCase()} SISWA`)
                : rekapTab === 'jurnal'
                ? `REKAPITULASI CATATAN JURNAL MENGAJAR GURU`
                : `REKAP CATATAN SISWA`}
            </h3>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mt-0.5">
              Tahun Pelajaran {rekapTab === 'catatan' ? catatanTahunAjaran : (data.setting.tahunPelajaran || '2026/2027')} &bull; {
                rekapTab === 'presensi' 
                  ? (rekapMode === 'rentang' ? `Rentang: ${startMonth} s.d. ${endMonth}` : (selectedMonth !== 'Semua' ? `Bulan ${selectedMonth}` : 'Semua Sesi')) 
                  : rekapTab === 'nilai' 
                  ? `Kategori: ${selectedKategori === 'Semua' ? 'Semua Kategori' : getKategoriLabel(selectedKategori)} | Mapel: ${selectedMapelId === 'Semua' ? 'Semua Mapel' : mapelList.find(m => m.id === selectedMapelId)?.nama}`
                  : rekapTab === 'jurnal'
                  ? 'Semua Jurnal'
                  : `Semester: ${catatanSemester} | Jenis: ${catatanKategori === 'Semua' ? 'Semua Jenis' : catatanKategori}`
              }
            </p>
          </div>

          <div className="text-xs text-gray-500 font-semibold md:text-right">
            <div>Kelas Wali: <span className="text-gray-900 font-bold">{data.setting.kelasWali}</span></div>
            <div className="mt-0.5">Wali Kelas: <span className="text-gray-900 font-bold">{data.setting.namaGuru || 'BUDI SANTOSO, S.Pd.'}</span></div>
          </div>
        </div>

        {/* --- TAB CONTENT 1: ATTENDANCE TABLE --- */}
        {rekapTab === 'presensi' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border border-gray-200 border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-700 font-bold text-xs uppercase tracking-wider border-b border-gray-200">
                  <th className="py-2.5 px-4 text-center border-r border-gray-200 w-16">No</th>
                  <th className="py-2.5 px-4 border-r border-gray-200">Nama Siswa</th>
                  <th className="py-2.5 px-3 text-center border-r border-gray-200 w-24">Hadir (H)</th>
                  <th className="py-2.5 px-3 text-center border-r border-gray-200 w-24">Sakit (S)</th>
                  <th className="py-2.5 px-3 text-center border-r border-gray-200 w-24">Izin (I)</th>
                  <th className="py-2.5 px-3 text-center border-r border-gray-200 w-24">Alfa (A)</th>
                  <th className="py-2.5 px-4 text-center w-36">Persentase (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-xs text-gray-800 font-medium">
                {siswaList.map((siswa, idx) => {
                  const stats = getSiswaAbsensiCount(siswa.id);
                  return (
                    <tr key={siswa.id} className="hover:bg-gray-50/50">
                      <td className="py-2.5 px-4 text-center border-r border-gray-200 font-bold text-gray-400">{idx + 1}</td>
                      <td className="py-2.5 px-4 border-r border-gray-200 font-bold text-gray-900">{siswa.nama}</td>
                      <td className="py-2.5 px-3 text-center border-r border-gray-200 font-bold text-blue-600">{stats.H}</td>
                      <td className="py-2.5 px-3 text-center border-r border-gray-200 text-amber-600">{stats.S}</td>
                      <td className="py-2.5 px-3 text-center border-r border-gray-200 text-purple-600">{stats.I}</td>
                      <td className="py-2.5 px-3 text-center border-r border-gray-200 text-rose-600">{stats.A}</td>
                      <td className="py-2.5 px-4 text-center font-bold text-gray-900">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-black ${
                            stats.persen >= 90
                              ? 'bg-emerald-50 text-emerald-700'
                              : stats.persen >= 75
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {stats.persen}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* --- TAB CONTENT 2: GRADES MATRIX TABLE --- */}
        {rekapTab === 'nilai' && (
          selectedMapelId === 'Semua' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border border-gray-200 border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 font-bold text-[10px] uppercase tracking-wider border-b border-gray-200">
                    <th className="py-2.5 px-3 text-center border-r border-gray-200 w-12">No</th>
                    <th className="py-2.5 px-4 border-r border-gray-200 w-52">Nama Siswa</th>
                    {mapelList.map((m) => (
                      <th key={m.id} className="py-2.5 px-2 text-center border-r border-gray-200" title={m.nama}>
                        {m.kode}
                      </th>
                    ))}
                    <th className="py-2.5 px-3 text-center w-28">Rata-Rata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-xs text-gray-800 font-medium">
                  {siswaList.map((siswa, idx) => {
                    const gradesInfo = getSiswaGradesMap(siswa.id);
                    return (
                      <tr key={siswa.id} className="hover:bg-gray-50/50">
                        <td className="py-2.5 px-3 text-center border-r border-gray-200 font-bold text-gray-400">{idx + 1}</td>
                        <td className="py-2.5 px-4 border-r border-gray-200 font-bold text-gray-900">{siswa.nama}</td>
                        {mapelList.map((m) => {
                          const score = gradesInfo.averages[m.id] || 0;
                          return (
                            <td key={m.id} className="py-2.5 px-2 text-center border-r border-gray-200 font-mono">
                              {score === 0 ? (
                                <span className="text-gray-300">-</span>
                              ) : (
                                <span className={score < m.kkm ? 'text-rose-600 font-bold' : 'text-gray-800 font-semibold'}>
                                  {score}
                                </span>
                              )}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-3 text-center font-bold text-gray-900 font-mono bg-gray-50/30">
                          {gradesInfo.overallAverage || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            activeAssessments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border border-gray-200 border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-700 font-bold text-[10px] uppercase tracking-wider border-b border-gray-200">
                      <th className="py-2.5 px-3 text-center border-r border-gray-200 w-12">No</th>
                      <th className="py-2.5 px-4 border-r border-gray-200 w-52">Nama Siswa</th>
                      {activeAssessments.map((n) => (
                        <th key={n.id} className="py-2.5 px-3 text-center border-r border-gray-200" title={`${n.bab} (${n.kategori})`}>
                          <div className="font-bold truncate max-w-[120px]">{n.bab}</div>
                          <div className="text-[8px] text-gray-400 mt-0.5">{n.kategori} &bull; {n.tanggal}</div>
                        </th>
                      ))}
                      <th className="py-2.5 px-3 text-center w-28">Rata-Rata</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-xs text-gray-800 font-medium">
                    {siswaList.map((siswa, idx) => {
                      const scoresInfo = getSiswaAssessmentScores(siswa.id);
                      const activeMapel = mapelList.find(m => m.id === selectedMapelId);
                      const kkm = activeMapel ? activeMapel.kkm : 70;
                      return (
                        <tr key={siswa.id} className="hover:bg-gray-50/50">
                          <td className="py-2.5 px-3 text-center border-r border-gray-200 font-bold text-gray-400">{idx + 1}</td>
                          <td className="py-2.5 px-4 border-r border-gray-200 font-bold text-gray-900">{siswa.nama}</td>
                          {activeAssessments.map((n) => {
                            const score = scoresInfo.scores[n.id] || 0;
                            return (
                              <td key={n.id} className="py-2.5 px-3 text-center border-r border-gray-200 font-mono">
                                {score === 0 ? (
                                  <span className="text-gray-300">-</span>
                                ) : (
                                  <span className={score < kkm ? 'text-rose-600 font-bold' : 'text-gray-800 font-semibold'}>
                                    {score}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                          <td className="py-2.5 px-3 text-center font-bold text-gray-900 font-mono bg-gray-50/30">
                            {scoresInfo.average || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center bg-white border border-dashed border-gray-200 rounded-2xl">
                <p className="text-sm font-semibold">Belum ada data nilai yang diinput</p>
                <p className="text-xs text-gray-400 mt-1">
                  Tidak ada rekaman nilai untuk kategori &apos;{getKategoriLabel(selectedKategori)}&apos; pada mata pelajaran ini di kelas {data.setting.kelasWali}.
                </p>
              </div>
            )
          )
        )}

        {/* --- TAB CONTENT 3: DAILY TEACHING JOURNAL LOGS --- */}
        {rekapTab === 'jurnal' && (
          <div className="space-y-6">
            {data.jurnal.filter((j) => j.kelas === data.setting.kelasWali).length > 0 ? (
              data.jurnal
                .filter((j) => j.kelas === data.setting.kelasWali)
                .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
                .map((j, index) => {
                  const mapelObj = mapelList.find((m) => m.id === j.mapelId);
                  return (
                    <div
                      key={j.id}
                      className="p-4 border border-gray-200 rounded-xl space-y-2 text-xs leading-relaxed"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-150 pb-2">
                        <span className="font-bold text-gray-900">
                          {index + 1}. {j.tanggal} &bull; Jam ke-{j.jam}
                        </span>
                        <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-bold">
                          {mapelObj ? mapelObj.nama : 'Mata Pelajaran'}
                        </span>
                      </div>

                      <div className="text-gray-800">
                        <strong>Materi:</strong> {j.materi}
                      </div>

                      {j.hambatan && (
                        <div className="text-rose-800">
                          <strong>Hambatan:</strong> {j.hambatan}
                        </div>
                      )}

                      {j.solusi && (
                        <div className="text-emerald-800">
                          <strong>Tindak Lanjut / Solusi:</strong> {j.solusi}
                        </div>
                      )}
                    </div>
                  );
                })
            ) : (
              <div className="text-center py-12 text-gray-400">
                Belum ada catatan jurnal mengajar pada kelas ini.
              </div>
            )}
          </div>
        )}

        {/* --- TAB CONTENT 4: STUDENT RECORDS TABLE (CATATAN) --- */}
        {rekapTab === 'catatan' && (
          <div className="space-y-4">
            {filteredCatatan.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-2 border-gray-800 border-collapse print:text-black">
                  <thead>
                    <tr className="bg-slate-100 text-gray-850 font-extrabold text-xs uppercase border-b-2 border-gray-800">
                      <th className="py-3 px-3 text-center border-r border-gray-800 w-12 print:text-black">No</th>
                      <th className="py-3 px-3 border-r border-gray-800 w-28 print:text-black text-center">Tanggal</th>
                      <th className="py-3 px-4 border-r border-gray-800 w-48 print:text-black">Identitas Siswa</th>
                      <th className="py-3 px-3 border-r border-gray-800 w-28 text-center print:text-black">Jenis</th>
                      <th className="py-3 px-4 border-r border-gray-800 print:text-black">Deskripsi Catatan Kejadian</th>
                      <th className="py-3 px-4 border-r border-gray-800 print:text-black">Tindak Lanjut / Bimbingan</th>
                      <th className="py-3 px-4 print:text-black w-36">Guru Pencatat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 text-xs text-gray-900 font-medium">
                    {filteredCatatan.map((item, idx) => {
                      return (
                        <tr key={item.id} className="hover:bg-gray-50/40 print:hover:bg-transparent">
                          <td className="py-3 px-3 text-center border-r border-gray-800 font-bold text-gray-500 print:text-black">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3 border-r border-gray-800 text-center font-mono whitespace-nowrap print:text-black">
                            {item.tanggal}
                          </td>
                          <td className="py-3 px-4 border-r border-gray-800 print:text-black">
                            <div className="font-bold text-gray-950 print:text-black">{item.siswaNama}</div>
                            <div className="text-[10px] text-gray-500 font-semibold mt-0.5 print:text-black">
                              NIS/NISN: {item.siswaNis} / {item.siswaNisn}
                            </div>
                          </td>
                          <td className="py-3 px-3 border-r border-gray-800 text-center print:text-black">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${
                                item.kategori === 'Positif'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 print:bg-transparent print:border-gray-400 print:text-black'
                                  : item.kategori === 'Negatif'
                                  ? 'bg-rose-50 text-rose-800 border-rose-200 print:bg-transparent print:border-gray-400 print:text-black'
                                  : 'bg-blue-50 text-blue-800 border-blue-200 print:bg-transparent print:border-gray-400 print:text-black'
                              }`}
                            >
                              {item.kategori}
                            </span>
                          </td>
                          <td className="py-3 px-4 border-r border-gray-800 text-gray-850 leading-relaxed print:text-black">
                            {item.catatan}
                          </td>
                          <td className="py-3 px-4 border-r border-gray-800 text-gray-800 leading-relaxed print:text-black font-semibold italic">
                            {item.tindakLanjut || <span className="text-gray-300 font-normal not-italic print:text-black">-</span>}
                          </td>
                          <td className="py-3 px-4 print:text-black text-gray-800">
                            {item.pencatat}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500 flex flex-col items-center justify-center bg-white border border-dashed border-gray-200 rounded-2xl">
                <AlertCircle className="w-10 h-10 text-amber-500 mb-2.5" />
                <p className="text-sm font-extrabold text-gray-850"> Tidak ada data catatan siswa pada periode ini </p>
                <p className="text-xs text-gray-400 mt-1">
                  Silakan sesuaikan filter pencarian, rentang tanggal, atau jenis kategori catatan Anda.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Document Footer Signatures (Official Indonesian School Style) */}
        <div className="mt-14 pt-8 border-t border-gray-100 grid grid-cols-2 gap-6 text-center text-xs leading-none relative">
          
          {data.setting.ttdPosisi === 'kiri' ? (
            <>
              {/* Left Column: Kepala Sekolah Block */}
              <div className="space-y-4 relative flex flex-col items-center justify-center">
                <div className="font-semibold text-gray-500">
                  Mengetahui,<br/>
                  {data.setting.kepsekJabatan || 'Kepala Sekolah'}
                </div>
                
                {/* Signature & Stamp Area */}
                <div className="h-28 w-full flex items-center justify-center relative my-1">
                  {/* Behind Stamp */}
                  {data.setting.stempelSekolah && data.setting.stempelPosisi === 'belakang_ttd' && (
                    <div 
                      className="absolute pointer-events-none transition-all"
                      style={{
                        width: `${data.setting.stempelUkur || 130}px`,
                        opacity: (data.setting.stempelTransparansi !== undefined ? data.setting.stempelTransparansi : 75) / 100,
                        zIndex: 0,
                        transform: `translate(${Number(data.setting.stempelOffsetX || 0)}px, ${Number(data.setting.stempelOffsetY || 0)}px) rotate(${Number(data.setting.stempelRotasi || 0)}deg)`
                      }}
                    >
                      <img 
                        src={data.setting.stempelSekolah} 
                        alt="Stempel Sekolah" 
                        referrerPolicy="no-referrer"
                        className="w-full object-contain filter drop-shadow-sm"
                      />
                    </div>
                  )}

                  {/* Signature Image */}
                  <div className="relative z-10 flex items-center justify-center">
                    {data.setting.ttdKepsek ? (
                      <img 
                        src={data.setting.ttdKepsek} 
                        alt="Tanda Tangan Kepala Sekolah" 
                        referrerPolicy="no-referrer"
                        className="object-contain"
                        style={{ 
                          width: `${data.setting.ttdUkur || 130}px`,
                          maxHeight: '110px'
                        }}
                      />
                    ) : (
                      <div className="h-20"></div>
                    )}
                  </div>

                  {/* Stamp Above */}
                  {data.setting.stempelSekolah && data.setting.stempelPosisi === 'atas_ttd' && (
                    <div 
                      className="absolute bottom-full left-1/2 transform mb-1 transition-all"
                      style={{
                        width: `${data.setting.stempelUkur || 130}px`,
                        opacity: (data.setting.stempelTransparansi !== undefined ? data.setting.stempelTransparansi : 75) / 100,
                        zIndex: 15,
                        transform: `translate(calc(-50% + ${Number(data.setting.stempelOffsetX || 0)}px), ${Number(data.setting.stempelOffsetY || 0)}px) rotate(${Number(data.setting.stempelRotasi || 0)}deg)`
                      }}
                    >
                      <img 
                        src={data.setting.stempelSekolah} 
                        alt="Stempel Sekolah" 
                        referrerPolicy="no-referrer"
                        className="w-full object-contain"
                      />
                    </div>
                  )}

                  {/* Stamp Side */}
                  {data.setting.stempelSekolah && data.setting.stempelPosisi === 'samping_ttd' && (
                    <div 
                      className="absolute transition-all"
                      style={{
                        width: `${data.setting.stempelUkur || 130}px`,
                        opacity: (data.setting.stempelTransparansi !== undefined ? data.setting.stempelTransparansi : 75) / 100,
                        zIndex: 15,
                        transform: `translate(calc(100px + ${Number(data.setting.stempelOffsetX || 0)}px), calc(-50% + ${Number(data.setting.stempelOffsetY || 0)}px)) rotate(${Number(data.setting.stempelRotasi || 0)}deg)`
                      }}
                    >
                      <img 
                        src={data.setting.stempelSekolah} 
                        alt="Stempel Sekolah" 
                        referrerPolicy="no-referrer"
                        className="w-full object-contain"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="font-bold text-gray-950 underline decoration-gray-900 decoration-1">
                    {data.setting.namaKepsek || 'Dra. SITI RAHAYU'}{data.setting.kepsekGelar ? `, ${data.setting.kepsekGelar}` : ''}
                  </div>
                  <div className="text-gray-500 text-[10px] font-semibold">
                    NIP. {data.setting.nipKepsek || '-'}
                  </div>
                </div>
              </div>

              {/* Right Column: Wali Kelas Block */}
              <div className="space-y-4 flex flex-col items-center justify-center">
                <div className="font-semibold text-gray-500">
                  {tempatTtdInput || data.setting.tempatTtd || 'Tulungagung'}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/>Wali Kelas {data.setting.kelasWali}
                </div>
                <div className="h-28 flex items-center justify-center">
                  {data.setting.ttdGuru ? (
                    <img 
                      src={data.setting.ttdGuru} 
                      alt="Tanda Tangan Wali Kelas" 
                      referrerPolicy="no-referrer"
                      className="object-contain"
                      style={{ 
                        width: `${data.setting.ttdGuruUkur || 120}px`,
                        maxHeight: '110px'
                      }}
                    />
                  ) : (
                    <div className="h-20"></div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="font-bold text-gray-950 underline decoration-gray-900 decoration-1">
                    {data.setting.namaGuru || 'BUDI SANTOSO, S.Pd.'}
                  </div>
                  <div className="text-gray-500 text-[10px] font-semibold">
                    NIP. {data.setting.nipGuru || '-'}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Default Style (Kepsek on right, Wali Kelas on left) */}
              {/* Left Column: Wali Kelas Block */}
              <div className="space-y-4 flex flex-col items-center justify-center">
                <div className="font-semibold text-gray-500">
                  {tempatTtdInput || data.setting.tempatTtd || 'Tulungagung'}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/>Wali Kelas {data.setting.kelasWali}
                </div>
                <div className="h-28 flex items-center justify-center">
                  {data.setting.ttdGuru ? (
                    <img 
                      src={data.setting.ttdGuru} 
                      alt="Tanda Tangan Wali Kelas" 
                      referrerPolicy="no-referrer"
                      className="object-contain"
                      style={{ 
                        width: `${data.setting.ttdGuruUkur || 120}px`,
                        maxHeight: '110px'
                      }}
                    />
                  ) : (
                    <div className="h-20"></div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="font-bold text-gray-950 underline decoration-gray-900 decoration-1">
                    {data.setting.namaGuru || 'BUDI SANTOSO, S.Pd.'}
                  </div>
                  <div className="text-gray-500 text-[10px] font-semibold">
                    NIP. {data.setting.nipGuru || '-'}
                  </div>
                </div>
              </div>

              {/* Right Column: Kepala Sekolah Block */}
              <div className="space-y-4 relative flex flex-col items-center justify-center">
                <div className="font-semibold text-gray-500">
                  Mengetahui,<br/>
                  {data.setting.kepsekJabatan || 'Kepala Sekolah'}
                </div>
                
                {/* Signature & Stamp Area */}
                <div className="h-28 w-full flex items-center justify-center relative my-1">
                  {/* Behind Stamp */}
                  {data.setting.stempelSekolah && data.setting.stempelPosisi === 'belakang_ttd' && (
                    <div 
                      className="absolute pointer-events-none transition-all"
                      style={{
                        width: `${data.setting.stempelUkur || 130}px`,
                        opacity: (data.setting.stempelTransparansi !== undefined ? data.setting.stempelTransparansi : 75) / 100,
                        zIndex: 0,
                        transform: `translate(${Number(data.setting.stempelOffsetX || 0)}px, ${Number(data.setting.stempelOffsetY || 0)}px) rotate(${Number(data.setting.stempelRotasi || 0)}deg)`
                      }}
                    >
                      <img 
                        src={data.setting.stempelSekolah} 
                        alt="Stempel Sekolah" 
                        referrerPolicy="no-referrer"
                        className="w-full object-contain filter drop-shadow-sm"
                      />
                    </div>
                  )}

                  {/* Signature Image */}
                  <div className="relative z-10 flex items-center justify-center">
                    {data.setting.ttdKepsek ? (
                      <img 
                        src={data.setting.ttdKepsek} 
                        alt="Tanda Tangan Kepala Sekolah" 
                        referrerPolicy="no-referrer"
                        className="object-contain"
                        style={{ 
                          width: `${data.setting.ttdUkur || 130}px`,
                          maxHeight: '110px'
                        }}
                      />
                    ) : (
                      <div className="h-20"></div>
                    )}
                  </div>

                  {/* Stamp Above */}
                  {data.setting.stempelSekolah && data.setting.stempelPosisi === 'atas_ttd' && (
                    <div 
                      className="absolute bottom-full left-1/2 transform mb-1 transition-all"
                      style={{
                        width: `${data.setting.stempelUkur || 130}px`,
                        opacity: (data.setting.stempelTransparansi !== undefined ? data.setting.stempelTransparansi : 75) / 100,
                        zIndex: 15,
                        transform: `translate(calc(-50% + ${Number(data.setting.stempelOffsetX || 0)}px), ${Number(data.setting.stempelOffsetY || 0)}px) rotate(${Number(data.setting.stempelRotasi || 0)}deg)`
                      }}
                    >
                      <img 
                        src={data.setting.stempelSekolah} 
                        alt="Stempel Sekolah" 
                        referrerPolicy="no-referrer"
                        className="w-full object-contain"
                      />
                    </div>
                  )}

                  {/* Stamp Side */}
                  {data.setting.stempelSekolah && data.setting.stempelPosisi === 'samping_ttd' && (
                    <div 
                      className="absolute transition-all"
                      style={{
                        width: `${data.setting.stempelUkur || 130}px`,
                        opacity: (data.setting.stempelTransparansi !== undefined ? data.setting.stempelTransparansi : 75) / 100,
                        zIndex: 15,
                        transform: `translate(calc(100px + ${Number(data.setting.stempelOffsetX || 0)}px), calc(-50% + ${Number(data.setting.stempelOffsetY || 0)}px)) rotate(${Number(data.setting.stempelRotasi || 0)}deg)`
                      }}
                    >
                      <img 
                        src={data.setting.stempelSekolah} 
                        alt="Stempel Sekolah" 
                        referrerPolicy="no-referrer"
                        className="w-full object-contain"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="font-bold text-gray-950 underline decoration-gray-900 decoration-1">
                    {data.setting.namaKepsek || 'Dra. SITI RAHAYU'}{data.setting.kepsekGelar ? `, ${data.setting.kepsekGelar}` : ''}
                  </div>
                  <div className="text-gray-500 text-[10px] font-semibold">
                    NIP. {data.setting.nipKepsek || '-'}
                  </div>
                </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* Modal Edit Kop Identitas Lembaga */}
      {showKopModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-900 leading-tight">Pengaturan Kop Identitas Lembaga</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Sesuaikan teks kop surat laporan dan upload file logo</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowKopModal(false)}
                className="p-1.5 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-xl transition-all cursor-pointer animate-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSaveKop} className="p-6 space-y-6 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Kabupaten */}
                <div>
                  <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                    Nama Pemda / Kabupaten
                  </label>
                  <input
                    type="text"
                    value={kopKabupaten}
                    onChange={(e) => setKopKabupaten(e.target.value)}
                    placeholder="Contoh: Pemerintah Kabupaten Tulungagung"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-955 font-medium"
                    required
                  />
                </div>

                {/* Dinas */}
                <div>
                  <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                    Nama Dinas / Lembaga
                  </label>
                  <input
                    type="text"
                    value={kopDinas}
                    onChange={(e) => setKopDinas(e.target.value)}
                    placeholder="Contoh: Dinas Pendidikan Pemuda dan Olahraga"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-955 font-medium"
                    required
                  />
                </div>

                {/* Baris 3 */}
                <div>
                  <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                    Kop Baris 3 (Opsional)
                  </label>
                  <input
                    type="text"
                    value={kopBaris3}
                    onChange={(e) => setKopBaris3(e.target.value)}
                    placeholder="Contoh: UNIT PELAYANAN ADMINISTRASI SATUAN PENDIDIKAN"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-955 font-medium"
                  />
                </div>

                {/* Baris 4 */}
                <div>
                  <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                    Kop Baris 4 (Opsional)
                  </label>
                  <input
                    type="text"
                    value={kopBaris4}
                    onChange={(e) => setKopBaris4(e.target.value)}
                    placeholder="Contoh: KECAMATAN BOYOLANGU"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-955 font-medium"
                  />
                </div>

                {/* Nama Sekolah */}
                <div>
                  <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                    Nama Sekolah
                  </label>
                  <input
                    type="text"
                    value={kopNamaSekolah}
                    onChange={(e) => setKopNamaSekolah(e.target.value)}
                    placeholder="Contoh: SD NEGERI 1 MOYOKETEN"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-955 font-medium"
                    required
                  />
                </div>

                {/* Alamat */}
                <div>
                  <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                    Alamat Lengkap Sekolah
                  </label>
                  <input
                    type="text"
                    value={kopAlamat}
                    onChange={(e) => setKopAlamat(e.target.value)}
                    placeholder="Alamat sekolah..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm text-gray-955 font-medium"
                    required
                  />
                </div>
              </div>

              {/* LOGO UPLOAD SECTION */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                {/* Logo Pemda */}
                <div className="space-y-3">
                  <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider">
                    Logo Pemda (Kiri)
                  </label>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-200/60">
                    <div className="w-16 h-20 bg-white border border-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 p-1">
                      {tempLogoPemda ? (
                        <img src={tempLogoPemda} alt="Preview Pemda" className="max-w-full max-h-full object-contain" />
                      ) : (
                        <PemdaLogo className="w-12 h-16" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="relative inline-flex items-center justify-center px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition-all cursor-pointer">
                        <Upload className="w-3.5 h-3.5 mr-1.5" />
                        <span>Pilih Gambar</span>
                        <input
                          type="file"
                          accept="image/png, image/jpeg, image/jpg"
                          onChange={handleLogoPemdaUpload}
                          className="hidden"
                        />
                      </label>
                      {tempLogoPemda && (
                        <button
                          type="button"
                          onClick={() => setTempLogoPemda(undefined)}
                          className="flex items-center text-rose-600 hover:text-rose-700 text-[11px] font-bold transition-all cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Gunakan Default
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Logo Sekolah */}
                <div className="space-y-3">
                  <label className="block text-xs font-extrabold text-gray-500 uppercase tracking-wider">
                    Logo Sekolah (Kanan)
                  </label>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-200/60">
                    <div className="w-16 h-16 bg-white border border-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 p-1">
                      {tempLogoSekolah ? (
                        <img src={tempLogoSekolah} alt="Preview Sekolah" className="max-w-full max-h-full object-contain" />
                      ) : (
                        <SchoolLogo className="w-12 h-12" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="relative inline-flex items-center justify-center px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition-all cursor-pointer">
                        <Upload className="w-3.5 h-3.5 mr-1.5" />
                        <span>Pilih Gambar</span>
                        <input
                          type="file"
                          accept="image/png, image/jpeg, image/jpg"
                          onChange={handleLogoSekolahUpload}
                          className="hidden"
                        />
                      </label>
                      {tempLogoSekolah && (
                        <button
                          type="button"
                          onClick={() => setTempLogoSekolah(undefined)}
                          className="flex items-center text-rose-600 hover:text-rose-700 text-[11px] font-bold transition-all cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Gunakan Default
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowKopModal(false)}
                  className="px-4 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-bold rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer"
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
