import { useState } from 'react';
import { Eye, Images, Ruler, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';
import { formatPrice } from '../utils/formatters';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
}

export function ProductCard({ product, onSelectProduct }: ProductCardProps) {
  const { addItem } = useCart();
  const [hovered, setHovered] = useState(false);

  const isRing = product.category === 'yuzuk';
  const requiresRingSize = isRing && !product.isAdjustable;
  const hasMultipleAngles = product.gallery.length > 1;
  const activeSrc = hovered && hasMultipleAngles ? product.gallery[1] : product.image;

  const handlePrimaryAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (requiresRingSize) {
      onSelectProduct(product);
      return;
    }
    addItem(product, { quantity: 1 });
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelectProduct(product)}
      className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-white p-2.5 sm:p-3 shadow-soft hover:shadow-soft-hover hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
    >
      {/* Crisp Studio Photo Frame */}
      <div className="relative overflow-hidden rounded-[18px] aspect-[4/4.6] bg-white">
        <ProductImage
          src={activeSrc}
          alt={product.name}
          category={product.category}
          className="h-full w-full object-cover object-center group-hover:scale-[1.03]"
        />

        {/* Top Badges: Brand + Optional Status */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 pointer-events-none">
          <span className="rounded-full bg-white/92 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-700 shadow-2xs">
            {product.brand}
          </span>

          {product.badge && (
            <span className="rounded-full bg-[#89CFF0] px-2.5 py-1 text-[10px] font-semibold text-sky-950 shadow-2xs">
              {product.badge}
            </span>
          )}
        </div>

        {/* Bottom-right Multi-Angle Indicator */}
        {hasMultipleAngles && (
          <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md px-2.5 py-1 text-[10px] font-medium text-slate-600 shadow-2xs">
            <Images className="h-3 w-3 text-[#45AEE0]" />
            <span>{product.gallery.length} Açı</span>
          </div>
        )}

        {/* Quick Inspect Pill on Hover */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-start opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/75 backdrop-blur-md px-2.5 py-1 text-[10px] font-medium text-white">
            <Eye className="h-3 w-3" />
            <span>İncele</span>
          </span>
        </div>
      </div>

      {/* Airy Product Info */}
      <div className="flex flex-1 flex-col px-1.5 pt-3.5 pb-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="uppercase tracking-[0.12em] font-medium">{product.brand}</span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Star className="h-3 w-3 fill-[#89CFF0] text-[#89CFF0]" />
            <span className="font-medium">{product.rating.toFixed(1)}</span>
          </span>
        </div>

        <h3 className="mt-1.5 text-[13.5px] sm:text-sm font-medium leading-snug text-slate-900 line-clamp-2 group-hover:text-[#1D7BA8] transition-colors">
          {product.name}
        </h3>

        <div className="mt-auto pt-3.5">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] sm:text-base font-semibold text-slate-900">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handlePrimaryAction}
            className={`mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
              requiresRingSize
                ? 'bg-[#F2FAFE] text-sky-950 hover:bg-[#89CFF0]'
                : 'bg-[#89CFF0] text-sky-950 hover:bg-[#67BFE9]'
            }`}
          >
            {requiresRingSize ? (
              <>
                <Ruler className="h-3.5 w-3.5" />
                <span>Beden Seç (6–10)</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Sepete Ekle</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
