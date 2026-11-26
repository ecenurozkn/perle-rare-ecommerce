import { ArrowRight, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { CURATED_PRODUCTS } from '../data/catalog';
import { ProductImage } from './ProductImage';

interface HeroProps {
  onExploreClick: () => void;
  onBestsellersClick: () => void;
}

export function Hero({ onExploreClick, onBestsellersClick }: HeroProps) {
  const heroPrimary =
    CURATED_PRODUCTS.find((p) => p.category === 'kolye' && p.brand === 'Swarovski') ||
    CURATED_PRODUCTS[0];
  const heroTopRight =
    CURATED_PRODUCTS.find((p) => p.category === 'bileklik' && p.brand === 'Pandora') ||
    CURATED_PRODUCTS[1] ||
    CURATED_PRODUCTS[0];
  const heroBottomRight =
    CURATED_PRODUCTS.find((p) => p.category === 'saat') ||
    CURATED_PRODUCTS.find((p) => p.category === 'yuzuk') ||
    CURATED_PRODUCTS[0];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F6FBFE] to-slate-50">
      {/* Subtle diffused Baby Blue ambient halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-[440px] w-[440px] rounded-full bg-[#89CFF0]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-8 h-[320px] w-[320px] rounded-full bg-[#C5E8F9]/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Editorial Copy */}
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-soft">
              <span className="h-2 w-2 rounded-full bg-[#89CFF0]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-900">
                Perle Rare · Swarovski, Pandora &amp; So Chic Seçkisi
              </span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[58px] font-medium leading-[1.06] tracking-[-0.015em] text-slate-900">
              Nadir İncinin{' '}
              <span className="italic font-normal text-[#1D7BA8]">Zamansız</span> Zarafeti.
            </h1>

            <p className="max-w-lg text-[15px] sm:text-[16px] leading-relaxed text-slate-500">
              Perle Rare koleksiyonu; Swarovski, Pandora ve So Chic evlerinin en ikonik kolye,
              bileklik, yüzük, küpe, şahmerdan ve saat tasarımlarını ferah ve seçkin bir vitrinde
              buluşturur. Her parça kendi orijinal formu ve çoklu stüdyo açılarıyla sunulur.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#89CFF0] px-7 py-3.5 text-sm font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-all"
              >
                <span>Koleksiyonu Keşfet</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onBestsellersClick}
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-slate-700 shadow-soft hover:bg-[#F2FAFE] hover:text-sky-950 transition-all"
              >
                Çok Satanlar
              </button>
            </div>

            {/* Airy Trust Highlights */}
            <div className="grid grid-cols-3 gap-4 pt-6">
              <div className="rounded-2xl bg-white/85 p-3.5 shadow-soft">
                <Sparkles className="h-4 w-4 text-[#45AEE0]" strokeWidth={1.9} />
                <p className="mt-2 text-xs font-semibold text-slate-800">Orijinal Tasarım</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Seçkin ikon modeller</p>
              </div>
              <div className="rounded-2xl bg-white/85 p-3.5 shadow-soft">
                <ShieldCheck className="h-4 w-4 text-[#45AEE0]" strokeWidth={1.9} />
                <p className="mt-2 text-xs font-semibold text-slate-800">iyzico 3D Secure</p>
                <p className="mt-0.5 text-[11px] text-slate-500">SMS onaylı ödeme</p>
              </div>
              <div className="rounded-2xl bg-white/85 p-3.5 shadow-soft">
                <Truck className="h-4 w-4 text-[#45AEE0]" strokeWidth={1.9} />
                <p className="mt-2 text-xs font-semibold text-slate-800">Ücretsiz Kargo</p>
                <p className="mt-0.5 text-[11px] text-slate-500">1.000 TL ve üzeri</p>
              </div>
            </div>
          </div>

          {/* Minimalist Gallery Collage */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4 mx-auto max-w-xl lg:max-w-none">
              <div className="col-span-7 overflow-hidden rounded-[28px] bg-white p-3 shadow-soft">
                <div className="relative overflow-hidden rounded-[22px] aspect-[3/4] bg-white">
                  {heroPrimary && (
                    <ProductImage
                      src={heroPrimary.image}
                      alt={heroPrimary.name}
                      category={heroPrimary.category}
                      loading="eager"
                      className="h-full w-full object-cover object-center"
                    />
                  )}
                  {heroPrimary && (
                    <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-white/90 backdrop-blur-md px-3.5 py-2.5 shadow-soft">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1D7BA8]">
                        {heroPrimary.brand}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-800 truncate">
                        {heroPrimary.name}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-span-5 flex flex-col gap-4">
                <div className="flex-1 overflow-hidden rounded-[28px] bg-white p-3 shadow-soft">
                  <div className="relative h-full overflow-hidden rounded-[20px] aspect-square bg-white">
                    {heroTopRight && (
                      <ProductImage
                        src={heroTopRight.image}
                        alt={heroTopRight.name}
                        category={heroTopRight.category}
                        loading="eager"
                        className="h-full w-full object-cover object-center"
                      />
                    )}
                    {heroTopRight && (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[10px] font-semibold text-sky-900 shadow-2xs">
                        {heroTopRight.brand}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-hidden rounded-[28px] bg-white p-3 shadow-soft">
                  <div className="relative h-full overflow-hidden rounded-[20px] aspect-square bg-white">
                    {heroBottomRight && (
                      <ProductImage
                        src={heroBottomRight.image}
                        alt={heroBottomRight.name}
                        category={heroBottomRight.category}
                        loading="eager"
                        className="h-full w-full object-cover object-center"
                      />
                    )}
                    {heroBottomRight && (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[10px] font-semibold text-sky-900 shadow-2xs">
                        {heroBottomRight.brand}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
