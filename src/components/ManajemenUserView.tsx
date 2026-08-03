import React, { useState, useEffect } from 'react';
import { 
  UserCheck, Plus, Search, Edit2, Trash2, Shield, User,
  CheckCircle, AlertCircle, RefreshCw, X, Eye, EyeOff, Key
} from 'lucide-react';
import { AppData } from '../types';

interface UserItem {
  id: string;
  nama: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  status: 'aktif' | 'nonaktif';
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
}

interface ManajemenUserViewProps {
  currentUser: { id: string; username: string; nama: string; role: 'admin' | 'user' } | null;
  fullData: AppData;
  onSaveFullData: (newData: AppData) => void;
}

export default function ManajemenUserView({ currentUser, fullData, onSaveFullData }: ManajemenUserViewProps) {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [formData, setFormData] = useState({
    nama: '',
    username: '',
    email: '',
    password: '',
    role: 'user' as 'admin' | 'user',
    status: 'aktif' as 'aktif' | 'nonaktif'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        const errObj = await response.json();
        setError(errObj.error || 'Gagal memuat daftar pengguna.');
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Koneksi terputus. Gagal memuat data dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openAddModal = () => {
    setEditingUser(null);
    setFormData({
      nama: '',
      username: '',
      email: '',
      password: '',
      role: 'user',
      status: 'aktif'
    });
    setFormError(null);
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const openEditModal = (user: UserItem) => {
    setEditingUser(user);
    setFormData({
      nama: user.nama,
      username: user.username,
      email: user.email || '',
      password: '', // blank by default for edit
      role: user.role,
      status: user.status
    });
    setFormError(null);
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Basic client validation
    if (!formData.nama.trim()) {
      setFormError('Nama lengkap wajib diisi.');
      return;
    }
    if (!formData.username.trim()) {
      setFormError('Username wajib diisi.');
      return;
    }
    if (!editingUser && !formData.password) {
      setFormError('Password wajib diisi untuk pengguna baru.');
      return;
    }

    setLoading(true);

    try {
      const url = editingUser 
        ? `/api/admin/users/${editingUser.id}` 
        : '/api/admin/users';
      
      const method = editingUser ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        setSuccessMessage(editingUser ? 'Akun pengguna berhasil diperbarui.' : 'Akun pengguna baru berhasil dibuat.');
        setTimeout(() => setSuccessMessage(null), 4000);
        setIsModalOpen(false);
        fetchUsers();
      } else {
        setFormError(result.error || 'Terjadi kesalahan saat memproses permintaan.');
      }
    } catch (err) {
      console.error('Error saving user:', err);
      setFormError('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (user: UserItem) => {
    if (user.id === currentUser?.id) {
      alert('Anda tidak dapat menghapus akun Anda sendiri yang sedang digunakan.');
      return;
    }

    if (!confirm(`Apakah Anda yakin ingin menghapus akun pengguna "${user.nama}" (@${user.username})? Semua data sesi pengguna ini akan berakhir.`)) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setSuccessMessage('Akun pengguna berhasil dihapus.');
        setTimeout(() => setSuccessMessage(null), 4000);
        fetchUsers();
      } else {
        const result = await response.json();
        alert(result.error || 'Gagal menghapus pengguna.');
      }
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (user.email && user.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-150 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-xl font-black text-gray-950 tracking-tight flex items-center gap-2">
            <UserCheck className="w-5.5 h-5.5 text-emerald-600" />
            <span>Manajemen Pengguna</span>
          </h1>
          <p className="text-xs text-gray-500 font-semibold">
            Kelola hak akses akun administrator dan guru untuk mengamankan data sekolah
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchUsers}
            className="p-2.5 text-gray-500 hover:text-emerald-700 bg-gray-50 hover:bg-emerald-50 rounded-xl border border-gray-150 transition-colors cursor-pointer"
            title="Muat Ulang"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openAddModal}
            className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/10 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pengguna</span>
          </button>
        </div>
      </div>

      {/* Success and Error Alerts */}
      {successMessage && (
        <div className="flex items-center gap-2 p-4 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-2xl animate-in slide-in-from-top-2">
          <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-4 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-100 rounded-2xl animate-in slide-in-from-top-2">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* List / Grid Layout with Search */}
      <div className="bg-white rounded-3xl border border-gray-150 shadow-sm overflow-hidden">
        {/* Search Header */}
        <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-xs">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Cari nama, username, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 focus:border-emerald-500 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/5"
            />
          </div>
          <div className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">
            Total Akun: {filteredUsers.length}
          </div>
        </div>

        {/* User Table (Desktop) / Cards (Mobile) */}
        {loading && users.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-gray-500 font-semibold">Menghubungkan &amp; Mengambil data...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-gray-500 text-xs font-semibold">
            {searchQuery ? 'Tidak ada pengguna yang cocok dengan pencarian Anda.' : 'Belum ada pengguna terdaftar.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* Table layout */}
            <table className="w-full text-left border-collapse min-w-[700px] hidden md:table">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="p-4 pl-6">Pengguna</th>
                  <th className="p-4">Peran (Role)</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Login Terakhir</th>
                  <th className="p-4 pr-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-semibold text-gray-700">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8.5 h-8.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/50 flex items-center justify-center font-bold text-sm shrink-0">
                          {user.nama.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-gray-950 text-sm flex items-center gap-1.5">
                            <span>{user.nama}</span>
                            {user.id === currentUser?.id && (
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 border border-emerald-200/50 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Anda</span>
                            )}
                          </div>
                          <div className="text-[10px] text-gray-400 font-mono">@{user.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {user.role === 'admin' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-100 rounded-full font-bold text-[10px] uppercase tracking-wider">
                          <Shield className="w-3 h-3 text-rose-500" />
                          <span>Administrator</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-bold text-[10px] uppercase tracking-wider">
                          <User className="w-3 h-3 text-blue-500" />
                          <span>Guru (User)</span>
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-gray-500 font-medium truncate max-w-[150px]">{user.email || '-'}</td>
                    <td className="p-4">
                      {user.status === 'aktif' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full font-bold text-[10px] uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>Aktif</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 text-gray-400 border border-gray-200 rounded-full font-bold text-[10px] uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                          <span>Nonaktif</span>
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-gray-500 text-[11px] font-mono">
                      {user.lastLogin 
                        ? new Date(user.lastLogin).toLocaleString('id-ID', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          }) 
                        : 'Belum pernah login'}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(user)}
                          className="p-2 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-100 rounded-lg transition-all cursor-pointer"
                          title="Ubah Profil & Hak Akses"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="p-2 text-gray-500 hover:text-rose-700 hover:bg-rose-50 border border-gray-100 hover:border-rose-100 rounded-lg transition-all cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                          title="Hapus Akun Pengguna"
                          disabled={user.id === currentUser?.id}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile Cards (shown on mobile layout instead of table) */}
            <div className="md:hidden divide-y divide-gray-150 text-xs">
              {filteredUsers.map((user) => (
                <div key={user.id} className="p-4 space-y-3.5 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-bold text-sm shrink-0">
                        {user.nama.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-gray-950 flex items-center gap-1">
                          <span>{user.nama}</span>
                          {user.id === currentUser?.id && (
                            <span className="text-[8px] bg-emerald-100 text-emerald-800 border border-emerald-200/50 px-1 py-0.5 rounded font-black uppercase">Anda</span>
                          )}
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono">@{user.username}</div>
                      </div>
                    </div>
                    <div>
                      {user.role === 'admin' ? (
                        <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-full font-bold text-[9px] uppercase tracking-wider">
                          Admin
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-bold text-[9px] uppercase tracking-wider">
                          Guru
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-2 border-t border-gray-50 pt-2 text-[11px] font-semibold text-gray-500">
                    <div>
                      <div className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Email</div>
                      <div className="text-gray-700 font-medium truncate pr-2">{user.email || '-'}</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Status</div>
                      <div className="pt-0.5">
                        {user.status === 'aktif' ? (
                          <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-[9px] font-black uppercase">Aktif</span>
                        ) : (
                          <span className="px-1.5 py-0.5 bg-gray-50 text-gray-400 border border-gray-200 rounded-full text-[9px] font-black uppercase">Mati</span>
                        )}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Login Terakhir</div>
                      <div className="text-gray-700 font-mono">
                        {user.lastLogin 
                          ? new Date(user.lastLogin).toLocaleString('id-ID', {
                              day: 'numeric', month: 'short', year: 'numeric',
                              hour: '2-digit', minute: '2-digit'
                            }) 
                          : 'Belum pernah login'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-gray-50">
                    <button
                      onClick={() => openEditModal(user)}
                      className="px-3 py-1.5 text-xs text-gray-600 hover:text-emerald-700 border border-gray-200 rounded-lg flex items-center gap-1 transition-all"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Ubah</span>
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user)}
                      className="px-3 py-1.5 text-xs text-rose-600 hover:text-rose-800 border border-rose-100 hover:bg-rose-50 rounded-lg flex items-center gap-1 transition-all disabled:opacity-30"
                      disabled={user.id === currentUser?.id}
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal: Tambah & Edit Pengguna */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-6 shadow-2xl border border-gray-100 overflow-y-auto max-h-[90vh] animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-700">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {editingUser ? 'Ubah Profil & Hak Akses' : 'Tambah Pengguna Baru'}
                  </h3>
                  <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider">
                    {editingUser ? `Mengedit Akun @${editingUser.username}` : 'Konfigurasi Akun Pengguna Baru'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="flex items-center gap-2 p-3.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-100 rounded-xl">
                <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nama Lengkap */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    placeholder="Contoh: Sri Utami, S.Pd."
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none"
                    required
                  />
                </div>

                {/* Username */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Username
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="contoh: sri_utami"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none"
                    required
                    disabled={!!editingUser} // cannot edit username once set to maintain audit log consistency
                  />
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="sri@sekolah.sch.id"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none"
                  />
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center justify-between">
                    <span>Password {editingUser && '(Isi untuk Ganti)'}</span>
                    {editingUser && <span className="text-[9px] text-amber-600 font-bold lowercase tracking-normal">Kosongkan jika tidak diubah</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder={editingUser ? 'Password Baru' : 'Sandi Akun Baru'}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none"
                      required={!editingUser}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Role Select */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Peran Hak Akses (Role)
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'user' })}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none cursor-pointer"
                    disabled={editingUser?.id === currentUser?.id} // prevent self-demoting
                  >
                    <option value="user">Guru (Akses Normal)</option>
                    <option value="admin">Administrator (Akses Penuh)</option>
                  </select>
                </div>

                {/* Status Select */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Status Akun
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'aktif' | 'nonaktif' })}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none cursor-pointer"
                    disabled={editingUser?.id === currentUser?.id} // prevent self-deactivating
                  >
                    <option value="aktif">Aktif (Diberikan Akses)</option>
                    <option value="nonaktif">Nonaktif (Blokir Akses)</option>
                  </select>
                </div>
              </div>

              {/* Prevent Lockout warning */}
              {editingUser?.id === currentUser?.id && (
                <div className="p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-[10px] font-semibold flex items-center gap-1.5 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
                  <span>Anda sedang mengedit akun sendiri. Perubahan peran (role) dan status dinonaktifkan untuk mencegah Anda keluar atau terkunci dari sistem administrator.</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4.5 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl transition-all cursor-pointer"
                  disabled={loading}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-600/10 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Key className="w-3.5 h-3.5" />
                  )}
                  <span>{loading ? 'Menyimpan...' : editingUser ? 'Perbarui Akun' : 'Buat Akun Baru'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
