import { CURATED_PRODUCTS } from '../data/catalog';
import type { CategorySlug, Product } from '../types';

export interface ProductFeedResponse {
  products: Product[];
  source: 'curated-flagship';
}

export async function fetchCatalogProducts(
  category: CategorySlug | 'all' = 'all'
): Promise<ProductFeedResponse> {
  const filtered =
    category === 'all'
      ? CURATED_PRODUCTS
      : CURATED_PRODUCTS.filter((item) => item.category === category);

  return {
    products: filtered,
    source: 'curated-flagship',
  };
}
