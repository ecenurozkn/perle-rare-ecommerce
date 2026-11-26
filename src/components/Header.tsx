import { useState } from 'react';
import { Lock, Menu, PackageSearch, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { useCart } from '../context/CartContext';
import type { CategorySlug } from '../types';
import { BrandLogo } from './BrandLogo';
import { DemoBanner } from './DemoBanner';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  selectedCategory: CategorySlug | 'all';
  onSelectCategory: (category: CategorySlug | 'all') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function Header({
  currentPath,
  onNavigate,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}: HeaderProps) {
  const {
    totalItems,
    openCart,
    openAdminModal,
    isAdminAuthenticated,
  } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const handleCategoryClick = (slug: CategorySlug | 'all') => {
    onSelectCategory(slug);
    setMobileMenuOpen(false);
    if (currentPath !== '/') {
      onNavigate('/');
    }
    window.setTimeout(() => {
      const el = document.getElementById('koleksiyon');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleAdminIconClick = () => {
    if (isAdminAuthenticated) {
      onNavigate('/admin');
    } else {
      openAdminModal();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/88 backdrop-blur-xl shadow-[0_1px_0_0_rgba(148,163,184,0.14)]">
      {/* Persistent Demo Notice Banner */}
      <DemoBanner />

      {/* Subtle Airy Shipping Strip */}
      <div className="bg-[#F8FCFF] text-slate-500 border-b border-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-1.5 text-[11px] font-medium tracking-wide">
          <Sparkles className="h-3 w-3 text-[#45AEE0] shrink-0" />
          <span className="truncate">
            Perle Rare (Nadir İnci) · 1.000 TL üzeri tüm siparişlerde ücretsiz sigortalı kargo
          </span>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-[74px] items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menüyü aç"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-[#F2FAFE] hover:text-sky-900 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onSearchChange('');
                onNavigate('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="Perle Rare Ana Sayfa"
              className="focus:outline-none"
            >
              <BrandLogo />
            </button>
          </div>

          {/* Center: Minimalist Category Links */}
          <nav
            aria-label="Ana kategoriler"
            className="hidden lg:flex items-center gap-1"
          >
            {CATEGORIES.map((cat) => {
              const isActive = currentPath === '/' && selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleCategoryClick(cat.slug)}
                  className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition-all ${
                    isActive
                      ? 'bg-[#E3F4FC] text-sky-950'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </nav>

          {/* Right: Search + Tracking + Cart + Discreet Admin Lock */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Desktop Search Pill */}
            <div className="relative hidden md:block w-48 xl:w-56">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentPath !== '/') onNavigate('/');
                }}
                placeholder="Model veya marka ara..."
                aria-label="Ürün ara"
                className="w-full rounded-full bg-slate-100/80 pl-9 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#89CFF0]/60 transition-all"
              />
            </div>

            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Arama"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-[#F2FAFE] hover:text-sky-900 transition-colors"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </button>

            {/* Order Tracking Button */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('/takip');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-2 text-xs font-medium transition-all ${
                currentPath === '/takip'
                  ? 'bg-[#89CFF0] text-sky-950 shadow-soft'
                  : 'text-slate-600 hover:bg-[#F2FAFE] hover:text-sky-950'
              }`}
              title="Sipariş Takibi"
            >
              <PackageSearch className="h-4 w-4" strokeWidth={1.85} />
              <span className="hidden sm:inline">Sipariş Takip</span>
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={openCart}
              aria-label="Sepeti aç"
              className="relative inline-flex items-center gap-2 rounded-full bg-[#E3F4FC] px-3.5 sm:px-4 py-2 text-xs font-semibold text-sky-950 hover:bg-[#89CFF0] transition-all"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.9} />
              <span className="hidden sm:inline">Sepet</span>
              {totalItems > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-950 px-1.5 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Refined Visible Admin Login Button (Opens Password Modal Directly) */}
            <button
              type="button"
              onClick={handleAdminIconClick}
              aria-label="Yönetici Girişi"
              title="Yönetici Girişi"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 sm:px-3.5 py-2 text-xs font-medium transition-all ${
                isAdminAuthenticated
                  ? 'border-[#89CFF0] bg-[#E3F4FC] text-sky-950 shadow-2xs'
                  : 'border-slate-200/80 bg-white text-slate-600 hover:border-[#89CFF0] hover:bg-[#F2FAFE] hover:text-sky-950'
              }`}
            >
              <Lock className="h-3.5 w-3.5 text-[#45AEE0]" strokeWidth={1.9} />
              <span className="hidden md:inline">Yönetici Girişi</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden pb-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentPath !== '/') onNavigate('/');
                }}
                placeholder="Swarovski, Pandora, So Chic ara..."
                className="w-full rounded-2xl bg-slate-100/90 pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#89CFF0]/60"
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer Nav */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white px-4 pb-5 pt-2 shadow-soft">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleCategoryClick('all')}
              className={`rounded-2xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#89CFF0] text-sky-950 font-semibold'
                  : 'bg-slate-50 text-slate-700'
              }`}
            >
              Tüm Koleksiyon
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategoryClick(cat.slug)}
                className={`rounded-2xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                  selectedCategory === cat.slug
                    ? 'bg-[#89CFF0] text-sky-950 font-semibold'
                    : 'bg-slate-50 text-slate-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
