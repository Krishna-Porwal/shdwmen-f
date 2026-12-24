'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useSession } from '@clerk/nextjs';
import { API_BASE_URL } from '@/lib/api.config';
import CancelOrderModal from '@/components/CancelOrderModal';
import type { Order } from '@/types';

export default function MerchantOrders() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const { session } = useSession();
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOrderId, setModalOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant-login');
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('merchant_token') || (await session?.getToken());

        const response = await fetch(`${API_BASE_URL}/merchant/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to load orders');
        }

        const data = await response.json();
        setOrders(
          Array.isArray(data)
            ? data.map((order: any) => ({
                id: order.id,
                merchantId: merchant?.id,
                // customer account (user) and shipping details provided by backend
                customerAccount: order.customer_account || { id: order.user_id || '', name: order.customer_name || '', email: order.customer_email || '' },
                shippingDetails: order.shipping_details || order.shipping_address || order.address_snapshot || {},
                items: order.items || [],
                totalAmount: Number(order.total_amount || 0),
                shippingFee: Number(order.shipping_fee || 0),
                shiprocketOrderId: order.shiprocket_order_id || '',
                status: order.status as Order['status'],
                payment_method: order.payment_method || 'cod',
                createdAt: order.created_at,
                created_at: order.created_at,
              }))
            : []
        );
      } catch (err) {
        console.error('Failed to load merchant orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isLoggedIn, router, session, merchant]);

  const sendToShiprocket = async (orderId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/shipping/orders/${orderId}/shiprocket`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('merchant_token')}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not send the order');
      setOrders((current) => current.map((o) => (o.id === orderId ? ({ ...o, shiprocketOrderId: data.shiprocket_order_id } as any) : o)));
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.includes(searchTerm) ||
      JSON.stringify([order.customerAccount, order.shippingDetails]).toLowerCase().includes(searchTerm.toLowerCase()) ||
      JSON.stringify(order.items || []).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesPayment = filterPayment === 'all' || (order.payment_method || 'cod') === filterPayment;
    return matchesSearch && matchesStatus && matchesPayment;
  });

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('merchant_token') || (await session?.getToken());
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        window.alert(data.error || 'Failed to update order status');
        return;
      }

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId ? { ...order, status: newStatus as Order['status'] } : order
        )
      );
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-900/30 text-yellow-400';
      case 'confirmed':
        return 'bg-blue-900/30 text-blue-400';
      case 'packed':
        return 'bg-indigo-900/30 text-indigo-400';
      case 'dispatched':
        return 'bg-purple-900/30 text-purple-400';
      case 'out_for_delivery':
        return 'bg-fuchsia-900/30 text-fuchsia-400';
      case 'delivered':
        return 'bg-green-900/30 text-green-400';
      case 'cancelled':
        return 'bg-red-900/30 text-red-400';
      case 'returned':
        return 'bg-orange-900/30 text-orange-400';
      case 'refunded':
        return 'bg-emerald-900/30 text-emerald-400';
      default:
        return 'bg-gray-900/30 text-gray-400';
    }
  };

  if (!merchant) return null;

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
          Orders
        </h1>
        <p className="text-gray-400">Manage customer orders and dispatch them as they move through the flow.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Search by order ID, customer, product, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-3 bg-gray-900 border border-gray-800 text-white focus:outline-none focus:border-accent transition-colors"
        >
          <option value="all">All Orders</option>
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
        <select
          value={filterPayment}
          onChange={(e) => setFilterPayment(e.target.value)}
          className="px-4 py-3 bg-gray-900 border border-gray-800 text-white focus:outline-none focus:border-accent transition-colors"
        >
          <option value="all">All Payments</option>
          <option value="cod">COD</option>
          <option value="razorpay">Online</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Order ID</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Product</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Customer</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Qty</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Payment</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Amount</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Status</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Date</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (
                <tr key={order.id} className="border-b border-gray-800 hover:bg-gray-900/50 transition-colors">
                  <td className="py-4 px-4">
                    <p className="text-accent font-mono text-sm">{order.id.slice(0, 8)}</p>
                  </td>
                  <td className="py-4 px-4 text-gray-300">
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-800 flex-shrink-0">
                        {order.items?.[0]?.product_image ? (
                          <img src={order.items[0].product_image} alt={order.items[0].product_name || 'Product'} className="w-full h-full object-cover" />
                        ) : null}
                      </div>
                      <div>
                        <p className="text-white font-medium">{order.items?.[0]?.product_name || 'Multiple products'}</p>
                        <p className="text-xs text-gray-500">{order.items?.length || 0} item(s)</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div>
                      <p className="text-white font-medium">{order.customerAccount?.name || order.customerAccount?.id || 'Customer'}</p>
                      <p className="text-gray-400 text-xs">{order.customerAccount?.email || ''}</p>
                      <p className="text-sm text-gray-500 mt-1">Ship to: {order.shippingDetails?.name || order.shippingDetails?.fullName || ''}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-300 text-sm">
                    {order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0}
                  </td>
                  <td className="py-4 px-4 text-gray-300 text-sm uppercase">{order.payment_method || 'cod'}</td>
                  <td className="py-4 px-4 text-white font-semibold">₹{(order.totalAmount || order.total_amount || 0).toLocaleString('en-IN')}</td>
                  <td className="py-4 px-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`px-3 py-1 rounded text-xs font-semibold border-0 focus:outline-none cursor-pointer ${getStatusColor(order.status)}`}
                    >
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
                  </td>
                  <td className="py-4 px-4 text-gray-400 text-sm">{new Date(order.createdAt || order.created_at || '').toLocaleDateString()}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/merchant/orders/${order.id}`}
                        className="px-3 py-1 text-xs bg-accent/20 text-accent hover:bg-accent/30 transition-colors rounded"
                      >
                        View Details
                      </Link>
                      {(order as any).shiprocketOrderId ? (
                        <span className="text-xs text-green-400">In Shiprocket</span>
                      ) : !['cancelled', 'returned', 'refunded', 'delivered'].includes(order.status) && (
                        <button
                          onClick={() => sendToShiprocket(order.id)}
                          className="px-3 py-1 text-xs bg-blue-600 text-white hover:bg-blue-700 rounded whitespace-nowrap"
                        >
                          Send to Shiprocket
                        </button>
                      )}
                      {['pending', 'confirmed', 'packed', 'dispatched', 'out_for_delivery'].includes(order.status) && (
                        <button
                          onClick={() => setModalOrderId(order.id)}
                          className="px-3 py-1 text-xs bg-red-600 text-white hover:bg-red-700 rounded"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-10 px-4 text-center text-gray-400">
                  {orders.length === 0 ? 'No orders yet' : 'No orders match your search.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {orders.length > 0 && (
        <>
        <CancelOrderModal
          isOpen={!!modalOrderId}
          onClose={() => setModalOrderId(null)}
          onConfirm={async (reasonType, reasonText) => {
            try {
              const token = localStorage.getItem('merchant_token') || (await session?.getToken());
              if (!token || !modalOrderId) return;
              const confirmed = window.confirm('Are you sure you want to cancel this order? This will notify the customer.');
              if (!confirmed) return;

              const response = await fetch(`${API_BASE_URL}/orders/${modalOrderId}/status`, {
                method: 'PATCH',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: 'cancelled', cancelReason: reasonText || reasonType, cancelReasonType: reasonType }),
              });

              if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to cancel order');
              }
              setOrders((cur) => cur.map((o) => (o.id === modalOrderId ? { ...o, status: 'cancelled' } : o)));
              setModalOrderId(null);
            } catch (err) {
              window.alert((err as Error).message);
            }
          }}
        />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-10">
          <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
            <p className="text-gray-400 text-sm mb-2">Total Orders</p>
            <p className="text-2xl font-bold text-white">{orders.length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
            <p className="text-gray-400 text-sm mb-2">Pending</p>
            <p className="text-2xl font-bold text-yellow-400">{orders.filter((o) => o.status === 'pending').length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
            <p className="text-gray-400 text-sm mb-2">Confirmed</p>
            <p className="text-2xl font-bold text-blue-400">{orders.filter((o) => o.status === 'confirmed').length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
            <p className="text-gray-400 text-sm mb-2">Dispatched</p>
            <p className="text-2xl font-bold text-purple-400">{orders.filter((o) => o.status === 'dispatched').length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
            <p className="text-gray-400 text-sm mb-2">Delivered</p>
            <p className="text-2xl font-bold text-green-400">{orders.filter((o) => o.status === 'delivered').length}</p>
          </div>
        </div>
      </>
      )}
    </div>
  );
}
