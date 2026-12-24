'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api.config';
import { MerchantProduct } from '@/types';
import Image from 'next/image';

export default function MerchantProducts() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const router = useRouter();
  const [products, setProducts] = useState<MerchantProduct[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    if (!isLoggedIn) {
       router.push('/merchant-login');
      return;
    }

      // if (!isLoaded) {
      //   return;
      // }

    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem('merchant_token');
        console.log('[MERCHANT_PRODUCTS] Token exists:', !!token);
        if (!token) {
          throw new Error('Authentication required - No token found');
        }

        console.log('[MERCHANT_PRODUCTS] Fetching from:', `${API_BASE_URL}/merchant/products`);
        const response = await fetch(`${API_BASE_URL}/merchant/products`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log('[MERCHANT_PRODUCTS] Response status:', response.status, response.statusText);

        if (!response.ok) {
          let errorMessage = `HTTP ${response.status}`;
          try {
            const errorData = await response.json();
            errorMessage = errorData?.error || errorMessage;
            console.log('[MERCHANT_PRODUCTS] Error response:', errorData);
          } catch (e) {
            console.log('[MERCHANT_PRODUCTS] Could not parse error response');
          }
          throw new Error(`Failed to load products: ${errorMessage}`);
        }

        const data = await response.json();
        console.log('[MERCHANT_PRODUCTS] Success, products count:', data.length);
        setProducts(data);
      } catch (err) {
        console.error('Failed to load merchant products:', err);
      }
    };

    fetchProducts();
  }, [isLoggedIn, router]);

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id: string | number) => {
    try {
      const token = localStorage.getItem('merchant_token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete product');
      }

      setProducts((current) => current.filter((p) => p.id !== id));
    } catch (err) {
      window.alert('Could not delete the product. Please try again.');
    }
  };

  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean))) as string[];

  const getProductImageUrl = (product: MerchantProduct) => {
    const fallback = 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80';
    const directImage = product.image_url || product.imgs?.[0] || product.images?.[0]?.url || product.images?.[0]?.optimizedUrl;
    return typeof directImage === 'string' && directImage.trim() ? directImage : fallback;
  };

  if (!merchant) return null;

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
              Products
            </h1>
            <p className="text-gray-400">Manage your clothing inventory</p>
          </div>
          <Link
            href="/merchant/products/new"
            className="inline-flex items-center justify-center px-6 py-3 bg-accent text-black font-semibold hover:bg-accent/90 transition-colors"
          >
            + Add New Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-3 bg-gray-900 border border-gray-800 text-white focus:outline-none focus:border-accent transition-colors"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Product</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Category</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Price</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Stock</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-800 hover:bg-gray-900/50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 bg-gray-800 rounded">
                        <Image
                          src={getProductImageUrl(product)}
                          alt={product.name}
                          fill
                          sizes="40px"
                          className="object-cover rounded"
                        />
                      </div>
                      <div>
                        <p className="text-white font-medium">{product.name}</p>
                        <p className="text-gray-400 text-xs">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-400">{product.category}</td>
                  <td className="py-4 px-4 text-white font-semibold">₹{product.price}</td>
                  <td className="py-4 px-4">
                    <span className={`inline-block px-3 py-1 rounded text-xs font-semibold ${
                      product.stock > 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                    }`}>
                      {product.stock} units
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2">
                      <Link
                        href={`/merchant/products/${product.id}/edit`}
                        className="px-3 py-1 text-xs bg-accent/20 text-accent hover:bg-accent/30 transition-colors rounded"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="px-3 py-1 text-xs bg-red-900/20 text-red-400 hover:bg-red-900/40 transition-colors rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-10 px-4 text-center text-gray-400">
                  {products.length === 0 ? 'No products yet. Add your first product!' : 'No products match your filters.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
