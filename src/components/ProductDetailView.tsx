import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { CATEGORIES, FREE_SHIPPING_THRESHOLD, RING_SIZES } from '../data/catalog';
import { useCart } from '../context/CartContext';
import type { CategorySlug, Product, RingSize } from '../types';
import { formatPrice } from '../utils/formatters';
import { ProductImage } from './ProductImage';
import { ProductCard } from './ProductCard';
import { RingSizeGuideModal } from './RingSizeGuideModal';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onSelectCategory: (cat: CategorySlug) => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  onBack,
  onSelectCategory,
  onSelectProduct,
}: ProductDetailViewProps) {
  const { addItem, openCart } = useCart();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedRingSize, setSelectedRingSize] = useState<RingSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedRingSize(null);
    setQuantity(1);
    setSizeError(false);
  }, [product.id]);

  const gallery = product.gallery.length > 0 ? product.gallery : [product.image];
  const currentImg = gallery[activeImageIdx] || product.image;
  const isRing = product.category === 'yuzuk';
  const requiresRingSize = isRing && !product.isAdjustable;
  const categoryName =
    CATEGORIES.find((c) => c.slug === product.category)?.name || 'Koleksiyon';

  const handlePrevImage = () => {
    setActiveImageIdx((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIdx((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  const handleAddToCart = () => {
    if (requiresRingSize && !selectedRingSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    addItem(product, {
      quantity,
      ringSize: requiresRingSize ? (selectedRingSize ?? undefined) : undefined,
    });
    openCart();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-soft hover:bg-[#F2FAFE] hover:text-sky-950 transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Koleksiyona Dön</span>
        </button>

        <nav className="flex items-center gap-2 text-xs text-slate-400">
          <button type="button" onClick={onBack} className="hover:text-sky-900 transition-colors">
            Ana Sayfa
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => onSelectCategory(product.category)}
            className="hover:text-sky-900 transition-colors"
          >
            {categoryName}
          </button>
          <span>/</span>
          <span className="font-medium text-slate-700 truncate max-w-[180px] sm:max-w-xs">
            {product.brand}
          </span>
        </nav>
      </div>

      {/* Main Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {/* Left: Multi-Angle Interactive Gallery / Slider */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative overflow-hidden rounded-[32px] bg-white p-3 sm:p-4 shadow-soft">
            <div className="relative overflow-hidden rounded-[24px] aspect-[4/4.6] bg-white">
              <ProductImage
                src={currentImg}
                alt={`${product.name} - Görsel ${activeImageIdx + 1}`}
                category={product.category}
                loading="eager"
                className="h-full w-full object-cover object-center"
              />

              {/* Brand & Badge Pill */}
              <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                <span className="rounded-full bg-white/92 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-2xs">
                  {product.brand}
                </span>
                {product.badge && (
                  <span className="rounded-full bg-[#89CFF0] px-3 py-1 text-[11px] font-semibold text-sky-950 shadow-2xs">
                    {product.badge}
                  </span>
                )}
              </div>

              {/* Angle Counter */}
              {gallery.length > 1 && (
                <div className="absolute bottom-3.5 right-3.5 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-2xs">
                  {activeImageIdx + 1} / {gallery.length}
                </div>
              )}

              {/* Slider Prev / Next Arrows */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Önceki açı"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-slate-700 shadow-soft hover:bg-[#E3F4FC] hover:text-sky-950 transition-all"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Sonraki açı"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-slate-700 shadow-soft hover:bg-[#E3F4FC] hover:text-sky-950 transition-all"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Interactive Thumbnails Strip */}
          {gallery.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {gallery.map((imgSrc, idx) => {
                const isSelected = idx === activeImageIdx;
                return (
                  <button
                    key={imgSrc}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`Açı ${idx + 1}`}
                    className={`overflow-hidden rounded-2xl bg-white p-1.5 transition-all ${
                      isSelected
                        ? 'ring-2 ring-[#89CFF0] shadow-soft-hover'
                        : 'shadow-soft opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="overflow-hidden rounded-xl aspect-square bg-white">
                      <ProductImage
                        src={imgSrc}
                        alt={`${product.name} küçük görsel ${idx + 1}`}
                        category={product.category}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Clean Apple/Swarovski Product Specification & Actions */}
        <div className="lg:col-span-6">
          <div className="rounded-[32px] bg-white p-6 sm:p-8 lg:p-9 shadow-soft space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2FAFE] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1D7BA8]">
                  <Sparkles className="h-3 w-3 text-[#45AEE0]" />
                  {product.brand} · {categoryName}
                </span>

                <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Star className="h-3.5 w-3.5 fill-[#89CFF0] text-[#89CFF0]" />
                  <span className="font-semibold text-slate-800">{product.rating.toFixed(1)}</span>
                  <span>({product.reviewCount} değerlendirme)</span>
                </div>
              </div>

              <h1 className="mt-4 font-editorial text-3xl sm:text-4xl font-medium leading-tight text-slate-900">
                {product.name}
              </h1>

              <p className="mt-2 text-xs font-medium text-slate-400">{product.material}</p>

              {/* Price Row */}
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-semibold text-slate-900">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-base text-slate-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                {product.originalPrice && (
                  <span className="rounded-full bg-[#E3F4FC] px-2.5 py-0.5 text-[11px] font-semibold text-sky-900">
                    Özel Fiyat
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>

            {/* Ring Size Selector (Preserved for Yüzük category) */}
            {isRing && (
              <div className="rounded-2xl bg-slate-50/80 p-4 sm:p-5 space-y-3.5">
                {product.isAdjustable ? (
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F4FC] text-[#1D7BA8]">
                      <Check className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        Ayarlanabilir Standart Beden
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                        Açık arka formu sayesinde tüm parmak ölçülerine kolayca uyum sağlar; ekstra
                        beden seçimi gerektirmez.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800">
                        Yüzük Bedeni Seçiniz{' '}
                        {selectedRingSize && (
                          <span className="text-[#1D7BA8]">· {selectedRingSize} Numara</span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsGuideOpen(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D7BA8] hover:text-sky-950 underline underline-offset-4 transition-colors"
                      >
                        <Ruler className="h-3.5 w-3.5" />
                        <span>Parmak ölçümü nasıl bulurum?</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {RING_SIZES.map((size) => {
                        const isSelected = selectedRingSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => {
                              setSelectedRingSize(size);
                              setSizeError(false);
                            }}
                            className={`rounded-2xl py-2.5 text-sm font-semibold transition-all ${
                              isSelected
                                ? 'bg-[#89CFF0] text-sky-950 shadow-soft'
                                : 'bg-white text-slate-700 hover:bg-[#F2FAFE] hover:text-sky-950'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>

                    {sizeError && (
                      <p className="text-xs font-medium text-rose-600">
                        Sepete eklemek için lütfen 6 ile 10 arasında yüzük bedeninizi seçin.
                      </p>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <div className="inline-flex items-center justify-between sm:justify-center gap-4 rounded-2xl bg-slate-100/80 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Adet azalt"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-600 hover:bg-[#E3F4FC] hover:text-sky-950 transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-6 text-center text-sm font-semibold text-slate-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Adet artır"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-600 hover:bg-[#E3F4FC] hover:text-sky-950 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={requiresRingSize && !selectedRingSize}
                className={`flex-1 inline-flex items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-sm font-semibold transition-all ${
                  requiresRingSize && !selectedRingSize
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-[#89CFF0] text-sky-950 shadow-soft hover:bg-[#67BFE9]'
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {requiresRingSize && !selectedRingSize
                    ? 'Önce Yüzük Bedeni Seçin'
                    : `Sepete Ekle · ${formatPrice(product.price * quantity)}`}
                </span>
              </button>
            </div>

            {/* Product Highlights & Specifications */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                Öne Çıkan Özellikler
              </p>
              <ul className="space-y-2">
                {product.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2.5 text-xs text-slate-600">
                    <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E3F4FC] text-[#1D7BA8]">
                      <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                    </span>
                    <span className="leading-relaxed">{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Shipping & iyzico Security Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-3 rounded-2xl bg-[#F2FAFE] p-3.5">
                <Truck className="h-4 w-4 text-[#45AEE0] shrink-0" />
                <div className="text-[11.5px] leading-snug text-sky-950">
                  <p className="font-semibold">
                    {formatPrice(FREE_SHIPPING_THRESHOLD)} Üzeri Ücretsiz Kargo
                  </p>
                  <p className="text-sky-900/70">Aynı gün sigortalı paketleme</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-[#F2FAFE] p-3.5">
                <ShieldCheck className="h-4 w-4 text-[#45AEE0] shrink-0" />
                <div className="text-[11.5px] leading-snug text-sky-950">
                  <p className="font-semibold">iyzico 3D Secure Koruması</p>
                  <p className="text-sky-900/70">256-Bit SSL şifreli ödeme</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Flagship Pieces */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 sm:mt-20">
          <div className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#45AEE0]">
              Benzer Seçkiler
            </p>
            <h2 className="mt-1 font-editorial text-3xl font-medium text-slate-900">
              Bunları da Beğenebilirsiniz
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Ring Size Guide Modal */}
      <RingSizeGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onSelectSize={(size) => {
          setSelectedRingSize(size);
          setSizeError(false);
          setIsGuideOpen(false);
        }}
      />
    </div>
  );
}
