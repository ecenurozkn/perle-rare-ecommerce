import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  Package,
  Search,
  ShieldCheck,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { ORDER_STATUS_MAP, ORDER_STATUS_STEPS } from '../data/catalog';
import { useCart } from '../context/CartContext';
import type { OrderStatus } from '../types';
import { formatOrderDate, formatPrice } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';
import { DemoBanner } from './DemoBanner';

interface AdminPanelProps {
  onBackToStore: () => void;
  onInspectOrderTracking: (orderNumber: string) => void;
}

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  preparing: 'bg-amber-50 text-amber-700 border-amber-200/70',
  shipped: 'bg-[#E3F4FC] text-sky-900 border-[#89CFF0]/60',
  out_for_delivery: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
};

export function AdminPanel({
  onBackToStore,
  onInspectOrderTracking,
}: AdminPanelProps) {
  const {
    orders,
    updateOrderStatus,
    isAdminAuthenticated,
    authenticateAdmin,
    logoutAdmin,
  } = useCart();

  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const activeShipments = orders.filter(
      (o) => o.status === 'shipped' || o.status === 'out_for_delivery'
    ).length;
    const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
    return {
      totalOrders: orders.length,
      totalRevenue,
      activeShipments,
      deliveredCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${order.orderNumber} ${order.customer.fullName} ${order.customer.email} ${order.customer.city} ${order.items
        .map((i) => i.name)
        .join(' ')}`.toLocaleLowerCase('tr-TR');
      return hay.includes(q);
    });
  }, [orders, searchQuery, statusFilter]);

  const handleFallbackUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authenticateAdmin(password)) {
      setAuthError('Hatalı yönetici şifresi. Demo şifre: ADMIN2026');
    } else {
      setAuthError('');
      setPassword('');
    }
  };

  // Fallback protection if user directly visits /admin URL without clicking Header Lock Modal
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-float space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F4FC] text-[#1D7BA8]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-editorial text-3xl font-medium text-slate-900">
              Yönetici Doğrulaması
            </h1>
            <p className="mt-1.5 text-xs text-slate-500">
              Sipariş yönetim ekranına erişmek için yönetici şifresini giriniz.
            </p>
          </div>

          <form onSubmit={handleFallbackUnlock} className="space-y-4">
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Yönetici Şifresi"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-3 text-sm text-slate-900 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
              />
            </div>
            {authError && <p className="text-xs text-rose-600">{authError}</p>}

            <button
              type="submit"
              className="w-full rounded-2xl bg-[#89CFF0] py-3.5 text-sm font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-all"
            >
              Giriş Yap
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToStore}
            className="w-full inline-flex items-center justify-center gap-2 text-xs font-medium text-slate-500 hover:text-sky-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Mağazaya Dön</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(148,163,184,0.14)]">
        <DemoBanner />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <BrandLogo compact />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#E3F4FC] px-3 py-1 text-[11px] font-semibold text-sky-950">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1D7BA8]" />
              Yönetici Paneli
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#E3F4FC] hover:text-sky-950 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Mağazaya Dön</span>
            </button>
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                onBackToStore();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-slate-500 shadow-soft hover:text-rose-600 transition-colors"
              title="Yönetici oturumunu kapat"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Toplam Sipariş</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F2FAFE] text-[#45AEE0]">
                <Package className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">{stats.totalOrders}</p>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Toplam Ciro</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F2FAFE] text-[#45AEE0]">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {formatPrice(stats.totalRevenue)}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Aktif Kargoda</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F2FAFE] text-[#45AEE0]">
                <Truck className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">{stats.activeShipments}</p>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Teslim Edilen</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F2FAFE] text-[#45AEE0]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">{stats.deliveredCount}</p>
          </div>
        </div>

        {/* Orders Management Table Card */}
        <div className="rounded-[32px] bg-white p-5 sm:p-7 shadow-soft space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-slate-900">
                Gelen Siparişler &amp; Canlı Statü Yönetimi
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Durum değişiklikleri global state üzerinden müşteri sipariş takip ekranına anında yansır.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Sipariş no, müşteri, ürün..."
                  className="rounded-full bg-slate-100/80 pl-9 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#89CFF0]/60"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
                aria-label="Durum filtresi"
                className="rounded-full bg-slate-100/80 px-4 py-2 text-xs font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#89CFF0]/60 cursor-pointer"
              >
                <option value="all">Tüm Statüler ({orders.length})</option>
                {ORDER_STATUS_STEPS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto -mx-5 sm:-mx-7 px-5 sm:px-7">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 pr-4">Sipariş</th>
                  <th className="py-3.5 pr-4">Müşteri &amp; Adres</th>
                  <th className="py-3.5 pr-4">Ürünler</th>
                  <th className="py-3.5 pr-4">Tutar</th>
                  <th className="py-3.5 pr-4">Statü Güncelle</th>
                  <th className="py-3.5 text-right">Takip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 pr-4 align-top">
                      <p className="font-mono font-bold text-slate-900">#{order.orderNumber}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatOrderDate(order.createdAt)}
                      </p>
                      {order.paymentMethod && (
                        <p className="mt-1 text-[10.5px] font-medium text-[#1D7BA8]">
                          {order.paymentMethod}
                        </p>
                      )}
                    </td>

                    <td className="py-4 pr-4 align-top max-w-[230px]">
                      <p className="font-semibold text-slate-900">{order.customer.fullName}</p>
                      <p className="text-[11px] text-slate-500">{order.customer.email}</p>
                      <p className="text-[11px] text-slate-500">{order.customer.phone}</p>
                      <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">
                        {order.customer.address}, {order.customer.district}/{order.customer.city}
                      </p>
                    </td>

                    <td className="py-4 pr-4 align-top max-w-[240px]">
                      <ul className="space-y-1">
                        {order.items.map((it, idx) => (
                          <li key={`${it.productId}-${idx}`} className="text-slate-700">
                            <span className="font-semibold text-slate-900">{it.quantity}×</span>{' '}
                            {it.name}
                            {it.selectedRingSize && (
                              <span className="ml-1 inline-block rounded bg-[#E3F4FC] px-1.5 py-0.5 text-[10px] font-semibold text-sky-950">
                                {it.selectedRingSize} No
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </td>

                    <td className="py-4 pr-4 align-top whitespace-nowrap">
                      <p className="font-bold text-slate-900">{formatPrice(order.totalAmount)}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {order.shippingCost === 0
                          ? 'Ücretsiz Kargo'
                          : `+${formatPrice(order.shippingCost)} Kargo`}
                      </p>
                    </td>

                    <td className="py-4 pr-4 align-top">
                      <div className="space-y-1.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            STATUS_BADGE_STYLES[order.status]
                          }`}
                        >
                          {ORDER_STATUS_MAP[order.status].label}
                        </span>
                        <div>
                          <select
                            aria-label={`Sipariş ${order.orderNumber} statüsü`}
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#89CFF0] focus:outline-none focus:ring-2 focus:ring-[#89CFF0]/30 cursor-pointer"
                          >
                            {ORDER_STATUS_STEPS.map((st) => (
                              <option key={st.key} value={st.key}>
                                {st.step}. {st.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onInspectOrderTracking(order.orderNumber)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#F2FAFE] px-3 py-1.5 text-[11px] font-semibold text-sky-950 hover:bg-[#89CFF0] transition-colors"
                      >
                        <span>İzle</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-sm text-slate-400">
                      Arama kriterine uygun sipariş bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
