import { scrapeAllProducts } from '../server/scraper.js';

/**
 * Vercel / Netlify compatible Serverless Function endpoint: GET /api/products
 */
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const category = typeof req.query?.category === 'string' ? req.query.category : null;

  try {
    const products = await scrapeAllProducts(category);
    if (products.length > 0) {
      return res.status(200).json({
        source: 'live',
        count: products.length,
        products,
      });
    }

    return res.status(200).json({
      source: 'fallback-required',
      count: 0,
      products: [],
    });
  } catch {
    return res.status(200).json({
      source: 'fallback-required',
      count: 0,
      products: [],
    });
  }
}
