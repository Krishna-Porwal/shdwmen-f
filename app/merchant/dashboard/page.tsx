'use client';

import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api.config';
import CustomerMessages from '@/components/CustomerMessages';
import NotificationBell from '@/components/NotificationBell';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalItems: number;
  totalRevenue: number;
  onlineRevenue?: number;
  onlineOrders?: number;
  codOrders?: number;
  pendingCodAmount?: number;
  deliveredOrders?: number;
  cancelledOrders?: number;
  lowStockAlerts?: Array<{
    id: string;
    name: string;
    stock: number;
    image_url?: string;
    imgs?: string[];
  }>;
  topSellingProducts?: Array<{
    id: string;
    name: string;
    image_url?: string;
    imgs?: string[];
    units_sold: string | number;
    revenue: string | number;
  }>;
  salesLast7Days?: Array<{ day: string; revenue: string | number; orders: string | number }>;
  salesLast30Days?: Array<{ day: string; revenue: string | number; orders: string | number }>;
  recentOrders: Array<{
    id: string;
    total_amount: number;
    status: string;
    payment_method?: string;
    created_at: string;
    customer_name: string;
    customer_email?: string;
    items?: Array<{
      product_name?: string;
      product_image?: string;
      quantity?: number;
      price?: number;
    }>;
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
  const [merchantToken, setMerchantToken] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant-login');
    }
  }, [isLoggedIn, router]);

  useEffect(() => {
    setMerchantToken(localStorage.getItem('merchant_token'));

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

        const rawText = await response.text();
        let payload: Partial<DashboardStats> | null = null;

        if (rawText) {
          try {
            payload = JSON.parse(rawText) as Partial<DashboardStats>;
          } catch (parseError) {
            console.warn('Dashboard response was not JSON:', rawText);
          }
        }

        if (response.ok && payload) {
          setStats({ ...INITIAL_STATS, ...payload, recentOrders: payload.recentOrders || [] });
          setFetchError(null);
        } else {
          const message = (payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
            ? payload.error
            : rawText) || 'Unable to load dashboard data right now.';
          console.error('Failed to fetch dashboard data', message);
          setFetchError(message);
          setStats(INITIAL_STATS);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setFetchError('Unable to load dashboard data right now.');
        setStats(INITIAL_STATS);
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
      label: 'Online Revenue',
      value: `₹${Number(stats.onlineRevenue || 0).toLocaleString()}`,
      link: '/merchant/orders',
      color: 'from-purple-600 to-purple-800',
    },
    {
      label: 'COD Revenue',
      value: `₹${Math.max(stats.totalRevenue - Number(stats.onlineRevenue || 0), 0).toLocaleString()}`,
      link: '/merchant/orders',
      color: 'from-green-600 to-green-800',
    },
  ];

  const lowStockAlerts = stats.lowStockAlerts || [];
  const salesGraph = stats.salesLast7Days || [];

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-12">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">Dashboard</h1>
        <p className="text-gray-400">Welcome back, {merchant.ownerName}</p>
      </div>

      <div className="flex justify-end mb-6">
        <NotificationBell token={merchantToken} label="Merchant notifications" />
      </div>

      {fetchError ? (
        <div className="mb-6 rounded-lg border border-yellow-600/40 bg-yellow-950/40 px-4 py-3 text-sm text-yellow-200">
          {fetchError}
        </div>
      ) : null}

      <CustomerMessages />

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
            <p className="text-white font-semibold">{merchant.phone || 'Add it in your profile'}</p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5">
          <p className="text-gray-400 text-sm mb-2">Pending COD Amount</p>
          <p className="text-2xl font-bold text-white">₹{Number(stats.pendingCodAmount || 0).toLocaleString()}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5">
          <p className="text-gray-400 text-sm mb-2">Delivered Orders</p>
          <p className="text-2xl font-bold text-white">{stats.deliveredOrders || 0}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5">
          <p className="text-gray-400 text-sm mb-2">Cancelled Orders</p>
          <p className="text-2xl font-bold text-white">{stats.cancelledOrders || 0}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5">
          <p className="text-gray-400 text-sm mb-2">Low Stock Alerts</p>
          <p className="text-2xl font-bold text-white">{lowStockAlerts.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-6 mb-10">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold text-white">Sales Last 7 Days</h2>
              <p className="text-gray-400 text-sm">Revenue trend and order volume.</p>
            </div>
          </div>
          <div className="space-y-3">
            {salesGraph.length > 0 ? salesGraph.map((entry) => (
              <div key={entry.day} className="grid grid-cols-[100px_1fr_60px] gap-3 items-center">
                <span className="text-xs text-gray-400">{new Date(entry.day).toLocaleDateString()}</span>
                <div className="h-3 rounded-full bg-gray-800 overflow-hidden">
                  <div className="h-full bg-accent" style={{ width: `${Math.min(100, Number(entry.revenue || 0) / Math.max(1, stats.totalRevenue || 1) * 100)}%` }} />
                </div>
                <span className="text-xs text-white text-right">₹{Number(entry.revenue || 0).toLocaleString()}</span>
              </div>
            )) : (
              <p className="text-gray-400 text-sm">No sales in the last 7 days.</p>
            )}
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-4">Low Stock Alerts</h2>
          {lowStockAlerts.length > 0 ? (
            <div className="space-y-4">
              {lowStockAlerts.map((product) => (
                <div key={product.id} className="flex items-center gap-3 rounded-2xl border border-gray-800 bg-black/30 p-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-800 flex-shrink-0">
                    {product.image_url || product.imgs?.[0] ? (
                      <img src={product.image_url || product.imgs?.[0]} alt={product.name} className="w-full h-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-medium truncate">{product.name}</p>
                    <p className="text-sm text-gray-400">Stock left: {product.stock}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No low-stock products right now.</p>
          )}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 mb-10">
        <h2 className="text-2xl font-bold text-white mb-4">Top Selling Products</h2>
        {stats.topSellingProducts && stats.topSellingProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-sm">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Units</th>
                  <th className="py-3 px-4">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.topSellingProducts.map((product) => (
                  <tr key={product.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4 text-white">{product.name}</td>
                    <td className="py-3 px-4 text-gray-300">{Number(product.units_sold || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-300">₹{Number(product.revenue || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400">No product sales yet.</p>
        )}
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
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Qty</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4 text-white">#{order.id}</td>
                    <td className="py-3 px-4 text-gray-300">
                      <div className="space-y-1">
                        <p className="text-white">{order.items?.[0]?.product_name || 'Multiple items'}</p>
                        <p className="text-xs text-gray-500">{order.items?.length || 0} item(s)</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-300">{(order as any).customer_account?.name || order.customer_name}</td>
                    <td className="py-3 px-4 text-gray-300">{order.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0}</td>
                    <td className="py-3 px-4 text-gray-300 uppercase">{order.payment_method || 'cod'}</td>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          href="/merchant/campaigns"
          className="group bg-gradient-to-br from-purple-900 to-purple-800 border border-purple-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">🎯</div>
          <h3 className="text-xl font-bold text-white mb-2">Manage Campaigns</h3>
          <p className="text-gray-300 text-sm mb-4">Create and update homepage sale campaigns in one place</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">Open Campaigns →</span>
        </Link>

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
