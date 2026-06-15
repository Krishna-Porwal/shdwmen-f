'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useOrderStore } from '@/store';
import { useRouter } from 'next/navigation';

export default function MerchantAnalytics() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const { orders } = useOrderStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant/login');
    }
  }, [isLoggedIn, router]);

  const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  const deliveredOrders = orders.filter((o) => o.status === 'delivered');
  const completedRevenue = deliveredOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  const ordersByStatus = {
    pending: orders.filter((o) => o.status === 'pending').length,
    confirmed: orders.filter((o) => o.status === 'confirmed').length,
    shipped: orders.filter((o) => o.status === 'shipped').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  };

  const chartData = [
    { label: 'Pending', value: ordersByStatus.pending, color: 'from-yellow-600 to-yellow-700' },
    { label: 'Confirmed', value: ordersByStatus.confirmed, color: 'from-blue-600 to-blue-700' },
    { label: 'Shipped', value: ordersByStatus.shipped, color: 'from-purple-600 to-purple-700' },
    { label: 'Delivered', value: ordersByStatus.delivered, color: 'from-green-600 to-green-700' },
  ];

  const maxValue = Math.max(...chartData.map((d) => d.value), 1);

  if (!merchant) return null;

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
          Analytics & Reports
        </h1>
        <p className="text-gray-400">Monitor your store performance and sales</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-gradient-to-br from-green-900 to-green-800 rounded-lg p-6">
          <p className="text-white/80 text-sm mb-2">Total Revenue</p>
          <p className="text-3xl font-bold text-white">₹{totalRevenue.toLocaleString()}</p>
          <p className="text-green-300 text-xs mt-2">From {orders.length} orders</p>
        </div>

        <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg p-6">
          <p className="text-white/80 text-sm mb-2">Confirmed Revenue</p>
          <p className="text-3xl font-bold text-white">₹{completedRevenue.toLocaleString()}</p>
          <p className="text-blue-300 text-xs mt-2">From {deliveredOrders.length} delivered orders</p>
        </div>

        <div className="bg-gradient-to-br from-purple-900 to-purple-800 rounded-lg p-6">
          <p className="text-white/80 text-sm mb-2">Total Orders</p>
          <p className="text-3xl font-bold text-white">{orders.length}</p>
          <p className="text-purple-300 text-xs mt-2">In all statuses</p>
        </div>

        <div className="bg-gradient-to-br from-orange-900 to-orange-800 rounded-lg p-6">
          <p className="text-white/80 text-sm mb-2">Conversion Rate</p>
          <p className="text-3xl font-bold text-white">
            {orders.length > 0 ? ((deliveredOrders.length / orders.length) * 100).toFixed(1) : 0}%
          </p>
          <p className="text-orange-300 text-xs mt-2">Delivered vs Total</p>
        </div>
      </div>

      {/* Order Status Chart */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 mb-10">
        <h2 className="text-2xl font-bold text-white mb-6">Order Status Distribution</h2>
        
        <div className="space-y-6">
          {chartData.map((item) => (
            <div key={item.label}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-white font-medium">{item.label}</span>
                <span className="text-gray-400 text-sm">{item.value} orders</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className={`h-2 rounded-full bg-gradient-to-r ${item.color}`}
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Status Breakdown</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-3 border-b border-gray-800">
              <span className="text-gray-400">Pending Orders</span>
              <span className="text-yellow-400 font-bold">{ordersByStatus.pending}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-800">
              <span className="text-gray-400">Confirmed Orders</span>
              <span className="text-blue-400 font-bold">{ordersByStatus.confirmed}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-800">
              <span className="text-gray-400">Shipped Orders</span>
              <span className="text-purple-400 font-bold">{ordersByStatus.shipped}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-800">
              <span className="text-gray-400">Delivered Orders</span>
              <span className="text-green-400 font-bold">{ordersByStatus.delivered}</span>
            </div>
            <div className="flex justify-between items-center pt-3">
              <span className="text-gray-400">Cancelled Orders</span>
              <span className="text-red-400 font-bold">{ordersByStatus.cancelled}</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Performance Tips</h3>
          <ul className="space-y-3 text-gray-300 text-sm">
            <li className="flex gap-3">
              <span className="text-accent">✓</span>
              <span>Respond to customer messages within 24 hours</span>
            </li>
            <li className="flex gap-3">
              <span className="text-accent">✓</span>
              <span>Keep product stock levels updated regularly</span>
            </li>
            <li className="flex gap-3">
              <span className="text-accent">✓</span>
              <span>Encourage customers to leave reviews</span>
            </li>
            <li className="flex gap-3">
              <span className="text-accent">✓</span>
              <span>Process orders promptly to increase ratings</span>
            </li>
            <li className="flex gap-3">
              <span className="text-accent">✓</span>
              <span>Add high-quality product images and descriptions</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/merchant/orders"
          className="bg-gray-900 border border-gray-800 hover:border-accent rounded-lg p-6 transition-all text-center"
        >
          <p className="text-3xl mb-2">📦</p>
          <p className="text-white font-semibold">View Orders</p>
          <p className="text-gray-400 text-xs mt-2">{orders.length} total orders</p>
        </Link>

        <Link
          href="/merchant/feedback"
          className="bg-gray-900 border border-gray-800 hover:border-accent rounded-lg p-6 transition-all text-center"
        >
          <p className="text-3xl mb-2">⭐</p>
          <p className="text-white font-semibold">Customer Reviews</p>
          <p className="text-gray-400 text-xs mt-2">Check your ratings</p>
        </Link>

        <Link
          href="/merchant/messages"
          className="bg-gray-900 border border-gray-800 hover:border-accent rounded-lg p-6 transition-all text-center"
        >
          <p className="text-3xl mb-2">💬</p>
          <p className="text-white font-semibold">Messages</p>
          <p className="text-gray-400 text-xs mt-2">Customer communications</p>
        </Link>
      </div>
    </div>
  );
}
