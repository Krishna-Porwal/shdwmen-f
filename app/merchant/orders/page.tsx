'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useOrderStore } from '@/store';
import { useRouter } from 'next/navigation';

export default function MerchantOrders() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const { orders, updateOrderStatus } = useOrderStore();
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant/login');
    }
  }, [isLoggedIn, router]);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.includes(searchTerm) ||
      order.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (orderId: string, newStatus: string) => {
    updateOrderStatus(orderId, newStatus as any);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-900/30 text-yellow-400';
      case 'confirmed':
        return 'bg-blue-900/30 text-blue-400';
      case 'shipped':
        return 'bg-purple-900/30 text-purple-400';
      case 'delivered':
        return 'bg-green-900/30 text-green-400';
      case 'cancelled':
        return 'bg-red-900/30 text-red-400';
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
        <p className="text-gray-400">Manage customer orders and shipments</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Search by order ID, customer name, or email..."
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
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Order ID</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Customer</th>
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
                  <td className="py-4 px-4">
                    <div>
                      <p className="text-white font-medium">{order.userName}</p>
                      <p className="text-gray-400 text-xs">{order.userEmail}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-white font-semibold">₹{order.totalAmount}</td>
                  <td className="py-4 px-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`px-3 py-1 rounded text-xs font-semibold border-0 focus:outline-none cursor-pointer ${getStatusColor(order.status)}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-4 px-4 text-gray-400 text-sm">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-4">
                    <Link
                      href={`/merchant/orders/${order.id}`}
                      className="px-3 py-1 text-xs bg-accent/20 text-accent hover:bg-accent/30 transition-colors rounded"
                    >
                      View Details
                    </Link>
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

      {/* Order Statistics */}
      {orders.length > 0 && (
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
            <p className="text-gray-400 text-sm mb-2">Shipped</p>
            <p className="text-2xl font-bold text-purple-400">{orders.filter((o) => o.status === 'shipped').length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
            <p className="text-gray-400 text-sm mb-2">Delivered</p>
            <p className="text-2xl font-bold text-green-400">{orders.filter((o) => o.status === 'delivered').length}</p>
          </div>
        </div>
      )}
    </div>
  );
}
