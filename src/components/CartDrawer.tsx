import { useEffect } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';
import { ProductImage } from './ProductImage';

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    shippingCost,
    grandTotal,
    remainingForFreeShipping,
    isCartOpen,
    closeCart,
    openCheckout,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Alışveriş Sepeti">
      <div
        className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-float">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#E3F4FC] text-[#1D7BA8]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-medium text-slate-900 leading-none">
                Sepetim
              </h2>
              <p className="mt-1 text-[11px] text-slate-400">{totalItems} ürün seçildi</p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Sepeti kapat"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-500 hover:bg-[#E3F4FC] hover:text-sky-950 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Progress Strip */}
        {items.length > 0 && (
          <div className="bg-[#F2FAFE] px-6 py-3.5">
            <div className="flex items-center gap-2 text-xs text-sky-950">
              <Truck className="h-4 w-4 text-[#45AEE0] shrink-0" />
              {remainingForFreeShipping > 0 ? (
                <span>
                  Ücretsiz kargo için{' '}
                  <strong className="font-semibold">{formatPrice(remainingForFreeShipping)}</strong>{' '}
                  daha ekleyin.
                </span>
              ) : (
                <span className="font-semibold text-sky-900">
                  Tebrikler! 1.000 TL üzeri ücretsiz sigortalı kargo kazandınız.
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[#89CFF0] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#F2FAFE] text-[#45AEE0]">
                <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
              </div>
              <h3 className="mt-4 font-editorial text-2xl font-medium text-slate-900">
                Sepetiniz Şu An Boş
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                Swarovski, Pandora ve So Chic seçkisinden favori parçalarınızı sepetinize
                ekleyebilirsiniz.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 rounded-full bg-[#89CFF0] px-6 py-2.5 text-xs font-semibold text-sky-950 hover:bg-[#67BFE9] transition-colors"
              >
                Koleksiyona Dön
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.variantKey}
                  className="flex gap-3.5 rounded-2xl bg-slate-50/75 p-3"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-1 shadow-2xs">
                    <ProductImage
                      src={item.product.image}
                      alt={item.product.name}
                      category={item.product.category}
                      className="h-full w-full object-cover rounded-lg"
                    />
                  </div>

                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1D7BA8]">
                          {item.product.brand}
                        </p>
                        <h4 className="mt-0.5 text-xs font-semibold text-slate-900 line-clamp-2">
                          {item.product.name}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantKey)}
                        aria-label="Ürünü kaldır"
                        className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {item.selectedRingSize && (
                      <span className="mt-1 inline-flex w-fit rounded-full bg-[#E3F4FC] px-2 py-0.5 text-[10px] font-semibold text-sky-950">
                        Beden: {item.selectedRingSize} No
                      </span>
                    )}

                    <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 rounded-full bg-white px-2 py-1 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantKey, item.quantity - 1)}
                          aria-label="Azalt"
                          className="flex h-5 w-5 items-center justify-center rounded-full text-slate-500 hover:bg-[#E3F4FC] hover:text-sky-950"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-semibold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantKey, item.quantity + 1)}
                          aria-label="Artır"
                          className="flex h-5 w-5 items-center justify-center rounded-full text-slate-500 hover:bg-[#E3F4FC] hover:text-sky-950"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-xs font-semibold text-slate-900">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {items.length > 0 && (
          <div className="border-t border-slate-100 bg-white px-6 py-5 space-y-4">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span>Ara Toplam</span>
                <span className="font-medium text-slate-800">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span>Sigortalı Kargo</span>
                <span
                  className={
                    shippingCost === 0
                      ? 'font-semibold text-[#1D7BA8]'
                      : 'font-medium text-slate-800'
                  }
                >
                  {shippingCost === 0 ? 'Ücretsiz (0,00 TL)' : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-sm font-semibold text-slate-900">
                <span>Genel Toplam</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={openCheckout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#89CFF0] px-5 py-3.5 text-sm font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-all"
            >
              <span>iyzico ile Güvenli Ödemeye Geç</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-[#45AEE0]" />
              <span>iyzico 3D Secure Korumalı Alışveriş</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
