import { CATEGORIES } from '../data/catalog';
import type { CategorySlug, Product } from '../types';
import { ProductImage } from './ProductImage';

interface CategorySectionProps {
  selectedCategory: CategorySlug | 'all';
  onSelectCategory: (category: CategorySlug | 'all') => void;
  products: Product[];
}

export function CategorySection({
  selectedCategory,
  onSelectCategory,
  products,
}: CategorySectionProps) {
  const handlePick = (slug: CategorySlug) => {
    onSelectCategory(selectedCategory === slug ? 'all' : slug);
    const el = document.getElementById('koleksiyon');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 sm:pt-18">
      <div className="flex items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#45AEE0]">
            Kategoriler
          </p>
          <h2 className="mt-1.5 font-editorial text-3xl sm:text-[36px] font-medium text-slate-900">
            Koleksiyonlara Göz Atın
          </h2>
        </div>

        {selectedCategory !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="rounded-full bg-[#E3F4FC] px-4 py-2 text-xs font-semibold text-sky-950 hover:bg-[#89CFF0] transition-colors"
          >
            Tümünü Göster
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.slug;
          const count = products.filter((p) => p.category === cat.slug).length;

          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handlePick(cat.slug)}
              className={`group flex flex-col overflow-hidden rounded-3xl bg-white p-2.5 text-left transition-all duration-300 ${
                isActive
                  ? 'ring-2 ring-[#89CFF0] shadow-soft-hover -translate-y-0.5'
                  : 'shadow-soft hover:shadow-soft-hover hover:-translate-y-0.5'
              }`}
            >
              <div className="relative overflow-hidden rounded-2xl aspect-square bg-white">
                <ProductImage
                  src={cat.image}
                  alt={cat.name}
                  category={cat.slug}
                  className="h-full w-full object-cover object-center group-hover:scale-105"
                />
                <span className="absolute top-2 right-2 rounded-full bg-white/90 backdrop-blur-sm px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {count}
                </span>
              </div>

              <div className="px-1.5 pt-3 pb-1">
                <p
                  className={`text-sm font-semibold transition-colors ${
                    isActive ? 'text-[#1D7BA8]' : 'text-slate-900 group-hover:text-[#1D7BA8]'
                  }`}
                >
                  {cat.name}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400 line-clamp-1">{cat.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
