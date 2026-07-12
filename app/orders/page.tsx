'use client';

import { useEffect, useMemo, useState } from 'react';
import { useUser, RedirectToSignIn, useSession } from '@clerk/nextjs';
import { useStore } from '@/store';
import OrderStatusFlow from '@/components/OrderStatusFlow';
import OrderTrackingTimeline from '@/components/OrderTrackingTimeline';
import CancelOrderModal from '@/components/CancelOrderModal';
import { API_BASE_URL } from '@/lib/api.config';
import type { Order } from '@/types';

function OrdersContent({ userId }: { userId: string }) {
  const { showToast } = useStore();
  const { session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpenFor, setModalOpenFor] = useState<string | null>(null);
  const [pendingCancelOrderId, setPendingCancelOrderId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | Order['status']>('all');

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

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        !searchTerm ||
        JSON.stringify(order).toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, filterStatus]);

  const canCancel = (status: Order['status']) => ['pending', 'confirmed', 'packed'].includes(status);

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

        <div className="grid gap-4 md:grid-cols-[1fr_220px] mb-8">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search orders, products, payment method, or status"
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="packed">Packed</option>
            <option value="dispatched">Dispatched</option>
            <option value="out_for_delivery">Out for delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="returned">Returned</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <div className="space-y-8">
          {filteredOrders.map((order) => {
            const deliveryDate = order.estimated_delivery_date || order.createdAt || order.created_at || '';

            return (
              <div key={order.id} className="bg-gray-50 border border-gray-200 rounded-3xl p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-gray-400">Order ID</p>
                    <h2 className="text-xl font-semibold break-all">{order.id}</h2>
                    <p className="text-sm text-gray-500 mt-1">Seller: {order.seller_name || 'SHDWMEN'}</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-right w-full lg:w-auto">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[0.18em]">Placed</p>
                      <p className="font-semibold">{new Date(order.createdAt || order.created_at || '').toLocaleDateString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[0.18em]">Delivery</p>
                      <p className="font-semibold">{deliveryDate ? new Date(deliveryDate).toLocaleDateString('en-IN') : 'Pending'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[0.18em]">Payment</p>
                      <p className="font-semibold uppercase">{order.payment_method || 'cod'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[0.18em]">Total</p>
                      <p className="font-semibold">₹{(order.totalAmount || order.total_amount || 0).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  {(order.items || []).map((item, idx) => (
                    <div key={`${order.id}-${item.product_id}-${item.id || item.quantity}-${idx}`} className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-gray-200 bg-white p-4">
                      <div className="w-full sm:w-24 h-32 sm:h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        {item.product_image ? (
                          <img src={item.product_image} alt={item.product_name || 'Product'} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No image</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h3 className="font-semibold text-black">{item.product_name || `Product ${item.product_id}`}</h3>
                            <p className="text-sm text-gray-500">Seller: {order.seller_name || 'SHDWMEN'}</p>
                            <p className="text-sm text-gray-500">Size: {item.size || 'One size'}{item.color ? ` | Color: ${item.color}` : ''}</p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="text-sm text-gray-500">Qty {item.quantity}</p>
                            <p className="font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <OrderTrackingTimeline order={order} />

                <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-gray-600">
                    <p>Refund status: {order.refund_status || 'not applicable'}</p>
                    {order.refund_status && (
                      <p className="mt-1">Refund will be credited within 7–14 business days.</p>
                    )}
                  </div>

                  {canCancel(order.status) ? (
                    <>
                      <button
                        onClick={() => {
                          setPendingCancelOrderId(order.id);
                          setModalOpenFor(order.id);
                        }}
                        className="px-5 py-3 bg-red-600 text-white rounded-2xl text-sm font-semibold hover:bg-red-700 transition-colors"
                      >
                        Cancel Order
                      </button>
                      <CancelOrderModal
                        isOpen={modalOpenFor === order.id}
                        onClose={() => {
                          setModalOpenFor(null);
                          setPendingCancelOrderId(null);
                        }}
                        onConfirm={async (reasonType, reasonText) => {
                          try {
                            const token = await session?.getToken();
                            if (!token || !pendingCancelOrderId) return;

                            const confirmMsg = `Are you sure you want to cancel this order?\nOnline payment refunds may take 7-14 business days. COD orders will be cancelled immediately.`;
                            if (!window.confirm(confirmMsg)) return;

                            const response = await fetch(`${API_BASE_URL}/orders/${pendingCancelOrderId}/cancel`, {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`,
                              },
                              body: JSON.stringify({ cancelReason: reasonText || reasonType, cancelReasonType: reasonType }),
                            });

                            if (!response.ok) throw new Error('Failed to cancel order');
                            showToast('Order cancelled successfully', 'success');

                            const listResponse = await fetch(`${API_BASE_URL}/orders`, {
                              headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`,
                              },
                            });
                            const updatedOrders = await listResponse.json();
                            setOrders(updatedOrders);
                          } catch (err) {
                            console.error('Cancel error', err);
                            showToast('Failed to cancel order', 'error');
                          } finally {
                            setModalOpenFor(null);
                            setPendingCancelOrderId(null);
                          }
                        }}
                      />
                    </>
                  ) : (
                    <button disabled className="px-5 py-3 bg-gray-200 text-gray-400 rounded-2xl text-sm font-semibold cursor-not-allowed">
                      Cancellation unavailable
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {filteredOrders.length === 0 && (
            <div className="rounded-3xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
              No orders match your filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { user, isLoaded } = useUser();

  if (!isLoaded)
    return (
      <div className="w-full pt-[72px] min-h-screen bg-white flex items-center justify-center">
        <p className="text-xl text-gray-600">Loading orders...</p>
      </div>
    );
  if (!user) return <RedirectToSignIn />;

  return <OrdersContent userId={user.id} />;
}
