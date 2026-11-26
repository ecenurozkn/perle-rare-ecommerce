import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  CartItem,
  DeliveryFormData,
  Order,
  OrderStatus,
  Product,
  RingSize,
  ToastItem,
} from '../types';
import {
  ADMIN_ACCESS_CODE,
  FREE_SHIPPING_THRESHOLD,
  INITIAL_DEMO_ORDERS,
  ORDER_STATUS_MAP,
  SHIPPING_FEE,
} from '../data/catalog';
import { generateOrderNumber } from '../utils/formatters';

const CART_STORAGE_KEY = 'perle_rare_cart_v1';
const ORDERS_STORAGE_KEY = 'perle_rare_orders_v1';
const ACTIVE_ORDER_KEY = 'perle_rare_last_order_v1';
const ADMIN_SESSION_KEY = 'perle_rare_admin_auth_v1';

export interface AddItemOptions {
  quantity?: number;
  ringSize?: RingSize;
}

export function buildVariantKey(productId: string, ringSize?: RingSize): string {
  return ringSize ? `${productId}::size-${ringSize}` : `${productId}::standard`;
}

interface StoreContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  shippingCost: number;
  grandTotal: number;
  remainingForFreeShipping: number;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  isAdminAuthenticated: boolean;
  isAdminModalOpen: boolean;
  openAdminModal: () => void;
  closeAdminModal: () => void;
  authenticateAdmin: (code: string) => boolean;
  logoutAdmin: () => void;
  orders: Order[];
  activeTrackingOrderNumber: string | null;
  setActiveTrackingOrderNumber: (orderNumber: string | null) => void;
  getOrderByNumber: (orderNumber: string) => Order | undefined;
  placeOrder: (delivery: DeliveryFormData, paymentMethod?: string) => Order;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  addItem: (product: Product, options?: AddItemOptions) => void;
  removeItem: (variantKey: string) => void;
  updateQuantity: (variantKey: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  toasts: ToastItem[];
  showToast: (title: string, description?: string, variant?: 'success' | 'info') => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry?.product?.id) &&
        Boolean(entry?.variantKey) &&
        typeof entry.quantity === 'number' &&
        entry.quantity > 0
    );
  } catch {
    return [];
  }
}

function loadInitialOrders(): Order[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_ORDERS));
      return INITIAL_DEMO_ORDERS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_DEMO_ORDERS;
    }
    return parsed;
  } catch {
    return INITIAL_DEMO_ORDERS;
  }
}

function loadLastTrackedOrderNumber(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_ORDER_KEY);
  } catch {
    return null;
  }
}

function loadAdminSession(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [orders, setOrders] = useState<Order[]>(loadInitialOrders);
  const [activeTrackingOrderNumber, setActiveTrackingOrderNumberState] = useState<string | null>(
    loadLastTrackedOrderNumber
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(loadAdminSession);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ORDERS_STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) setOrders(parsed);
        } catch {
          // ignore
        }
      }
      if (event.key === CART_STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) setItems(parsed);
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setActiveTrackingOrderNumber = useCallback((orderNumber: string | null) => {
    setActiveTrackingOrderNumberState(orderNumber);
    try {
      if (orderNumber) {
        window.localStorage.setItem(ACTIVE_ORDER_KEY, orderNumber);
      } else {
        window.localStorage.removeItem(ACTIVE_ORDER_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, variant: 'success' | 'info' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3400);
    },
    [dismissToast]
  );

  const openAdminModal = useCallback(() => setIsAdminModalOpen(true), []);
  const closeAdminModal = useCallback(() => setIsAdminModalOpen(false), []);

  const authenticateAdmin = useCallback((code: string): boolean => {
    if (code.trim().toUpperCase() === ADMIN_ACCESS_CODE) {
      setIsAdminAuthenticated(true);
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      } catch {
        // ignore
      }
      setIsAdminModalOpen(false);
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false);
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const addItem = useCallback(
    (product: Product, options?: AddItemOptions) => {
      const quantity = options?.quantity ?? 1;
      const selectedRingSize = product.category === 'yuzuk' ? options?.ringSize : undefined;
      const variantKey = buildVariantKey(product.id, selectedRingSize);

      setItems((prev) => {
        const existing = prev.find((item) => item.variantKey === variantKey);
        if (existing) {
          return prev.map((item) =>
            item.variantKey === variantKey
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          {
            variantKey,
            product,
            selectedRingSize,
            quantity,
          },
        ];
      });

      const suffix = selectedRingSize ? ` (${selectedRingSize} Numara)` : '';
      showToast('Sepete Eklendi', `${product.name}${suffix}`, 'success');
    },
    [showToast]
  );

  const removeItem = useCallback((variantKey: string) => {
    setItems((prev) => prev.filter((item) => item.variantKey !== variantKey));
  }, []);

  const updateQuantity = useCallback((variantKey: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.variantKey !== variantKey));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.variantKey === variantKey ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openCheckout = useCallback(() => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => setIsCheckoutOpen(false), []);

  const totals = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal =
      Math.round(
        items.reduce((sum, item) => sum + item.product.price * item.quantity, 0) * 100
      ) / 100;
    const shippingCost =
      subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const grandTotal = Math.round((subtotal + shippingCost) * 100) / 100;
    const remainingForFreeShipping = Math.max(
      0,
      Math.round((FREE_SHIPPING_THRESHOLD - subtotal) * 100) / 100
    );
    return { totalItems, subtotal, shippingCost, grandTotal, remainingForFreeShipping };
  }, [items]);

  const placeOrder = useCallback(
    (delivery: DeliveryFormData, paymentMethod = 'iyzico 3D Secure'): Order => {
      const nowIso = new Date().toISOString();
      const orderNumber = generateOrderNumber();

      const newOrder: Order = {
        id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderNumber,
        status: 'preparing',
        paymentMethod,
        customer: { ...delivery },
        items: items.map(({ product, quantity, selectedRingSize }) => ({
          productId: product.id,
          brand: product.brand,
          name: product.name,
          image: product.image,
          selectedRingSize,
          unitPrice: product.price,
          quantity,
        })),
        itemCount: totals.totalItems,
        subtotal: totals.subtotal,
        shippingCost: totals.shippingCost,
        totalAmount: totals.grandTotal,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setActiveTrackingOrderNumber(orderNumber);
      setItems([]);
      setIsCheckoutOpen(false);
      showToast('Ödeme Doğrulandı & Sipariş Alındı', `Sipariş No: #${orderNumber}`, 'success');
      return newOrder;
    },
    [items, totals, setActiveTrackingOrderNumber, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      const nowIso = new Date().toISOString();
      let updatedNumber = '';
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          updatedNumber = order.orderNumber;
          return {
            ...order,
            status: nextStatus,
            updatedAt: nowIso,
          };
        })
      );
      const statusLabel = ORDER_STATUS_MAP[nextStatus].label;
      showToast(
        'Sipariş Durumu Güncellendi',
        updatedNumber ? `#${updatedNumber} → ${statusLabel}` : statusLabel,
        'info'
      );
    },
    [showToast]
  );

  const getOrderByNumber = useCallback(
    (orderNumber: string) => {
      const normalized = orderNumber.trim().replace(/^#/, '').toUpperCase();
      return orders.find((o) => o.orderNumber.toUpperCase() === normalized);
    },
    [orders]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      items,
      ...totals,
      isCartOpen,
      isCheckoutOpen,
      isAdminAuthenticated,
      isAdminModalOpen,
      openAdminModal,
      closeAdminModal,
      authenticateAdmin,
      logoutAdmin,
      orders,
      activeTrackingOrderNumber,
      setActiveTrackingOrderNumber,
      getOrderByNumber,
      placeOrder,
      updateOrderStatus,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
      openCheckout,
      closeCheckout,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      items,
      totals,
      isCartOpen,
      isCheckoutOpen,
      isAdminAuthenticated,
      isAdminModalOpen,
      openAdminModal,
      closeAdminModal,
      authenticateAdmin,
      logoutAdmin,
      orders,
      activeTrackingOrderNumber,
      setActiveTrackingOrderNumber,
      getOrderByNumber,
      placeOrder,
      updateOrderStatus,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
      openCheckout,
      closeCheckout,
      toasts,
      showToast,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useCart(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
