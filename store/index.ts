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
  removeFromCart: (productId: number, size: string) => void;
  updateCartQuantity: (productId: number, size: string, quantity: number) => void;
  clearCart: () => void;
  
  addToWishlist: (productId: number) => void;
  removeFromWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  clearWishlist: () => void;
  
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

export const useStore = create<Store>((set, get) => ({
  cart: [],
  wishlist: [],
  toasts: [],
  
  addToCart: (item) => {
    set((state) => {
      const existing = state.cart.find(
        (c) => c.productId === item.productId && c.size === item.size
      );
      if (existing) {
        return {
          cart: state.cart.map((c) =>
            c.productId === item.productId && c.size === item.size
              ? { ...c, quantity: c.quantity + item.quantity }
              : c
          ),
        };
      }
      return { cart: [...state.cart, item] };
    });
  },
  
  removeFromCart: (productId, size) => {
    set((state) => ({
      cart: state.cart.filter(
        (c) => !(c.productId === productId && c.size === size)
      ),
    }));
  },
  
  updateCartQuantity: (productId, size, quantity) => {
    set((state) => ({
      cart: state.cart.map((c) =>
        c.productId === productId && c.size === size
          ? { ...c, quantity: Math.max(1, quantity) }
          : c
      ),
    }));
  },
  
  clearCart: () => set({ cart: [] }),
  
  addToWishlist: (productId) => {
    set((state) => {
      if (!state.wishlist.find((w) => w.productId === productId)) {
        return { wishlist: [...state.wishlist, { productId }] };
      }
      return state;
    });
  },
  
  removeFromWishlist: (productId) => {
    set((state) => ({
      wishlist: state.wishlist.filter((w) => w.productId !== productId),
    }));
  },
  
  isInWishlist: (productId) => {
    return get().wishlist.some((w) => w.productId === productId);
  },
  
  clearWishlist: () => set({ wishlist: [] }),
  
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
    return get().orders;
  },
  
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
