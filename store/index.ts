import { create } from 'zustand';
import { CartItem, WishlistItem, Merchant, Order, ProductReview, MerchantMessage } from '@/types';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface Store {
  cart: CartItem[];
  wishlist: WishlistItem[];
  toasts: Toast[];
  
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string | number, size: string) => void;
  updateCartQuantity: (productId: string | number, size: string, quantity: number) => void;
  clearCart: () => void;
  
  addToWishlist: (productId: string | number) => void;
  removeFromWishlist: (productId: string | number) => void;
  isInWishlist: (productId: string | number) => boolean;
  clearWishlist: () => void;
  setSaved: (cart: CartItem[], wishlist: WishlistItem[]) => void;
  refreshPrices: (products: { id: string | number; price: number }[]) => void;
  
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

function loadCart(): CartItem[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = localStorage.getItem('shdwmen_cart');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function persistCart(cart: CartItem[]) {
  try {
    if (typeof window === 'undefined') return;
    localStorage.setItem('shdwmen_cart', JSON.stringify(cart));
  } catch (e) {
    // ignore
  }
}

function loadWishlist(): WishlistItem[] {
  try {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('shdwmen_wishlist') || '[]');
  } catch (e) {
    return [];
  }
}

function persistWishlist(wishlist: WishlistItem[]) {
  try {
    if (typeof window === 'undefined') return;
    localStorage.setItem('shdwmen_wishlist', JSON.stringify(wishlist));
  } catch (e) {
    // ignore
  }
}

export const useStore = create<Store>((set, get) => ({
  cart: loadCart(),
  wishlist: loadWishlist(),
  toasts: [],
  
  addToCart: (item) => {
    set((state) => {
      const existing = state.cart.find(
        (c) => c.productId === item.productId && c.size === item.size
      );
      const newCart = existing
        ? state.cart.map((c) =>
            c.productId === item.productId && c.size === item.size
              ? { ...c, quantity: c.quantity + item.quantity }
              : c
          )
        : [...state.cart, item];
      persistCart(newCart);
      return { cart: newCart };
    });
  },
  
  removeFromCart: (productId, size) => {
    set((state) => {
      const newCart = state.cart.filter(
        (c) => !(c.productId === productId && c.size === size)
      );
      persistCart(newCart);
      return { cart: newCart };
    });
  },
  
  updateCartQuantity: (productId, size, quantity) => {
    set((state) => {
      const newCart = state.cart.map((c) =>
        c.productId === productId && c.size === size
          ? { ...c, quantity: Math.max(1, quantity) }
          : c
      );
      persistCart(newCart);
      return { cart: newCart };
    });
  },
  
  // Saved cart prices go stale when a sale starts or ends.
  refreshPrices: (products) => {
    set((state) => {
      const prices = new Map(products.map((p) => [p.id, Number(p.price)]));
      let changed = false;
      const cart = state.cart.map((item) => {
        const price = prices.get(item.productId);
        if (price === undefined || price === item.price) return item;
        changed = true;
        return { ...item, price };
      });
      if (!changed) return state;
      persistCart(cart);
      return { cart };
    });
  },

  clearCart: () => {
    set(() => {
      persistCart([]);
      return { cart: [] };
    });
  },
  
  addToWishlist: (productId) => {
    set((state) => {
      if (state.wishlist.find((w) => w.productId === productId)) return state;
      const wishlist = [...state.wishlist, { productId }];
      persistWishlist(wishlist);
      return { wishlist };
    });
  },
  
  removeFromWishlist: (productId) => {
    set((state) => {
      const wishlist = state.wishlist.filter((w) => w.productId !== productId);
      persistWishlist(wishlist);
      return { wishlist };
    });
  },
  
  isInWishlist: (productId) => {
    return get().wishlist.some((w) => w.productId === productId);
  },
  
  clearWishlist: () => {
    persistWishlist([]);
    set({ wishlist: [] });
  },

  setSaved: (cart, wishlist) => {
    persistCart(cart);
    persistWishlist(wishlist);
    set({ cart, wishlist });
  },
  
  showToast: (message, type = 'info') => {
    const id = Date.now().toString();
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    setTimeout(() => {
      get().removeToast(id);
    }, 3000);
  },
  
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

// Merchant Store
interface MerchantStore {
  merchant: Merchant | null;
  isLoggedIn: boolean;
  
  login: (merchant: Merchant) => void;
  logout: () => void;
  updateProfile: (merchant: Partial<Merchant>) => void;
}

export const useMerchantStore = create<MerchantStore>((set) => ({
  merchant: null,
  isLoggedIn: false,
  
  login: (merchant) => set({ merchant, isLoggedIn: true }),
  logout: () => set({ merchant: null, isLoggedIn: false }),
  updateProfile: (updates) =>
    set((state) => ({
      merchant: state.merchant ? { ...state.merchant, ...updates } : null,
    })),
}));

// Order Store
interface OrderStore {
  orders: Order[];
  reviews: ProductReview[];
  messages: MerchantMessage[];
  
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  getOrdersByMerchant: (merchantId: string) => Order[];
  getOrdersByUser: (userId: string) => Order[];
  cancelOrder: (orderId: string) => void;
  
  addReview: (review: ProductReview) => void;
  getReviewsByProduct: (productId: number) => ProductReview[];
  deleteReview: (reviewId: string) => void;
  
  addMessage: (message: MerchantMessage) => void;
  addReply: (messageId: string, reply: MerchantMessage['replies'][0]) => void;
  updateMessageStatus: (messageId: string, status: MerchantMessage['status']) => void;
  getMessagesByMerchant: (merchantId: string) => MerchantMessage[];
}

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],
  reviews: [],
  messages: [],
  
  addOrder: (order) =>
    set((state) => ({ orders: [...state.orders, order] })),
  
  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      ),
    })),
  
  getOrdersByMerchant: (merchantId) => {
    return get().orders.filter((order) => order.merchantId === merchantId);
  },
  
  getOrdersByUser: (userId) => {
    return get().orders.filter((order) => order.userId === userId);
  },
  
  cancelOrder: (orderId) =>
    set((state) => ({
      orders: state.orders.map((order) =>
        order.id === orderId ? { ...order, status: 'cancelled' } : order
      ),
    })),
  
  addReview: (review) =>
    set((state) => ({ reviews: [...state.reviews, review] })),
  
  getReviewsByProduct: (productId) => {
    return get().reviews.filter((r) => r.productId === productId);
  },
  
  deleteReview: (reviewId) =>
    set((state) => ({
      reviews: state.reviews.filter((r) => r.id !== reviewId),
    })),
  
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  
  addReply: (messageId, reply) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId
          ? { ...m, replies: [...m.replies, reply], status: 'replied' }
          : m
      ),
    })),
  
  updateMessageStatus: (messageId, status) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, status } : m
      ),
    })),
  
  getMessagesByMerchant: (merchantId) => {
    return get().messages;
  },
}));
