'use client';

import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api.config';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalItems: number;
  totalRevenue: number;
  recentOrders: Array<{
    id: string;
    total_amount: number;
    status: string;
    created_at: string;
    customer_name: string;
  }>;
}

const INITIAL_STATS: DashboardStats = {
  totalProducts: 0,
  totalOrders: 0,
  totalItems: 0,
  totalRevenue: 0,
  recentOrders: [],
};

const API_BASE = API_BASE_URL;

export default function MerchantDashboard() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant-login');
    }
  }, [isLoggedIn, router]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('merchant_token');
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch(`${API_BASE}/merchant/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setStats(data);
        } else {
          console.error('Failed to fetch dashboard data', await response.text());
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isLoggedIn) {
      fetchStats();
    }
  }, [isLoggedIn]);

  if (!merchant) return null;

  const dashboardStats = [
    {
      label: 'Total Products',
      value: stats.totalProducts,
      link: '/merchant/products',
      color: 'from-blue-600 to-blue-800',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      link: '/merchant/orders',
      color: 'from-yellow-600 to-yellow-800',
    },
    {
      label: 'Items Sold',
      value: stats.totalItems,
      link: '/merchant/orders',
      color: 'from-purple-600 to-purple-800',
    },
    {
      label: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString()}`,
      link: '/merchant/orders',
      color: 'from-green-600 to-green-800',
    },
  ];

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-12">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">Dashboard</h1>
        <p className="text-gray-400">Welcome back, {merchant.ownerName}</p>
      </div>

      <div className="bg-gradient-to-r from-gray-900 to-gray-800 border border-gray-700 rounded-lg p-6 mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Shop Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-400">Shop Name</p>
            <p className="text-white font-semibold">{merchant.shopName}</p>
          </div>
          <div>
            <p className="text-gray-400">Email</p>
            <p className="text-white font-semibold">{merchant.email}</p>
          </div>
          <div>
            <p className="text-gray-400">Owner Name</p>
            <p className="text-white font-semibold">{merchant.ownerName}</p>
          </div>
          <div>
            <p className="text-gray-400">Phone</p>
            <p className="text-white font-semibold">{merchant.phone}</p>
          </div>
        </div>
        <Link
          href="/merchant/profile"
          className="inline-block mt-4 px-4 py-2 border border-accent text-accent hover:bg-accent/10 transition-colors text-sm"
        >
          Edit Profile
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {dashboardStats.map((stat) => (
          <Link key={stat.label} href={stat.link}>
            <div className={`bg-gradient-to-br ${stat.color} rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer h-full`}>
              <p className="text-white/80 text-sm mb-2">{stat.label}</p>
              <p className="text-4xl font-bold text-white">{stat.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 mb-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Recent Orders</h2>
            <p className="text-gray-400 text-sm">Latest orders from your storefront.</p>
          </div>
          {loading && <p className="text-gray-400 text-sm">Loading...</p>}
        </div>

        {stats.recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-sm">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4 text-white">#{order.id}</td>
                    <td className="py-3 px-4 text-gray-300">{order.customer_name}</td>
                    <td className="py-3 px-4 text-gray-300">{order.status}</td>
                    <td className="py-3 px-4 text-white">₹{order.total_amount.toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-400">{new Date(order.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400">No recent merchant orders available yet.</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link
          href="/merchant/products"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">👕</div>
          <h3 className="text-xl font-bold text-white mb-2">Manage Products</h3>
          <p className="text-gray-400 text-sm mb-4">Add, edit, or delete your clothing items</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">View Products →</span>
        </Link>

        <Link
          href="/merchant/orders"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">📦</div>
          <h3 className="text-xl font-bold text-white mb-2">Manage Orders</h3>
          <p className="text-gray-400 text-sm mb-4">View and update customer orders</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">View Orders →</span>
        </Link>

        <Link
          href="/merchant/analytics"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">📊</div>
          <h3 className="text-xl font-bold text-white mb-2">Analytics</h3>
          <p className="text-gray-400 text-sm mb-4">View sales and performance metrics</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">View Analytics →</span>
        </Link>
      </div>
    </div>
  );
}
