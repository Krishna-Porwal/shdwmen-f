'use client';

/** Keeps the signed-in customer's cart and wishlist saved to their account. */
import { useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_BASE_URL } from '@/lib/api.config';
import { useStore } from '@/store';
import type { CartItem, WishlistItem } from '@/types';

const OWNER_KEY = 'shdwmen_owner';

const mergeCarts = (local: CartItem[], server: CartItem[]) => {
  const merged = new Map(server.map((item) => [`${item.productId}|${item.size}`, item]));
  local.forEach((item) => merged.set(`${item.productId}|${item.size}`, item));
  return Array.from(merged.values());
};

export default function AccountSync() {
  const { isLoaded, userId, getToken } = useAuth();

  useEffect(() => {
    if (!isLoaded) return;

    if (!userId) {
      // Signed out: do not leave one customer's items for the next person.
      if (localStorage.getItem(OWNER_KEY)) {
        localStorage.removeItem(OWNER_KEY);
        useStore.setState({ cart: [], wishlist: [] });
        localStorage.removeItem('shdwmen_cart');
        localStorage.removeItem('shdwmen_wishlist');
      }
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let unsubscribe: (() => void) | undefined;

    const call = async (path: string, body?: unknown) => {
      const token = await getToken();
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method: body ? 'PUT' : 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) throw new Error(`Sync failed (${response.status})`);
      return response.json();
    };

    const push = () => {
      const { cart, wishlist } = useStore.getState();
      Promise.all([
        call('/cart/sync', { items: cart.map((i) => ({ product_id: i.productId, size: i.size, quantity: i.quantity })) }),
        call('/wishlist/sync', { product_ids: wishlist.map((i) => i.productId) }),
      ]).catch((error) => console.error(error));
    };

    const start = async () => {
      const [cartRows, wishlistRows] = await Promise.all([call('/cart'), call('/wishlist')]);
      if (cancelled) return;

      const serverCart: CartItem[] = cartRows.map((row: any) => ({
        productId: row.product_id,
        size: row.size || '',
        quantity: row.quantity,
        price: Number(row.price),
      }));
      const serverWishlist: WishlistItem[] = wishlistRows.map((row: any) => ({ productId: row.product_id }));

      // Items added while signed out join the account on first sign-in only.
      const firstSignIn = !localStorage.getItem(OWNER_KEY);
      const { cart, wishlist, setSaved } = useStore.getState();
      setSaved(
        firstSignIn ? mergeCarts(cart, serverCart) : serverCart,
        firstSignIn
          ? Array.from(new Set([...serverWishlist, ...wishlist].map((i) => i.productId))).map((productId) => ({ productId }))
          : serverWishlist
      );
      localStorage.setItem(OWNER_KEY, userId);
      if (firstSignIn) push();

      unsubscribe = useStore.subscribe((state, previous) => {
        if (state.cart === previous.cart && state.wishlist === previous.wishlist) return;
        clearTimeout(timer);
        timer = setTimeout(push, 800);
      });
    };

    start().catch((error) => console.error(error));

    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsubscribe?.();
    };
  }, [isLoaded, userId, getToken]);

  return null;
}
