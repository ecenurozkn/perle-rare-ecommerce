import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { ORDER_STATUS_MAP, ORDER_STATUS_STEPS } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { formatOrderDate, formatPrice } from '../utils/formatters';
import { ProductImage } from './ProductImage';

interface OrderTrackingViewProps {
  onBackToStore: () => void;
}

export function OrderTrackingView({ onBackToStore }: OrderTrackingViewProps) {
  const {
    orders,
    activeTrackingOrderNumber,
    setActiveTrackingOrderNumber,
    getOrderByNumber,
  } = useCart();

  const defaultOrderNum =
    activeTrackingOrderNumber || (orders[0] ? orders[0].orderNumber : '');

  const [query, setQuery] = useState(defaultOrderNum);
  const [searchedNumber, setSearchedNumber] = useState(defaultOrderNum);

  useEffect(() => {
    if (activeTrackingOrderNumber) {
      setQuery(activeTrackingOrderNumber);
      setSearchedNumber(activeTrackingOrderNumber);
    }
  }, [activeTrackingOrderNumber]);

  const activeOrder = searchedNumber ? getOrderByNumber(searchedNumber) : undefined;
  const activeStepNumber = activeOrder ? ORDER_STATUS_MAP[activeOrder.status].step : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().replace(/^#/, '').toUpperCase();
    setSearchedNumber(cleaned);
    setActiveTrackingOrderNumber(cleaned || null);
  };

  const handleQuickPick = (orderNumber: string) => {
    setQuery(orderNumber);
    setSearchedNumber(orderNumber);
    setActiveTrackingOrderNumber(orderNumber);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-soft hover:bg-[#F2FAFE] hover:text-sky-950 transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Mağazaya Dön</span>
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F4FC] px-3.5 py-1.5 text-[11px] font-semibold text-sky-950">
          <span className="h-2 w-2 rounded-full bg-[#45AEE0] animate-pulse" />
          Canlı Sipariş Takibi
        </span>
      </div>

      {/* Search Card */}
      <div className="rounded-[32px] bg-white p-6 sm:p-8 shadow-soft space-y-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#45AEE0]">
            Perle Rare Kargo Takip
          </p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium text-slate-900">
            Siparişinizin Durumunu Takip Edin
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Sipariş numaranızı girerek hazırlık ve kargo aşamalarını anlık olarak görüntüleyebilirsiniz.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Sipariş numarası (Örn: PRL-260514)"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 py-3.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-2xl bg-[#89CFF0] px-7 py-3.5 text-sm font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-all"
          >
            Sorgula
          </button>
        </form>

        {/* Recent Orders Quick Select */}
        {orders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-medium text-slate-400">Son siparişler:</span>
            {orders.slice(0, 4).map((o) => {
              const isCurrent = activeOrder?.orderNumber === o.orderNumber;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => handleQuickPick(o.orderNumber)}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-all ${
                    isCurrent
                      ? 'bg-[#89CFF0] text-sky-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-[#E3F4FC] hover:text-sky-950'
                  }`}
                >
                  #{o.orderNumber}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Order Timeline & Details */}
      {activeOrder ? (
        <div className="space-y-6">
          {/* Visual 4-Step Progress Timeline */}
          <div className="rounded-[32px] bg-white p-6 sm:p-8 shadow-soft space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-400">Sipariş Numarası</p>
                <p className="mt-0.5 font-mono text-xl font-bold text-slate-900">
                  #{activeOrder.orderNumber}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {activeOrder.paymentMethod && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1E64FF]" />
                    {activeOrder.paymentMethod}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F4FC] px-4 py-1.5 text-xs font-semibold text-sky-950">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1D7BA8]" />
                  {ORDER_STATUS_MAP[activeOrder.status].label}
                </span>
              </div>
            </div>

            {/* 4-Step Horizontal / Vertical Timeline */}
            <div className="relative">
              {/* Desktop horizontal connector */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-6 left-[12%] right-[12%] h-1 rounded-full bg-slate-100 overflow-hidden"
              >
                <div
                  className="h-full bg-[#89CFF0] transition-all duration-500"
                  style={{ width: `${((activeStepNumber - 1) / 3) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-5 relative">
                {ORDER_STATUS_STEPS.map((stepMeta) => {
                  const isCompleted = activeStepNumber > stepMeta.step;
                  const isCurrent = activeStepNumber === stepMeta.step;
                  const isReached = activeStepNumber >= stepMeta.step;

                  return (
                    <div
                      key={stepMeta.key}
                      className={`flex md:flex-col items-start md:items-center md:text-center gap-3.5 rounded-2xl p-3.5 md:p-2 transition-all ${
                        isCurrent ? 'bg-[#F2FAFE] md:bg-transparent' : ''
                      }`}
                    >
                      <div
                        className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold transition-all ${
                          isCurrent
                            ? 'bg-[#89CFF0] text-sky-950 ring-4 ring-[#89CFF0]/30 shadow-soft'
                            : isCompleted
                              ? 'bg-[#E3F4FC] text-[#1D7BA8]'
                              : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-5 w-5" strokeWidth={2.5} />
                        ) : stepMeta.step === 1 ? (
                          <Package className="h-5 w-5" />
                        ) : stepMeta.step === 2 ? (
                          <Truck className="h-5 w-5" />
                        ) : stepMeta.step === 3 ? (
                          <MapPin className="h-5 w-5" />
                        ) : (
                          <CheckCircle2 className="h-5 w-5" />
                        )}
                      </div>

                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            isReached ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {stepMeta.step}. {stepMeta.label}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                          {stepMeta.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400 pt-2 border-t border-slate-100">
              <Clock className="h-3.5 w-3.5 text-[#45AEE0]" />
              <span>Son güncelleme: {formatOrderDate(activeOrder.updatedAt)}</span>
            </div>
          </div>

          {/* Order Items & Delivery Info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-[28px] bg-white p-6 shadow-soft space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                Sipariş İçeriği ({activeOrder.itemCount} ürün)
              </h3>
              <ul className="space-y-3">
                {activeOrder.items.map((item, idx) => (
                  <li
                    key={`${item.productId}-${idx}`}
                    className="flex items-center gap-3.5 rounded-2xl bg-slate-50/75 p-3"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white p-1 shadow-2xs">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover rounded-lg"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1D7BA8]">
                        {item.brand}
                      </p>
                      <p className="text-xs font-semibold text-slate-900 truncate">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.selectedRingSize ? `Beden: ${item.selectedRingSize} No · ` : ''}
                        Adet: {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-900 shrink-0">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 rounded-[28px] bg-white p-6 shadow-soft space-y-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Teslimat Bilgileri
                </h3>
                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p className="font-semibold text-slate-900">{activeOrder.customer.fullName}</p>
                  <p>{activeOrder.customer.phone}</p>
                  <p>{activeOrder.customer.email}</p>
                  <p className="pt-1 leading-relaxed text-slate-500">
                    {activeOrder.customer.address}, {activeOrder.customer.district} /{' '}
                    {activeOrder.customer.city}
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Ara Toplam</span>
                  <span className="font-medium text-slate-800">
                    {formatPrice(activeOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Kargo</span>
                  <span className="font-medium text-[#1D7BA8]">
                    {activeOrder.shippingCost === 0
                      ? 'Ücretsiz'
                      : formatPrice(activeOrder.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-100 text-sm font-bold text-slate-900">
                  <span>Toplam Ödenen</span>
                  <span>{formatPrice(activeOrder.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-[32px] bg-white p-12 text-center shadow-soft">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2FAFE] text-[#45AEE0]">
            <Package className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-editorial text-2xl font-medium text-slate-900">
            Sipariş Bulunamadı
          </h3>
          <p className="mt-1.5 text-sm text-slate-500">
            Girdiğiniz sipariş numarasıyla eşleşen bir kayıt bulunamadı. Numarayı kontrol ederek
            tekrar deneyin.
          </p>
        </div>
      )}
    </div>
  );
}
