import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Upstream source configuration for Turkish 316L stainless steel jewelry suppliers
 * Defaults to https://toptantakiaksesuar.com (By Yasin Topçu — ikas JSON-LD storefront).
 */
const DEFAULT_SOURCE_BASE =
  process.env.SCRAPER_SOURCE_URL || 'https://toptantakiaksesuar.com';

const CATEGORY_PATH_MAP = {
  kolye: ['/celik-kolye', '/kolye'],
  kupe: ['/celik-kupe', '/kupe'],
  bileklik: ['/bileklik', '/celik-bileklik'],
  sahmerdan: ['/sahmeran', '/celik-sahmeran'],
  yuzuk: ['/celik-yuzuk', '/yuzuk'],
  saat: ['/saat', '/celik-saat'],
};

const CACHE_TTL_MS = 15 * 60 * 1000;
const cache = new Map();

export function parseTurkishPrice(rawText) {
  if (!rawText) return null;
  const cleaned = String(rawText)
    .replace(/[^\d.,]/g, '')
    .replace(/\.(?=\d{3})/g, '')
    .replace(',', '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) / 100 : null;
}

function resolveImageUrl(src, baseUrl) {
  if (!src) return null;
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  if (src.startsWith('//')) return `https:${src}`;
  try {
    return new URL(src, baseUrl).toString();
  } catch {
    return null;
  }
}

function detectColorFromName(name) {
  const lower = name.toLocaleLowerCase('tr-TR');
  if (lower.includes('gold') || lower.includes('altın')) return 'Gold';
  return 'Gümüş';
}

/**
 * Parses Schema.org ItemList JSON-LD used by toptantakiaksesuar.com (ikas)
 * and falls back to common Turkish e-commerce DOM card selectors.
 */
export async function scrapeCategoryProducts(categorySlug, baseUrl = DEFAULT_SOURCE_BASE) {
  const cacheKey = `${baseUrl}:${categorySlug}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const candidatePaths = CATEGORY_PATH_MAP[categorySlug] || [`/${categorySlug}`];
  const products = [];

  for (const path of candidatePaths) {
    try {
      const targetUrl = `${baseUrl.replace(/\/$/, '')}${path}`;
      const response = await axios.get(targetUrl, {
        timeout: 6500,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
        },
      });

      const $ = cheerio.load(response.data);

      // 1. Prefer Schema.org ItemList JSON-LD (ikas / toptantakiaksesuar.com)
      $('script[type="application/ld+json"]').each((_idx, el) => {
        try {
          const parsed = JSON.parse($(el).text());
          if (parsed?.['@type'] !== 'ItemList' || !Array.isArray(parsed.itemListElement)) {
            return;
          }
          parsed.itemListElement.forEach((entry, i) => {
            const item = entry?.item;
            if (!item?.name || !item?.image) return;
            const rawImg = Array.isArray(item.image) ? item.image[0] : item.image;
            const image = resolveImageUrl(rawImg, baseUrl);
            const rawPrice = item.offers?.price != null ? Number(item.offers.price) : null;
            const price =
              Number.isFinite(rawPrice) && rawPrice > 0
                ? Math.round(rawPrice * 1.45 * 100) / 100
                : 299.9;
            if (!image) return;

            const defaultColor = detectColorFromName(item.name);
            products.push({
              id: `live-${categorySlug}-${i + 1}`,
              sku: `LIL-${categorySlug.slice(0, 3).toUpperCase()}-L${String(i + 1).padStart(2, '0')}`,
              name: String(item.name).trim(),
              category: categorySlug,
              price,
              image,
              hasColorOptions: true,
              defaultColor: 'Gümüş',
              availableColors: ['Gümüş', 'Gold'],
              material: '316L Paslanmaz Çelik',
              finish: `${defaultColor} · 316L Çelik`,
              description: `${item.name} — 316L paslanmaz çelikten üretilmiştir. Suya, parfüme ve tere karşı dayanıklıdır. Kararma yapmaz, anti-alerjiktir.`,
              inStock: true,
              source: 'live-scraper',
            });
          });
        } catch {
          // ignore malformed json-ld block
        }
      });

      if (products.length > 0) break;

      // 2. Fallback to common Turkish storefront DOM selectors
      const cardSelectors = [
        '.productItem',
        '.showcase',
        '.product-item',
        '.product-card',
        'li.product',
      ];

      $(cardSelectors.join(', ')).each((idx, el) => {
        const $el = $(el);
        const name = (
          $el.find('.productName a, .showcase-title a, .product-title, h2, h3').first().text() || ''
        ).trim();

        const rawPrice = (
          $el
            .find('.discountPriceSpan, .currentPrice, .showcase-price-new, .price ins, .price')
            .first()
            .text() || ''
        ).trim();

        const price = parseTurkishPrice(rawPrice);
        const imgEl = $el.find('img').first();
        const rawImage =
          imgEl.attr('data-original') || imgEl.attr('data-src') || imgEl.attr('src') || '';
        const image = resolveImageUrl(rawImage, baseUrl);

        if (name && price && image) {
          const defaultColor = detectColorFromName(name);
          products.push({
            id: `live-${categorySlug}-${idx + 1}`,
            sku: `LIL-${categorySlug.slice(0, 3).toUpperCase()}-D${String(idx + 1).padStart(2, '0')}`,
            name,
            category: categorySlug,
            price,
            image,
            images: {
              silver: image,
              gold: image,
              roseGold: image,
            },
            defaultColor,
            availableColors: ['Gümüş', 'Gold', 'Rose Gold'],
            material: '316L Paslanmaz Çelik',
            finish: `${defaultColor} · 316L Çelik`,
            description: `${name} — 316L paslanmaz çelikten üretilmiştir. Suya, parfüme ve tere karşı dayanıklıdır. Kararma yapmaz, anti-alerjiktir.`,
            inStock: true,
            source: 'live-scraper',
          });
        }
      });

      if (products.length > 0) break;
    } catch {
      continue;
    }
  }

  cache.set(cacheKey, { timestamp: Date.now(), data: products });
  return products;
}

export async function scrapeAllProducts(categoryFilter = null, baseUrl = DEFAULT_SOURCE_BASE) {
  const categories = categoryFilter ? [categoryFilter] : Object.keys(CATEGORY_PATH_MAP);
  const results = await Promise.all(
    categories.map((cat) => scrapeCategoryProducts(cat, baseUrl))
  );
  return results.flat();
}
