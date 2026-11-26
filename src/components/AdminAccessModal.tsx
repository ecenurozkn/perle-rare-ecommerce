import { useEffect, useRef, useState } from 'react';
import { ArrowRight, KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface AdminAccessModalProps {
  onSuccessNavigate: () => void;
}

export function AdminAccessModal({ onSuccessNavigate }: AdminAccessModalProps) {
  const { isAdminModalOpen, closeAdminModal, authenticateAdmin } = useCart();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAdminModalOpen) {
      setPassword('');
      setError('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isAdminModalOpen]);

  useEffect(() => {
    if (!isAdminModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAdminModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isAdminModalOpen, closeAdminModal]);

  if (!isAdminModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Lütfen yönetici şifresini giriniz.');
      return;
    }
    const ok = authenticateAdmin(password);
    if (ok) {
      onSuccessNavigate();
    } else {
      setError('Hatalı yönetici şifresi. Lütfen tekrar deneyin.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Yönetici Girişi"
    >
      {/* Airy frosted backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-md transition-opacity"
        onClick={closeAdminModal}
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white p-7 sm:p-8 shadow-float">
        <button
          type="button"
          onClick={closeAdminModal}
          aria-label="Kapat"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:bg-[#E3F4FC] hover:text-sky-900 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F4FC] text-[#1D7BA8]">
            <Lock className="h-6 w-6" strokeWidth={1.85} />
          </div>

          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#45AEE0]">
            Yönetici Erişimi
          </p>
          <h2 className="mt-1 font-editorial text-3xl font-medium text-slate-900">
            Admin Paneline Giriş
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 max-w-xs">
            Sipariş yönetimi ve canlı kargo statüsü güncellemeleri için yönetici şifrenizi girin.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-access-password"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              Yönetici Şifresi
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                ref={inputRef}
                id="admin-access-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="••••••••"
                autoComplete="current-password"
                className={`w-full rounded-2xl border bg-slate-50/70 pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none transition-all ${
                  error
                    ? 'border-rose-300 focus:border-rose-400'
                    : 'border-slate-200/80 focus:border-[#89CFF0] focus:ring-4 focus:ring-[#89CFF0]/20'
                }`}
              />
            </div>
            {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#89CFF0] px-5 py-3.5 text-sm font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-all"
          >
            <span>Panele Geçiş Yap</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#F2FAFE] px-3.5 py-2.5 text-[11.5px] text-sky-900/80">
            <ShieldCheck className="h-4 w-4 text-[#45AEE0] shrink-0" />
            <span>
              Demo erişim şifresi:{' '}
              <strong className="font-mono font-semibold text-sky-950">ADMIN2026</strong>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
