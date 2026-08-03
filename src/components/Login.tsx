import { api } from "../services/api";
import React, { useState, useEffect } from 'react';
import { User, Lock, Eye, EyeOff, AlertCircle, HelpCircle } from 'lucide-react';
import SchoolLogo from './SchoolLogo';
import { AppData } from '../types';

interface LoginProps {
  data: AppData;
  onLoginSuccess: (user: { id: string; username: string; nama: string; role: 'admin' | 'user' }, rememberMe: boolean) => void;
}

export default function Login({ data, onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResetInfo, setShowResetInfo] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Add subtle animation delay after mounting
    const timer = setTimeout(() => setIsAnimating(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!username.trim()) {
      setError('Username wajib diisi');
      return;
    }
    if (!password) {
      setError('Password wajib diisi');
      return;
    }

    setLoading(true);

    try {
const result = await api.login({
    username,
    password,
});

if (result.success) {
  onLoginSuccess(result.user, rememberMe);
} else {
  setError(result.error || "Username atau Password salah.");
}
    } catch (err) {
      console.error('Error logging in:', err);
      setError('Gagal menghubungkan ke server. Silakan coba beberapa saat lagi.');
    } finally {
      setLoading(false);
    }
  };

  // Check if reset password is enabled in settings (defaults to true if undefined)
  const isResetEnabled = data?.setting?.allowResetPassword !== false;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-950 via-emerald-900 to-green-950 relative overflow-hidden px-4 font-sans select-none">
      {/* Background patterns */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none animate-pulse"></div>

      {/* Main Container */}
      <div
        className={`w-full max-w-md transition-all duration-700 transform ${
          isAnimating ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
        } z-10`}
      >
        {/* School Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="bg-white/10 p-4 rounded-full backdrop-blur-md border border-white/20 mb-4 shadow-xl transition-all hover:scale-105 duration-300">
            <SchoolLogo className="w-16 h-16 md:w-20 md:h-20" />
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-wide uppercase drop-shadow-md">
            SD NEGERI 1 MOYOKETEN
          </h1>
          <p className="text-sm md:text-base font-bold text-emerald-300 tracking-wider uppercase mt-1">
            Sistem Administrasi Guru
          </p>
          <span className="text-[11px] md:text-xs font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full uppercase mt-2.5 tracking-wider">
            Dashboard Digital Guru Kelas
          </span>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 md:p-8 space-y-6 relative">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-black text-gray-900">Selamat Datang</h2>
            <p className="text-xs text-gray-500 font-medium">Masuk untuk mengelola data sekolah Anda</p>
          </div>

          {/* Error Notification */}
          {error && (
            <div className="flex items-center gap-2 p-3.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-100 rounded-2xl animate-shake">
              <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                Username
              </label>
              <div className="relative group">
                <span className="absolute left-4.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-600 transition-colors">
                  <User className="w-4.5 h-4.5" />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan Username"
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 rounded-2xl text-sm font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none transition-all duration-200"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                Password
              </label>
              <div className="relative group">
                <span className="absolute left-4.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-600 transition-colors">
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan Password"
                  className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 rounded-2xl text-sm font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none transition-all duration-200"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* Utilities Row */}
            <div className="flex items-center justify-between pt-1">
              {/* Remember Me Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4.5 h-4.5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer"
                  disabled={loading}
                />
                <span className="text-xs font-bold text-gray-600 select-none group-hover:text-gray-900 transition-colors">
                  Ingat Saya
                </span>
              </label>

              {/* Reset Password Link */}
              {isResetEnabled && (
                <button
                  type="button"
                  onClick={() => setShowResetInfo(!showResetInfo)}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer focus:outline-none"
                  disabled={loading}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Lupa Password?</span>
                </button>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 text-white font-bold text-sm rounded-2xl shadow-lg hover:shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Menghubungkan...</span>
                </>
              ) : (
                <span>MASUK</span>
              )}
            </button>
          </form>
        </div>

        {/* Info footer */}
        <div className="text-center mt-6">
          <p className="text-xs text-emerald-300/70 font-semibold tracking-wider">
            &copy; 2026 SDN 1 MOYOKETEN &bull; PEMKAB TULUNGAGUNG
          </p>
        </div>
      </div>

      {/* Reset password Modal Info */}
      {showResetInfo && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-emerald-800">
              <div className="bg-emerald-50 p-2.5 rounded-full border border-emerald-100">
                <HelpCircle className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Informasi Reset Password</h3>
                <p className="text-xs text-gray-500 font-semibold">Keamanan Akun Sekolah</p>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed font-medium">
              Untuk menyetel ulang kata sandi Anda, silakan hubungi <strong className="text-emerald-700">Administrator Sekolah</strong> atau tim IT SD Negeri 1 Moyoketen untuk melakukan verifikasi akun secara manual.
            </p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowResetInfo(false)}
                className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
