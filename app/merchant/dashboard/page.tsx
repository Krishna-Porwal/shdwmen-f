'use client';

import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useOrderStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function MerchantDashboard() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const { orders, messages, reviews } = useOrderStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant/login');
    }
  }, [isLoggedIn, router]);

  if (!merchant) return null;

  const dashboardStats = [
    {
      label: 'Total Orders',
      value: orders.length,
      link: '/merchant/orders',
      color: 'from-blue-600 to-blue-800',
    },
    {
      label: 'Pending Orders',
      value: orders.filter((o) => o.status === 'pending').length,
      link: '/merchant/orders',
      color: 'from-yellow-600 to-yellow-800',
    },
    {
      label: 'New Messages',
      value: messages.filter((m) => m.status === 'open').length,
      link: '/merchant/messages',
      color: 'from-purple-600 to-purple-800',
    },
    {
      label: 'Product Reviews',
      value: reviews.length,
      link: '/merchant/feedback',
      color: 'from-green-600 to-green-800',
    },
  ];

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-12">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
          Dashboard
        </h1>
        <p className="text-gray-400">Welcome back, {merchant.ownerName}</p>
      </div>

      {/* Merchant Info Card */}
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

      {/* Statistics Grid */}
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

      {/* Quick Actions */}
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
          href="/merchant/messages"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">💬</div>
          <h3 className="text-xl font-bold text-white mb-2">Messages & Support</h3>
          <p className="text-gray-400 text-sm mb-4">Communicate with your customers</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">View Messages →</span>
        </Link>

        <Link
          href="/merchant/feedback"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">⭐</div>
          <h3 className="text-xl font-bold text-white mb-2">Customer Feedback</h3>
          <p className="text-gray-400 text-sm mb-4">View reviews and ratings for your products</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">View Feedback →</span>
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

        <Link
          href="/merchant/profile"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">⚙️</div>
          <h3 className="text-xl font-bold text-white mb-2">Shop Settings</h3>
          <p className="text-gray-400 text-sm mb-4">Manage your shop profile and settings</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">Go to Settings →</span>
        </Link>
      </div>
    </div>
  );
}
