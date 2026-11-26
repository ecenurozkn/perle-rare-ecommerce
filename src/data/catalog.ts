import productsData from './products.json';
import type {
  CategoryInfo,
  Order,
  OrderStatus,
  Product,
  RingSize,
} from '../types';

export const ADMIN_ACCESS_CODE = 'ADMIN2026';
export const FREE_SHIPPING_THRESHOLD = 1000;
export const SHIPPING_FEE = 50;

export const RING_SIZES: RingSize[] = [6, 7, 8, 9, 10];

export interface RingSizeGuideRow {
  size: RingSize;
  diameterMm: number;
  circumferenceMm: number;
  trEquivalent: string;
}

export const RING_SIZE_GUIDE: RingSizeGuideRow[] = [
  { size: 6, diameterMm: 16.5, circumferenceMm: 51.9, trEquivalent: '12 No' },
  { size: 7, diameterMm: 17.3, circumferenceMm: 54.4, trEquivalent: '14–15 No' },
  { size: 8, diameterMm: 18.1, circumferenceMm: 57.0, trEquivalent: '17 No' },
  { size: 9, diameterMm: 18.9, circumferenceMm: 59.5, trEquivalent: '19–20 No' },
  { size: 10, diameterMm: 19.8, circumferenceMm: 62.1, trEquivalent: '22 No' },
];

export interface OrderStatusMeta {
  key: OrderStatus;
  step: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const ORDER_STATUS_STEPS: OrderStatusMeta[] = [
  {
    key: 'preparing',
    step: 1,
    label: 'Ürün Hazırlanıyor',
    shortLabel: 'Hazırlanıyor',
    description: 'Siparişiniz onaylandı, özel Perle Rare kutunuz ve mücevherleriniz özenle hazırlanıyor.',
  },
  {
    key: 'shipped',
    step: 2,
    label: 'Kargoda',
    shortLabel: 'Kargoda',
    description: 'Paketiniz sigortalı kargo firmasına teslim edildi ve transfer merkezinde ilerliyor.',
  },
  {
    key: 'out_for_delivery',
    step: 3,
    label: 'Dağıtıma Çıktı',
    shortLabel: 'Dağıtımda',
    description: 'Kuryeniz paketinizi adresinize ulaştırmak üzere dağıtıma çıktı.',
  },
  {
    key: 'delivered',
    step: 4,
    label: 'Teslim Edildi',
    shortLabel: 'Teslim Edildi',
    description: 'Siparişiniz teslim edildi. Perle Rare zarafetini güzel günlerde kullanın.',
  },
];

export const ORDER_STATUS_MAP: Record<OrderStatus, OrderStatusMeta> = {
  preparing: ORDER_STATUS_STEPS[0],
  shipped: ORDER_STATUS_STEPS[1],
  out_for_delivery: ORDER_STATUS_STEPS[2],
  delivered: ORDER_STATUS_STEPS[3],
};

export const CURATED_PRODUCTS: Product[] = productsData as Product[];

function firstImageFor(cat: CategoryInfo['slug'], fallback: string): string {
  const found = CURATED_PRODUCTS.find((p) => p.category === cat);
  return found ? found.image : fallback;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: 'kolye',
    name: 'Kolye',
    tagline: 'Swan, Stella & Minimal Zincir',
    image: firstImageFor('kolye', '/products/pd-kolye-01-1.webp'),
  },
  {
    slug: 'kupe',
    name: 'Küpe',
    tagline: 'Kristal, Halka & Damla Kesim',
    image: firstImageFor('kupe', '/products/pd-kupe-01-1.webp'),
  },
  {
    slug: 'bileklik',
    name: 'Bileklik',
    tagline: 'Moments Yılan Zincir & Su Yolu',
    image: firstImageFor('bileklik', '/products/pd-bileklik-01-1.webp'),
  },
  {
    slug: 'sahmerdan',
    name: 'Şahmerdan',
    tagline: 'Zarif El Üstü İnce Zincir',
    image: firstImageFor('sahmerdan', '/products/sc-sahmerdan-01-1.webp'),
  },
  {
    slug: 'yuzuk',
    name: 'Yüzük',
    tagline: 'Baget, Pavé & Tektaş (6–10)',
    image: firstImageFor('yuzuk', '/products/pd-yuzuk-02-1.webp'),
  },
  {
    slug: 'saat',
    name: 'Saat',
    tagline: 'Kristal Kadran & Çelik Kordon',
    image: firstImageFor('saat', '/products/sw-saat-01-1.webp'),
  },
];

const demoBracelet =
  CURATED_PRODUCTS.find((p) => p.id === 'pd-bileklik-03') ||
  CURATED_PRODUCTS.find((p) => p.category === 'bileklik') ||
  CURATED_PRODUCTS[0];

const demoWatch =
  CURATED_PRODUCTS.find((p) => p.category === 'saat') ||
  CURATED_PRODUCTS[1] ||
  CURATED_PRODUCTS[0];

const demoRing =
  CURATED_PRODUCTS.find((p) => p.id === 'pd-yuzuk-02') ||
  CURATED_PRODUCTS.find((p) => p.category === 'yuzuk') ||
  CURATED_PRODUCTS[0];

export const INITIAL_DEMO_ORDERS: Order[] = [
  {
    id: 'demo-order-1',
    orderNumber: 'PRL-260514',
    status: 'shipped',
    paymentMethod: 'iyzico 3D Secure (•••• 4543)',
    customer: {
      fullName: 'Selin Demirtaş',
      email: 'selin.demirtas@ornek.com',
      phone: '0532 418 72 90',
      city: 'İstanbul',
      district: 'Beşiktaş',
      address: 'Bebek Mah. Cevdetpaşa Cad. No:52 D:4',
    },
    items: [
      {
        productId: demoWatch.id,
        brand: demoWatch.brand,
        name: demoWatch.name,
        image: demoWatch.image,
        unitPrice: demoWatch.price,
        quantity: 1,
      },
      {
        productId: demoBracelet.id,
        brand: demoBracelet.brand,
        name: demoBracelet.name,
        image: demoBracelet.image,
        unitPrice: demoBracelet.price,
        quantity: 1,
      },
    ],
    itemCount: 2,
    subtotal: demoWatch.price + demoBracelet.price,
    shippingCost: demoWatch.price + demoBracelet.price >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE,
    totalAmount:
      demoWatch.price +
      demoBracelet.price +
      (demoWatch.price + demoBracelet.price >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE),
    createdAt: '2026-11-24T13:20:00.000Z',
    updatedAt: '2026-11-25T09:15:00.000Z',
  },
  {
    id: 'demo-order-2',
    orderNumber: 'PRL-260519',
    status: 'preparing',
    paymentMethod: 'iyzico 3D Secure (•••• 5200)',
    customer: {
      fullName: 'Zeynep Karahan',
      email: 'zeynep.karahan@ornek.com',
      phone: '0544 892 15 34',
      city: 'Ankara',
      district: 'Çankaya',
      address: 'Tunalı Hilmi Cad. Bülten Sok. No:19 D:4',
    },
    items: [
      {
        productId: demoRing.id,
        brand: demoRing.brand,
        name: demoRing.name,
        image: demoRing.image,
        selectedRingSize: 7,
        unitPrice: demoRing.price,
        quantity: 1,
      },
    ],
    itemCount: 1,
    subtotal: demoRing.price,
    shippingCost: demoRing.price >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE,
    totalAmount:
      demoRing.price + (demoRing.price >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE),
    createdAt: '2026-11-26T08:40:00.000Z',
    updatedAt: '2026-11-26T08:40:00.000Z',
  },
];
