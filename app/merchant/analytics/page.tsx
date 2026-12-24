'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api.config';

interface ProductAnalytics {
  id: string;
  name: string;
  total_reviews: number;
  avg_rating: number;
  units_sold: number;
  revenue: number;
}

interface AnalyticsSummary {
  totalProducts: number;
  totalRevenue: number;
  totalUnits: number;
  averageRating: number;
}

const API_BASE = API_BASE_URL;

export default function MerchantAnalytics() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<ProductAnalytics[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary>({
    totalProducts: 0,
    totalRevenue: 0,
    totalUnits: 0,
    averageRating: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant-login');
    }
  }, [isLoggedIn, router]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem('merchant_token');
        if (!token) {
          console.warn('No merchant token found');
          setLoading(false);
          return;
        }

        const response = await fetch(`${API_BASE}/merchant/analytics/products`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          console.error('Failed to fetch analytics', await response.text());
          setLoading(false);
          return;
        }

        const data = await response.json();
        
        const analyticsData: ProductAnalytics[] = data.map((product: any) => ({
          id: product.id,
          name: product.name,
          total_reviews: Number(product.total_reviews || 0),
          avg_rating: Number(product.avg_rating || 0),
          units_sold: Number(product.units_sold || 0),
          revenue: Number(product.revenue || 0), // what customers actually paid for the items
        }));

        setAnalytics(analyticsData);

        const totalRevenue = analyticsData.reduce((sum, item) => sum + Number(item.revenue), 0);
        const totalUnits = analyticsData.reduce((sum, item) => sum + Number(item.units_sold), 0);
        const averageRating = analyticsData.length > 0 ? analyticsData.reduce((sum, item) => sum + Number(item.avg_rating), 0) / analyticsData.length : 0;

        setSummary({
          totalProducts: analyticsData.length,
          totalRevenue,
          totalUnits,
          averageRating,
        });
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isLoggedIn) {
      fetchAnalytics();
    }
  }, [isLoggedIn]);

  if (!merchant) return null;

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">Analytics & Reports</h1>
        <p className="text-gray-400">Monitor your store performance and sales</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-gradient-to-br from-green-900 to-green-800 rounded-lg p-6">
          <p className="text-white/80 text-sm mb-2">Products Tracked</p>
          <p className="text-3xl font-bold text-white">{summary.totalProducts}</p>
          <p className="text-green-300 text-xs mt-2">Listed products with analytics</p>
        </div>

        <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg p-6">
          <p className="text-white/80 text-sm mb-2">Revenue</p>
          <p className="text-3xl font-bold text-white">₹{summary.totalRevenue.toLocaleString()}</p>
          <p className="text-blue-300 text-xs mt-2">From tracked product sales</p>
        </div>

        <div className="bg-gradient-to-br from-purple-900 to-purple-800 rounded-lg p-6">
          <p className="text-white/80 text-sm mb-2">Units Sold</p>
          <p className="text-3xl font-bold text-white">{summary.totalUnits}</p>
          <p className="text-purple-300 text-xs mt-2">Across all products</p>
        </div>

        <div className="bg-gradient-to-br from-orange-900 to-orange-800 rounded-lg p-6">
          <p className="text-white/80 text-sm mb-2">Average Rating</p>
          <p className="text-3xl font-bold text-white">{summary.averageRating.toFixed(1)}</p>
          <p className="text-orange-300 text-xs mt-2">Average review score</p>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 mb-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Top Products</h2>
            <p className="text-gray-400 text-sm">Revenue and review performance for your top SKUs.</p>
          </div>
          {loading && <p className="text-gray-400 text-sm">Loading...</p>}
        </div>

        {analytics.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-sm">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Revenue</th>
                  <th className="py-3 px-4">Units Sold</th>
                  <th className="py-3 px-4">Avg Rating</th>
                  <th className="py-3 px-4">Reviews</th>
                </tr>
              </thead>
              <tbody>
                {analytics.slice(0, 8).map((product) => (
                  <tr key={product.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4 text-white">{product.name}</td>
                    <td className="py-3 px-4 text-gray-300">₹{Number(product.revenue).toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-300">{product.units_sold}</td>
                    <td className="py-3 px-4 text-gray-300">{Number(product.avg_rating).toFixed(1)}</td>
                    <td className="py-3 px-4 text-gray-300">{product.total_reviews}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400">No product analytics available yet. Add some products and generate sales to see metrics here.</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/merchant/products"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">👕</div>
          <h3 className="text-xl font-bold text-white mb-2">Manage Products</h3>
          <p className="text-gray-400 text-sm mb-4">Add or update product listings.</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">View Products →</span>
        </Link>

        <Link
          href="/merchant/orders"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">📦</div>
          <h3 className="text-xl font-bold text-white mb-2">Manage Orders</h3>
          <p className="text-gray-400 text-sm mb-4">Track order performance and fulfillment.</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">View Orders →</span>
        </Link>

        <Link
          href="/merchant/dashboard"
          className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-accent rounded-lg p-8 transition-all"
        >
          <div className="text-3xl mb-4">🏠</div>
          <h3 className="text-xl font-bold text-white mb-2">Dashboard</h3>
          <p className="text-gray-400 text-sm mb-4">Return to your merchant overview.</p>
          <span className="text-accent group-hover:translate-x-1 transition-transform">View Dashboard →</span>
        </Link>
      </div>
    </div>
  );
}
