'use client';

import { useEffect, useState } from 'react';
import { useUser, RedirectToSignIn, useSession } from '@clerk/nextjs';
import { useStore } from '@/store';
import OrderStatusFlow from '@/components/OrderStatusFlow';
import { API_BASE_URL } from '@/lib/api.config';
import type { Order } from '@/types';

function OrdersContent({ userId }: { userId: string }) {
  const { showToast } = useStore();
  const { session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = await session?.getToken();
        if (!token) return;

        const response = await fetch(
          `${API_BASE_URL}/orders`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch orders');
        const data = await response.json();
        setOrders(data);
      } catch (error) {
        console.error('Fetch orders error:', error);
        showToast('Failed to load orders', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [session, showToast]);

  if (loading) {
    return (
      <div className="w-full pt-[72px] min-h-screen bg-white flex items-center justify-center">
        <p className="text-xl text-gray-600">Loading orders...</p>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="w-full pt-[72px] min-h-screen bg-white">
        <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-10">
          <h1 className="font-display text-4xl uppercase mb-8" style={{ letterSpacing: '0.04em' }}>
            My Orders
          </h1>
          <div className="text-center py-20">
            <p className="text-xl text-gray-600 mb-4">You haven't placed any orders yet</p>
            <p className="text-gray-500">Shop now and track your deliveries here.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pt-[72px] min-h-screen bg-white">
      <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-10">
        <div className="mb-10">
          <h1 className="font-display text-4xl uppercase mb-3" style={{ letterSpacing: '0.04em' }}>
            My Orders
          </h1>
          <p className="text-gray-500">Track orders, request cancellations, and review delivery status.</p>
        </div>

        <div className="space-y-8">
          {orders.map((order) => (
            <div key={order.id} className="bg-gray-50 border border-gray-200 rounded-3xl p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <h2 className="text-xl font-semibold">{order.id}</h2>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Placed</p>
                  <p className="font-semibold">{new Date(order.createdAt || order.created_at || '').toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Total</p>
                  <p className="font-semibold">₹{(order.totalAmount || order.total_amount || 0).toLocaleString('en-IN')}</p>
                </div>
              </div>

              <OrderStatusFlow
                status={order.status}
                showActions={false}
              />

              {['pending', 'confirmed'].includes(order.status) && (
                <button
                  onClick={async () => {
                    try {
                      const token = await session?.getToken();
                      if (!token) return;

                      const response = await fetch(
                        `${API_BASE_URL}/orders/${order.id}/cancel`,
                        {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                        }
                      );

                      if (!response.ok) throw new Error('Failed to cancel order');
                      showToast('Order cancelled successfully', 'success');
                      // Refresh orders
                      const listResponse = await fetch(
                        `${API_BASE_URL}/orders`,
                        {
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                        }
                      );
                      const updatedOrders = await listResponse.json();
                      setOrders(updatedOrders);
                    } catch (error) {
                      showToast('Failed to cancel order', 'error');
                    }
                  }}
                  className="mt-4 px-4 py-3 bg-red-600 text-white rounded-2xl text-sm font-semibold hover:bg-red-700 transition-colors"
                >
                  Cancel Order
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) return <div className="w-full h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <RedirectToSignIn />;

  return <OrdersContent userId={user.id} />;
}
