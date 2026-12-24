'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from '@clerk/nextjs';
import { API_BASE_URL } from '@/lib/api.config';
import type { Order } from '@/types';

export default function MerchantOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { session } = useSession();
  const orderId = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) {
      router.push('/merchant/orders');
      return;
    }

    const fetchOrder = async () => {
      setLoading(true);
      setError('');

      try {
        const token = localStorage.getItem('merchant_token') || (await session?.getToken());
        if (!token) {
          throw new Error('Authentication required');
        }

        const response = await fetch(
          `${API_BASE_URL}/merchant/orders/${orderId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Unable to load order details');
        }

        const data = await response.json();
        setOrder({
          id: data.id,
          merchantId: data.merchant_id || data.merchantId || '',
          userId: data.user_id || data.customer_account?.id || '',
          customerAccount: data.customer_account || { id: data.user_id || '', name: data.customer_name || '', email: data.customer_email || '' },
          items: data.items || [],
          totalAmount: Number(data.total_amount || 0),
          status: data.status,
          createdAt: data.created_at,
          payment_method: data.payment_method || 'cod',
          shippingFee: Number(data.shipping_fee || 0),
          shippingAddress: data.shipping_details || data.shipping_address || {
            name: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            state: '',
            pinCode: '',
            paymentMethod: '',
          },
        });
      } catch (err) {
        console.error('Fetch merchant order detail failed:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, router, session]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-[72px] flex items-center justify-center">
        <p className="text-white">Loading order details…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black pt-[72px] flex items-center justify-center">
        <div className="text-center text-white max-w-xl px-4">
          <p className="mb-4">{error}</p>
          <button
            onClick={() => router.push('/merchant/orders')}
            className="px-4 py-2 bg-accent text-black rounded-lg"
          >
            Back to orders
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">Order Details</h1>
            <p className="text-gray-400">Order ID: {order.id}</p>
          </div>
          <button
            onClick={() => router.push('/merchant/orders')}
            className="px-5 py-3 bg-gray-900 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-all"
          >
            Back to orders
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Customer & Shipping</h2>
          <div className="space-y-3 text-sm text-gray-300">
            <div>
              <p className="text-gray-400">Customer Account</p>
              <p>{order.customerAccount?.name || order.customerAccount?.id}</p>
              <p className="text-xs text-gray-500">{order.customerAccount?.email}</p>
            </div>
            <div>
              <p className="text-gray-400">Shipping Details</p>
              <p>{order.shippingAddress?.name || (order.shippingAddress as any)?.fullName || ''}</p>
              <p>{order.shippingAddress?.address}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pinCode || (order.shippingAddress as any)?.postalCode || (order.shippingAddress as any)?.pincode}</p>
              <p>{order.shippingAddress?.phone}</p>
            </div>
            <div>
              <p className="text-gray-400">Payment Method</p>
              <p>{order.payment_method === 'cod' ? 'Cash on delivery: collect payment' : 'Paid online: do not collect cash'}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Order Summary</h2>
          <div className="space-y-3 text-sm text-gray-300">
            <div className="flex justify-between">
              <span>Status</span>
              <span className="font-semibold text-white">{order.status}</span>
            </div>
            <div className="flex justify-between">
              <span>Placed</span>
              <span>{new Date(order.createdAt || order.created_at || '').toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery charge</span>
              <span>₹{Number((order as any).shippingFee || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Amount</span>
              <span className="font-semibold text-white">₹{(order.totalAmount || order.total_amount || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Items</h2>
        <div className="space-y-4">
          {order.items.map((item, idx) => (
            <div key={item.id || `${item.product_id || item.productId}-${idx}`} className="rounded-2xl border border-gray-800 p-4 bg-black/30">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                <div>
                  <p className="text-white font-semibold">{item.product_name || `Product ${item.product_id || item.productId}`}</p>
                  <p className="text-sm text-gray-400">Qty: {item.quantity}</p>
                </div>
                <p className="text-white font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
