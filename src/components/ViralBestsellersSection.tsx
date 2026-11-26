import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import type { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ViralBestsellersSectionProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export function ViralBestsellersSection({
  products,
  onSelectProduct,
}: ViralBestsellersSectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.85, 560);
    el.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
      <div className="flex items-end justify-between gap-4 mb-7">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F4FC] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-900">
            <Flame className="h-3.5 w-3.5 text-[#45AEE0]" />
            <span>Öne Çıkan İkonlar</span>
          </div>
          <h2 className="mt-2 font-editorial text-3xl sm:text-[36px] font-medium text-slate-900">
            Sosyal Medyada Viral Olanlar &amp; Çok Satanlar
          </h2>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label="Sola kaydır"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 shadow-soft hover:bg-[#E3F4FC] hover:text-sky-950 transition-all"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label="Sağa kaydır"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 shadow-soft hover:bg-[#E3F4FC] hover:text-sky-950 transition-all"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto pb-4 -mx-1 px-1 snap-x snap-mandatory no-scrollbar"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[235px] sm:w-[270px] lg:w-[285px] shrink-0 snap-start"
          >
            <ProductCard product={product} onSelectProduct={onSelectProduct} />
          </div>
        ))}
      </div>
    </section>
  );
}
