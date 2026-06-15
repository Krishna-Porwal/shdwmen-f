'use client';

import { useStore } from '@/store';
import { getProductById } from '@/lib/products';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function CartPage() {
  const router = useRouter();
  const cart = useStore((state) => state.cart);
  const { removeFromCart, updateCartQuantity, showToast } = useStore();

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (cart.length === 0) {
      showToast('Cart is empty', 'error');
      return;
    }
    router.push('/checkout');
  };

  return (
    <div className="w-full pt-[72px]">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-[1fr_360px] gap-6 sm:gap-10 md:grid-cols-1">
          {/* CART ITEMS */}
          <div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl uppercase mb-6 sm:mb-8" style={{ letterSpacing: '0.04em' }}>
              Your Cart
            </h1>

            {cart.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-2xl text-gray-600 mb-4">Your cart is empty</p>
                <button
                  onClick={() => router.push('/shop')}
                  className="btn btn-primary"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.map((item) => {
                  const product = getProductById(item.productId);
                  if (!product) return null;

                  return (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex gap-3 sm:gap-4 py-4 sm:py-6 border-b border-gray-200"
                    >
                      <div className="relative w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        <Image
                          src={product.imgs[0]}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-xs sm:text-sm cursor-pointer hover:underline truncate">
                          {product.name}
                        </h3>
                        <p className="text-xs text-gray-400 mt-1">Size: {item.size}</p>
                        <button
                          onClick={() => removeFromCart(item.productId, item.size)}
                          className="text-xs text-gray-400 mt-2 hover:text-danger transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center border border-gray-200 rounded-base overflow-hidden">
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.size,
                                item.quantity - 1
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100"
                          >
                            −
                          </button>
                          <span className="w-8 h-8 flex items-center justify-center text-xs font-bold border-l border-r border-gray-200">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.size,
                                item.quantity + 1
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                        <span className="font-bold text-sm">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SUMMARY */}
          <div className="bg-gray-100 rounded-lg p-5 sm:p-7 h-fit md:sticky md:top-24">
            <h2 className="text-base font-bold uppercase mb-6" style={{ letterSpacing: '0.05em' }}>
              Order Summary
            </h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="text-success font-bold">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax (18% GST)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4 mb-6">
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              className="btn btn-primary w-full justify-center mb-3"
            >
              Proceed to Checkout
            </button>
            <button
              onClick={() => router.push('/shop')}
              className="btn btn-outline-dark w-full justify-center text-xs"
            >
              Continue Shopping
            </button>
            <p className="text-xs text-gray-400 text-center mt-4">
              🔒 Secure encrypted checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
