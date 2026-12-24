'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { useUser, useSession, RedirectToSignIn } from '@clerk/nextjs';
import { getProductsByIds } from '@/lib/products';
import { describeDelivery, savePincode, useDeliveryQuote } from '@/lib/delivery';
import { AddressForm, type AddressFormData } from '@/components/AddressForm';
import { PaymentSelector, type PaymentMethodType } from '@/components/PaymentSelector';
import type { Product } from '@/types';

declare global {
  interface Window {
    Razorpay: any;
  }
}

function CheckoutContent() {
  const router = useRouter();
  const { cart, clearCart, showToast, refreshPrices } = useStore();
  const { session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'address' | 'payment' | 'review'>('address');
  const [addressData, setAddressData] = useState<AddressFormData | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentIdempotencyKey, setPaymentIdempotencyKey] = useState<string | null>(null);

  const delivery = useDeliveryQuote(
    addressData?.postalCode || '',
    cart.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
    paymentMethod === 'cod'
  );

  const buildIdempotencyKey = () =>
    (globalThis.crypto && (globalThis.crypto as any).randomUUID)
      ? (globalThis.crypto as any).randomUUID()
      : `idemp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').trim();
  const resolvedApiBaseUrl = apiBaseUrl.match(/^https?:\/\//i)
    ? apiBaseUrl
    : `http://${apiBaseUrl}`;
  const normalizedApiBaseUrl = resolvedApiBaseUrl.replace(/\/$/, '');
  const paymentApiBaseUrl = normalizedApiBaseUrl.endsWith('/api')
    ? normalizedApiBaseUrl
    : `${normalizedApiBaseUrl}/api`;

  useEffect(() => {
    const fetchCartProducts = async () => {
      if (cart.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const ids = cart.map((item) => item.productId);
      const fetched = await getProductsByIds(ids);
      setProducts(fetched);
      refreshPrices(fetched);
      setLoading(false);
    };

    fetchCartProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.map((item) => item.productId).join(',')]);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Your cart is empty</p>
          <button onClick={() => router.push('/shop')} className="btn btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Number((subtotal * 0.05).toFixed(2));
  const shippingFee = delivery.quote?.fee ?? 0;
  const total = Number((subtotal + tax + shippingFee).toFixed(2));
  const canPay = Boolean(delivery.quote?.serviceable);

  const loadRazorpayScript = async (): Promise<void> => {
    if (typeof window === 'undefined') {
      throw new Error('Razorpay is only available in the browser');
    }

    if (window.Razorpay) {
      return;
    }

    await new Promise<void>((resolve, reject) => {
      let script = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]') as HTMLScriptElement | null;

      if (!script) {
        script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
      }

      script.addEventListener('load', () => resolve());
      script.addEventListener('error', () => reject(new Error('Failed to load Razorpay SDK')));
    });
  };

  const handleAddressSubmit = (data: AddressFormData) => {
    setAddressData(data);
    savePincode(data.postalCode);
    setStep('payment');
  };

  const handlePaymentSubmit = async () => {
    if (!addressData || !canPay) return;

    setIsProcessing(true);
    try {
      // Validate required shipping fields to avoid sending incomplete data
      if (!addressData.fullName?.trim()) {
        showToast('Please provide your full name in the shipping address', 'error');
        setIsProcessing(false);
        return;
      }
      if (!addressData.email?.trim()) {
        showToast('Please provide your email in the shipping address', 'error');
        setIsProcessing(false);
        return;
      }

      const shipping = {
        fullName: addressData.fullName.trim(),
        email: addressData.email.trim(),
        phone: addressData.phone.trim(),
        address: addressData.address.trim(),
        city: addressData.city.trim(),
        state: addressData.state.trim(),
        postalCode: addressData.postalCode.trim(),
        country: addressData.country.trim(),
      };

      const clerkToken = await session?.getToken?.().catch(() => null);
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const token = clerkToken || storedToken;
      if (!token) {
        throw new Error('Authentication required');
      }

      const idempotencyKey = paymentIdempotencyKey || buildIdempotencyKey();
      const commonHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'Idempotency-Key': idempotencyKey,
      };

      if (paymentMethod === 'razorpay') {
        const createOrderBody = {
          amount: Math.round(total * 100),
          shipping_fee: shippingFee,
          items: cart.map((item) => ({ product_id: item.productId, quantity: item.quantity, size: item.size })),
          shipping,
        };
        const orderResponse = await fetch(
          `${paymentApiBaseUrl}/payments/razorpay/create-order`,
          {
            method: 'POST',
            headers: commonHeaders,
            body: JSON.stringify(createOrderBody),
          }
        );

        if (!orderResponse.ok) {
          if (orderResponse.status === 409) delivery.refresh(); // the delivery charge changed
          const text = await orderResponse.text().catch(() => null);
          let errorMsg = 'Failed to create payment order';
          try {
            const parsed = text ? JSON.parse(text) : null;
            errorMsg = parsed?.error || parsed?.message || errorMsg;
          } catch (e) {
            errorMsg = text || errorMsg;
          }
          throw new Error(errorMsg);
        }

        const orderData = await orderResponse.json();
        const { razorpay_order_id, idempotency_key } = orderData;
        const effectiveIdempotencyKey = idempotency_key || idempotencyKey;
        setPaymentIdempotencyKey(effectiveIdempotencyKey);

        await loadRazorpayScript();

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: orderData.amount,
          currency: 'INR',
          name: 'ShadowMen',
          description: `Order for ₹${total}`,
          order_id: razorpay_order_id,
          prefill: {
            name: addressData.fullName,
            email: addressData.email,
            contact: addressData.phone,
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
            },
          },
          handler: async (response: any) => {
            try {
              const verifyBody = {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                items: cart.map((item) => ({ product_id: item.productId, quantity: item.quantity, size: item.size })),
                shipping,
              };
              const verifyResponse = await fetch(
                `${paymentApiBaseUrl}/payments/razorpay/verify`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'Idempotency-Key': effectiveIdempotencyKey,
                  },
                  body: JSON.stringify(verifyBody),
                }
              );

              if (!verifyResponse.ok) {
                const text = await verifyResponse.text().catch(() => null);
                let errorMsg = 'Payment verification failed';
                try {
                  const parsed = text ? JSON.parse(text) : null;
                  errorMsg = parsed?.error || parsed?.message || errorMsg;
                } catch (e) {
                  errorMsg = text || errorMsg;
                }
                throw new Error(errorMsg);
              }

              const placed = await verifyResponse.json().catch(() => ({}));
              clearCart();
              showToast(
                verifyResponse.status === 202
                  ? 'Payment received. Your order will appear in My Orders shortly.'
                  : 'Payment successful! Order placed 🎉',
                'success'
              );
              router.push(placed.order_id ? `/success?order=${placed.order_id}` : '/success');
            } catch (error) {
              console.error('Payment verification error:', error);
              showToast(error instanceof Error ? error.message : 'Payment verification failed', 'error');
            } finally {
              setIsProcessing(false);
            }
          },
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
        return;
      }

      // Cash on Delivery flow
      const codPayload = {
        items: cart.map((item) => ({ product_id: item.productId, quantity: item.quantity, size: item.size })),
        shipping,
        paymentMethod: 'COD',
        shipping_fee: shippingFee,
        paymentStatus: 'PENDING',
        paymentId: null,
        razorpayOrderId: null,
        razorpaySignature: null,
      };
      const orderResponse = await fetch(
        `${paymentApiBaseUrl}/orders`,
        {
          method: 'POST',
          headers: commonHeaders,
          body: JSON.stringify(codPayload),
        }
      );

      if (!orderResponse.ok) {
        if (orderResponse.status === 409) delivery.refresh();
        const errorData = await orderResponse.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to place order');
      }

      const placed = await orderResponse.json().catch(() => ({}));
      clearCart();
      showToast('Order placed successfully! Pay on delivery 🎉', 'success');
      router.push(`/success?order=${placed.order_id || ''}`);
    } catch (error) {
      console.error('Payment error:', error);
      showToast(error instanceof Error ? error.message : 'Payment failed. Please try again.', 'error');
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">Preparing checkout...</p>
      </div>
    );
  }

  return (
    <div className="w-full pt-[72px] bg-white min-h-screen">
      <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-10">
        <div className="mb-8">
          <h1 className="font-display text-4xl uppercase mb-4" style={{ letterSpacing: '0.04em' }}>
            Checkout
          </h1>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className={`pb-2 border-b-2 ${step === 'address' ? 'border-black' : 'border-gray-300'}`}>
              <p className="text-sm font-medium">Step 1: Address</p>
            </div>
            <div className={`pb-2 border-b-2 ${step === 'payment' ? 'border-black' : 'border-gray-300'}`}>
              <p className="text-sm font-medium">Step 2: Payment</p>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_0.5fr]">
          <div>
            {step === 'address' && (
              <div className="bg-white rounded-3xl border border-gray-200 p-8">
                <h2 className="text-2xl font-bold mb-6">Shipping Address</h2>
                <AddressForm onSubmit={handleAddressSubmit} isLoading={isProcessing} />
              </div>
            )}

            {step === 'payment' && addressData && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-gray-200 p-8">
                  <h2 className="text-2xl font-bold mb-6">Delivery Address</h2>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Name</p>
                      <p className="font-semibold">{addressData.fullName}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Phone</p>
                      <p className="font-semibold">{addressData.phone}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-gray-600">Address</p>
                      <p className="font-semibold">{addressData.address}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">City</p>
                      <p className="font-semibold">{addressData.city}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Postal Code</p>
                      <p className="font-semibold">{addressData.postalCode}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setStep('address')}
                    className="mt-6 text-sm font-medium text-blue-600 hover:underline"
                  >
                    Edit Address
                  </button>
                </div>

                <div className="bg-white rounded-3xl border border-gray-200 p-8">
                  <PaymentSelector selected={paymentMethod} onChange={setPaymentMethod} />
                  <p role="status" className={`mt-4 text-sm ${delivery.error || delivery.quote?.serviceable === false ? 'text-red-600' : 'text-gray-600'}`}>
                    {delivery.loading ? 'Checking delivery…' : delivery.error || (delivery.quote ? describeDelivery(delivery.quote) : '')}
                  </p>
                  <button
                    onClick={handlePaymentSubmit}
                    className="w-full mt-6 bg-black text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isProcessing || !canPay}
                  >
                    {isProcessing
                      ? 'Processing...'
                      : paymentMethod === 'cod'
                        ? `Place Order - ₹${total.toLocaleString('en-IN')}`
                        : `Complete Payment - ₹${total.toLocaleString('en-IN')}`}
                  </button>
                  <p className="mt-3 text-center text-xs text-gray-500">
                    By ordering you agree to our <a href="/terms" target="_blank" className="underline">Terms</a>,{' '}
                    <a href="/privacy" target="_blank" className="underline">Privacy Policy</a> and{' '}
                    <a href="/returns" target="_blank" className="underline">7-day Return Policy</a>.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-gray-100 rounded-3xl p-6 h-fit">
            <h3 className="font-bold text-lg mb-4">Order Summary</h3>
            <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
              {cart.map((item) => {
                const product = products.find((prod) => prod.id === item.productId);
                return (
                  <div key={`${item.productId}-${item.size}`} className="flex justify-between items-start gap-2 pb-3 border-b border-gray-300">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{product?.name || `Item`}</p>
                      <p className="text-xs text-gray-600">{item.size} × {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                );
              })}
            </div>
            <div className="space-y-2 border-t border-gray-300 pt-4">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Delivery</span>
                <span>{!delivery.quote?.serviceable ? 'Enter your address' : shippingFee === 0 ? 'Free' : `₹${shippingFee.toLocaleString('en-IN')}`}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax (5%)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-300">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) return <div className="w-full h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <RedirectToSignIn />;

  return <CheckoutContent />;
}
