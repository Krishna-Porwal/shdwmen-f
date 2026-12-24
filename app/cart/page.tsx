'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useStore } from '@/store';
import { useRouter } from 'next/navigation';
import PincodeCheck from '@/components/PincodeCheck';
import { getProductsByIds } from '@/lib/products';
import type { Product } from '@/types';

function CartContent() {
  const [delivery, setDelivery] = useState<number | null>(null);
  const router = useRouter();
  const { cart, removeFromCart, updateCartQuantity, showToast, refreshPrices } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCartProducts = async () => {
      if (cart.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      const productIds = cart.map((item) => item.productId);
      const fetched = await getProductsByIds(productIds);
      setProducts(fetched);
      refreshPrices(fetched);
      setLoading(false);
    };

    fetchCartProducts();
  }, [cart]);

  const productMap = new Map(products.map((product) => [product.id, product]));

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Number((subtotal * 0.05).toFixed(2));
  const total = Number((subtotal + tax + (delivery || 0)).toFixed(2));

  const handleCheckout = () => {
    if (cart.length === 0) {
      showToast('Cart is empty', 'error');
      return;
    }
    router.push('/checkout');
  };

  if (loading) {
    return (
      <div className="w-full pt-[72px] min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">Loading cart...</p>
      </div>
    );
  }

  return (
    <div className="w-full pt-[72px] min-h-screen bg-white">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-10">
        <h1 className="font-display text-3xl sm:text-4xl uppercase mb-8" style={{ letterSpacing: '0.04em' }}>
          Your Cart
        </h1>

        {cart.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-600 mb-4">Your cart is empty</p>
            <button onClick={() => router.push('/shop')} className="btn btn-primary">
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_0.9fr]">
            <div className="space-y-6">
              {cart.map((item) => {
                const product = productMap.get(item.productId);
                return (
                  <div key={`${item.productId}-${item.size}`} className="grid grid-cols-[100px_1fr] sm:grid-cols-[120px_1fr] gap-4 p-4 sm:p-5 border border-gray-200 rounded-3xl items-center">
                    <Link href={`/product/${item.productId}`} className="relative block w-full h-24 sm:h-28 rounded-3xl overflow-hidden bg-gray-100">
                      <Image
                        src={product?.image_url || product?.imgs?.[0] || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80'}
                        alt={product?.name || `Product ${item.productId}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 120px"
                        className="object-cover"
                      />
                    </Link>
                    <div>
                      <p className="text-sm font-bold mb-1">{product?.name || `Item ${item.productId}`}</p>
                      <p className="text-xs text-gray-500 mb-3">Size: {item.size}</p>
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="inline-flex items-center rounded-full border border-gray-200 overflow-hidden">
                          <button
                            onClick={() => updateCartQuantity(item.productId, item.size, item.quantity - 1)}
                            className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
                          >
                            −
                          </button>
                          <span className="px-4 py-2 text-sm font-bold">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.productId, item.size, item.quantity + 1)}
                            className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            removeFromCart(item.productId, item.size);
                            showToast('Removed from cart', 'info');
                          }}
                          className="text-xs text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="mt-3 text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-gray-100 rounded-3xl p-8 h-fit">
              <h2 className="text-base font-bold uppercase mb-6 tracking-[0.12em]">Order Summary</h2>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Delivery</span>
                  <span className={delivery === 0 ? 'font-semibold text-green-600' : ''}>
                    {delivery === null ? 'Check PIN code below' : delivery === 0 ? 'Free' : `₹${delivery.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax (5%)</span>
                  <span>₹{tax.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="border-t border-gray-300 pt-5 mb-8">
                <div className="flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="mb-4 bg-white rounded-2xl">
                <PincodeCheck items={cart.map((item) => ({ product_id: item.productId, quantity: item.quantity }))} onFee={setDelivery} />
              </div>
              <button onClick={handleCheckout} className="btn btn-primary w-full mb-3">
                Proceed to Checkout
              </button>
              <button onClick={() => router.push('/shop')} className="btn btn-outline-dark w-full">
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Anyone can look at their cart; signing in is asked for at checkout.
export default function CartPage() {
  return <CartContent />;
}
