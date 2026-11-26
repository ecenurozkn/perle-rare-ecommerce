import express from 'express';
import cors from 'cors';
import { scrapeAllProducts } from './scraper.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'lilea-scraper-api' });
});

app.get('/api/products', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : null;
  const sourceUrl = typeof req.query.sourceUrl === 'string' ? req.query.sourceUrl : undefined;

  try {
    const products = await scrapeAllProducts(category, sourceUrl);
    if (products.length > 0) {
      return res.json({
        source: 'live',
        count: products.length,
        products,
      });
    }

    return res.status(200).json({
      source: 'fallback-required',
      count: 0,
      products: [],
      message: 'Canlı kaynaktan ürün verisi alınamadı; istemci önbellek kataloğunu kullanmalıdır.',
    });
  } catch (error) {
    return res.status(200).json({
      source: 'fallback-required',
      count: 0,
      products: [],
      message: error instanceof Error ? error.message : 'Scraping error',
    });
  }
});

app.listen(PORT, () => {
  console.log(`[LİLÉA API] Scraper servisi http://localhost:${PORT} adresinde hazır.`);
});
