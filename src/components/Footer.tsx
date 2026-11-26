import { Lock, PackageSearch, ShieldCheck, Truck } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { useCart } from '../context/CartContext';
import type { CategorySlug } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onSelectCategory: (cat: CategorySlug | 'all') => void;
  onNavigate: (path: string) => void;
}

export function Footer({ onSelectCategory, onNavigate }: FooterProps) {
  const { openAdminModal, isAdminAuthenticated } = useCart();

  const handleCatClick = (slug: CategorySlug) => {
    onSelectCategory(slug);
    onNavigate('/');
    window.setTimeout(() => {
      const el = document.getElementById('koleksiyon');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <footer className="mt-20 bg-white border-t border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo />
            <p className="max-w-sm text-xs leading-relaxed text-slate-500">
              Perle Rare (Nadir İnci) — Swarovski, Pandora ve So Chic tasarım estetiğinden seçilen
              ikonik mücevher parçaları. Her ürün kendi orijinal formu, çoklu stüdyo açıları ve
              iyzico 3D Secure güvencesiyle sunulur.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2FAFE] px-3 py-1 text-sky-900">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1E64FF]" />
                iyzico 3D Secure
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2FAFE] px-3 py-1 text-sky-900">
                <Truck className="h-3.5 w-3.5 text-[#45AEE0]" />
                1.000 TL Üzeri Ücretsiz Kargo
              </span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Kategoriler
            </p>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-2">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <button
                    type="button"
                    onClick={() => handleCatClick(cat.slug)}
                    className="text-xs text-slate-600 hover:text-[#1D7BA8] transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Müşteri Hizmetleri
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  onNavigate('/takip');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2 text-xs text-slate-600 hover:text-[#1D7BA8] transition-colors"
              >
                <PackageSearch className="h-3.5 w-3.5 text-[#45AEE0]" />
                <span>Sipariş &amp; Kargo Takibi</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isAdminAuthenticated) onNavigate('/admin');
                  else openAdminModal();
                }}
                className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-700 transition-colors"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Yönetici Paneli</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <p>© 2026 Perle Rare · Maison de Joaillerie. Tüm hakları saklıdır.</p>
          <p>iyzico Korumalı Alışveriş · 256-Bit SSL</p>
        </div>
      </div>
    </footer>
  );
}
