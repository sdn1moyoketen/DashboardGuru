import { Download, Plus, Trash2, Upload } from "lucide-react";

interface GuruToolbarProps {
  isAdmin: boolean;
  guruCount: number;

  onDeleteAll: () => void;
  onExport: () => void;
  onImport: () => void;
  onTambah: () => void;
}

export default function GuruToolbar({
  isAdmin,
  guruCount,
  onDeleteAll,
  onExport,
  onImport,
  onTambah,
}: GuruToolbarProps) {

  if (!isAdmin) return null;

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">

      {guruCount > 0 && (
        <button
          onClick={onDeleteAll}
          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2 transition-all"
        >
          <Trash2 className="w-4 h-4" />
          Hapus Semua
        </button>
      )}

      <button
        onClick={onExport}
        className="px-4 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-xl flex items-center gap-2 transition-all"
      >
        <Download className="w-4 h-4" />
        Export Excel
      </button>

      <button
        onClick={onImport}
        className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-2 transition-all"
      >
        <Upload className="w-4 h-4" />
        Impor Massal
      </button>

      <button
        onClick={onTambah}
        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl flex items-center gap-2 shadow-md transition-all"
      >
        <Plus className="w-4 h-4" />
        Tambah Guru
      </button>

    </div>
  );
}