export type CategorySlug =
  | 'kolye'
  | 'kupe'
  | 'bileklik'
  | 'sahmerdan'
  | 'yuzuk'
  | 'saat';

export type BrandName = 'Swarovski' | 'Pandora' | 'So Chic';

export type RingSize = 6 | 7 | 8 | 9 | 10;

export type OrderStatus =
  | 'preparing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered';

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  tagline: string;
  image: string;
}

export interface Product {
  id: string;
  brand: BrandName;
  name: string;
  category: CategorySlug;
  price: number;
  originalPrice?: number;
  image: string;
  gallery: string[];
  description: string;
  material: string;
  specs: string[];
  isAdjustable?: boolean;
  badge?: 'Çok Satan' | 'Viral' | 'Yeni' | 'İkonik';
  isViral?: boolean;
  rating: number;
  reviewCount: number;
}

export interface CartItem {
  variantKey: string;
  product: Product;
  selectedRingSize?: RingSize;
  quantity: number;
}

export interface DeliveryFormData {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  district: string;
  address: string;
}

export interface PaymentFormData {
  cardHolder: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
}

export interface OrderItemSnapshot {
  productId: string;
  brand: BrandName;
  name: string;
  image: string;
  selectedRingSize?: RingSize;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod?: string;
  customer: DeliveryFormData;
  items: OrderItemSnapshot[];
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info';
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';
