import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, ChevronDown, SearchX, X } from 'lucide-react';
import { CartProvider, useCart } from './context/CartContext';
import { CATEGORIES, CURATED_PRODUCTS } from './data/catalog';
import { fetchCatalogProducts } from './services/productService';
import type { BrandName, CategorySlug, Product, SortOption } from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CategorySection } from './components/CategorySection';
import { ViralBestsellersSection } from './components/ViralBestsellersSection';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AdminAccessModal } from './components/AdminAccessModal';
import { OrderTrackingView } from './components/OrderTrackingView';
import { AdminPanel } from './components/AdminPanel';
import { ToastContainer } from './components/ToastContainer';
import { Footer } from './components/Footer';

const INITIAL_VISIBLE_COUNT = 16;
const LOAD_MORE_STEP = 16;
const BRAND_FILTERS: Array<BrandName | 'all'> = ['all', 'Swarovski', 'Pandora', 'So Chic'];

function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

function AppShell() {
  const { setActiveTrackingOrderNumber } = useCart();

  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [products, setProducts] = useState<Product[]>(CURATED_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>('all');
  const [selectedBrand, setSelectedBrand] = useState<BrandName | 'all'>('all');
  const [onlyBestsellers, setOnlyBestsellers] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const navigate = useCallback((targetPath: string, queryString?: string) => {
    const cleanPath = normalizePath(targetPath);
    const fullUrl = queryString ? `${cleanPath}?${queryString}` : cleanPath;

    if (window.location.pathname + window.location.search !== fullUrl) {
      window.history.pushState({}, '', fullUrl);
    }
    setCurrentPath(cleanPath);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderParam = params.get('order');
    if (orderParam) setActiveTrackingOrderNumber(orderParam);

    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      const nextParams = new URLSearchParams(window.location.search);
      const nextOrder = nextParams.get('order');
      if (nextOrder) setActiveTrackingOrderNumber(nextOrder);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setActiveTrackingOrderNumber]);

  useEffect(() => {
    let cancelled = false;
    fetchCatalogProducts('all').then((res) => {
      if (!cancelled && res.products.length > 0) {
        setProducts(res.products);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [selectedCategory, selectedBrand, onlyBestsellers, searchQuery, sortBy]);

  const handleSelectCategory = (cat: CategorySlug | 'all') => {
    setSelectedCategory(cat);
    setOnlyBestsellers(false);
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('koleksiyon');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHeroExplore = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setOnlyBestsellers(false);
    setSearchQuery('');
    scrollToCatalog();
  };

  const handleHeroBestsellers = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setOnlyBestsellers(true);
    setSearchQuery('');
    scrollToCatalog();
  };

  const handleOpenProductDetail = (product: Product) => {
    navigate(`/urun/${encodeURIComponent(product.id)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderCreated = (orderNumber: string) => {
    setActiveTrackingOrderNumber(orderNumber);
    navigate('/takip', `order=${encodeURIComponent(orderNumber)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectOrderFromAdmin = (orderNumber: string) => {
    setActiveTrackingOrderNumber(orderNumber);
    navigate('/takip', `order=${encodeURIComponent(orderNumber)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const viralProducts = useMemo(
    () =>
      products.filter(
        (p) => p.isViral || p.badge === 'Viral' || p.badge === 'İkonik' || p.badge === 'Çok Satan'
      ),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');

    const base = products.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
      if (selectedBrand !== 'all' && product.brand !== selectedBrand) return false;
      if (
        onlyBestsellers &&
        product.badge !== 'Çok Satan' &&
        product.badge !== 'İkonik' &&
        !product.isViral
      ) {
        return false;
      }
      if (q) {
        const categoryName =
          CATEGORIES.find((c) => c.slug === product.category)?.name || '';
        const haystack = `${product.name} ${product.brand} ${categoryName} ${product.material}`.toLocaleLowerCase(
          'tr-TR'
        );
        return haystack.includes(q);
      }
      return true;
    });

    const sorted = [...base];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        sorted.sort((a, b) => (b.badge === 'Yeni' ? 1 : 0) - (a.badge === 'Yeni' ? 1 : 0));
        break;
      default:
        break;
    }

    return sorted;
  }, [products, selectedCategory, selectedBrand, onlyBestsellers, searchQuery, sortBy]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const productDetailMatch = currentPath.startsWith('/urun/')
    ? decodeURIComponent(currentPath.slice('/urun/'.length))
    : null;

  const activeDetailProduct = useMemo(() => {
    if (!productDetailMatch) return null;
    return products.find((p) => p.id === productDetailMatch) ?? null;
  }, [productDetailMatch, products]);

  const relatedProducts = useMemo(() => {
    if (!activeDetailProduct) return [];
    return products
      .filter(
        (p) => p.category === activeDetailProduct.category && p.id !== activeDetailProduct.id
      )
      .slice(0, 4);
  }, [activeDetailProduct, products]);

  const activeCategoryLabel = onlyBestsellers
    ? 'Çok Satanlar & İkonik Seçki'
    : selectedCategory === 'all'
      ? 'Tüm Seçkin Koleksiyon'
      : CATEGORIES.find((c) => c.slug === selectedCategory)?.name || 'Koleksiyon';

  // Dedicated Admin Route (/admin)
  if (currentPath === '/admin') {
    return (
      <>
        <AdminPanel
          onBackToStore={() => navigate('/')}
          onInspectOrderTracking={handleInspectOrderFromAdmin}
        />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        currentPath={currentPath}
        onNavigate={(path) => navigate(path)}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        {currentPath === '/takip' ? (
          <OrderTrackingView onBackToStore={() => navigate('/')} />
        ) : activeDetailProduct ? (
          <ProductDetailView
            product={activeDetailProduct}
            relatedProducts={relatedProducts}
            onBack={() => {
              navigate('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCategory={(cat) => {
              handleSelectCategory(cat);
              navigate('/');
              window.setTimeout(scrollToCatalog, 60);
            }}
            onSelectProduct={handleOpenProductDetail}
          />
        ) : (
          <>
            <Hero
              onExploreClick={handleHeroExplore}
              onBestsellersClick={handleHeroBestsellers}
            />

            <CategorySection
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              products={products}
            />

            <ViralBestsellersSection
              products={viralProducts}
              onSelectProduct={handleOpenProductDetail}
            />

            {/* Main Flagship Showcase */}
            <section
              id="koleksiyon"
              className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 scroll-mt-24"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#45AEE0]">
                    Swarovski · Pandora · So Chic
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-3">
                    <h2 className="font-editorial text-3xl sm:text-[36px] font-medium text-slate-900">
                      {activeCategoryLabel}
                    </h2>
                    <span className="text-xs font-medium text-slate-400">
                      ({filteredProducts.length} tasarım)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {onlyBestsellers && (
                    <button
                      type="button"
                      onClick={() => setOnlyBestsellers(false)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F4FC] px-3.5 py-1.5 text-xs font-semibold text-sky-950 hover:bg-[#89CFF0] transition-colors"
                    >
                      <span>Çok Satanlar</span>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-soft hover:text-sky-950 transition-colors"
                    >
                      <span>Arama: &ldquo;{searchQuery}&rdquo;</span>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-soft">
                    <ArrowUpDown className="h-3.5 w-3.5 text-[#45AEE0]" />
                    <label htmlFor="catalog-sort" className="sr-only">
                      Sıralama
                    </label>
                    <select
                      id="catalog-sort"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="featured">Önerilen Sıralama</option>
                      <option value="price-asc">Fiyat: Düşükten Yükseğe</option>
                      <option value="price-desc">Fiyat: Yüksekten Düşüğe</option>
                      <option value="newest">En Yeniler</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Minimalist Category & Brand Filter Bars */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-7">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('all')}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                      selectedCategory === 'all' && !onlyBestsellers
                        ? 'bg-[#89CFF0] text-sky-950 shadow-soft'
                        : 'bg-white text-slate-600 shadow-soft hover:bg-[#F2FAFE] hover:text-sky-950'
                    }`}
                  >
                    Tümü ({products.length})
                  </button>
                  {CATEGORIES.map((cat) => {
                    const catCount = products.filter((p) => p.category === cat.slug).length;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => handleSelectCategory(cat.slug)}
                        className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                          selectedCategory === cat.slug
                            ? 'bg-[#89CFF0] text-sky-950 shadow-soft'
                            : 'bg-white text-slate-600 shadow-soft hover:bg-[#F2FAFE] hover:text-sky-950'
                        }`}
                      >
                        {cat.name} ({catCount})
                      </button>
                    );
                  })}
                </div>

                {/* Brand Filter Segmented Pill */}
                <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-soft self-start sm:self-auto">
                  {BRAND_FILTERS.map((b) => {
                    const isActive = selectedBrand === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setSelectedBrand(b)}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                          isActive
                            ? 'bg-[#E3F4FC] text-sky-950'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {b === 'all' ? 'Tüm Markalar' : b}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Product Grid */}
              {filteredProducts.length === 0 ? (
                <div className="my-8 flex flex-col items-center justify-center rounded-[32px] bg-white px-6 py-16 text-center shadow-soft">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2FAFE] text-[#45AEE0]">
                    <SearchX className="h-6 w-6" />
                  </div>
                  <h3 className="font-editorial text-2xl font-medium text-slate-900 mt-4">
                    Aradığınız kriterlere uygun tasarım bulunamadı
                  </h3>
                  <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                    Farklı bir marka veya kategori seçebilir ya da tüm filtreleri sıfırlayabilirsiniz.
                  </p>
                  <button
                    type="button"
                    onClick={handleHeroExplore}
                    className="mt-6 rounded-full bg-[#89CFF0] px-6 py-2.5 text-xs font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-colors"
                  >
                    Filtreleri Temizle
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                    {visibleProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onSelectProduct={handleOpenProductDetail}
                      />
                    ))}
                  </div>

                  {visibleCount < filteredProducts.length && (
                    <div className="mt-12 flex flex-col items-center gap-3">
                      <p className="text-xs text-slate-400">
                        {filteredProducts.length} tasarımdan {visibleProducts.length} tanesi
                        görüntüleniyor
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleCount((prev) =>
                              Math.min(filteredProducts.length, prev + LOAD_MORE_STEP)
                            )
                          }
                          className="inline-flex items-center gap-2 rounded-full bg-[#89CFF0] px-7 py-3 text-xs font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-all"
                        >
                          <span>Daha Fazla Göster</span>
                          <ChevronDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisibleCount(filteredProducts.length)}
                          className="rounded-full bg-white px-6 py-3 text-xs font-semibold text-slate-600 shadow-soft hover:bg-[#F2FAFE] hover:text-sky-950 transition-all"
                        >
                          Tümünü Gör ({filteredProducts.length})
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </main>

      <Footer onSelectCategory={handleSelectCategory} onNavigate={(path) => navigate(path)} />

      {/* Cart Drawer, iyzico + 3D Secure Checkout, Direct Admin Access Modal & Toasts */}
      <CartDrawer />
      <CheckoutModal onOrderCreated={handleOrderCreated} />
      <AdminAccessModal onSuccessNavigate={() => navigate('/admin')} />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppShell />
    </CartProvider>
  );
}
