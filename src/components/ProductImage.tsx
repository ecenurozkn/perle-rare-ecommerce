import { useEffect, useState } from 'react';
import type { CategorySlug } from '../types';

const FALLBACK_BY_CATEGORY: Record<CategorySlug, string> = {
  kolye: '/products/pd-kolye-01-1.webp',
  kupe: '/products/pd-kupe-01-1.webp',
  bileklik: '/products/pd-bileklik-01-1.webp',
  sahmerdan: '/products/sc-sahmerdan-01-1.webp',
  yuzuk: '/products/pd-yuzuk-02-1.webp',
  saat: '/products/sw-saat-01-1.webp',
};

interface ProductImageProps {
  src: string;
  alt: string;
  category?: CategorySlug;
  fallbackSrc?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function ProductImage({
  src,
  alt,
  category,
  fallbackSrc,
  className = 'h-full w-full object-cover object-center',
  loading = 'lazy',
}: ProductImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  const resolvedFallback =
    fallbackSrc || (category ? FALLBACK_BY_CATEGORY[category] : '/products/pd-bileklik-01-1.webp');

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => {
        if (currentSrc !== resolvedFallback) {
          setCurrentSrc(resolvedFallback);
        }
      }}
      className={`${className} transition-transform duration-500 ease-out`}
    />
  );
}
