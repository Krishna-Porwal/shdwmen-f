'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { API_BASE_URL } from '@/lib/api.config';
import { MerchantProduct } from '@/types';
import ImageUpload from '@/components/ImageUpload';
import { useSession } from '@clerk/nextjs';

export default function EditProduct() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const { session } = useSession();
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    categoryTop: 'Men',
    category: 'T-Shirts',
    price: '',
    oldPrice: '',
    desc: '',
    stock: '10',
    tags: '',
    colors: '',
    sizes: '',
    estimatedDeliveryDays: '0',
    status: 'active',
    isSponsored: false,
  });
  const [images, setImages] = useState<string[]>([]);
  const [sizeStock, setSizeStock] = useState([{ size: 'S', stock: '0' }]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [reviewSummary, setReviewSummary] = useState<{ averageRating: number; totalReviews: number }>({ averageRating: 0, totalReviews: 0 });
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant-login');
      return;
    }

    const fetchProduct = async () => {
      try {
        const clerkToken = await session?.getToken?.().catch(() => null);
        const merchantToken = typeof window !== 'undefined' ? localStorage.getItem('merchant_token') : null;
        const token = merchantToken || clerkToken || (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);
        if (!token) {
          throw new Error('Authentication required');
        }

        const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          router.push('/merchant/products');
          return;
        }

        const product: MerchantProduct = await response.json();

        setFormData({
          name: product.name,
          brand: product.brand || 'SHDWMEN',
          categoryTop: product.category_top || (product.gender === 'Boys' ? 'Boys' : 'Men'),
          category: product.category,
          price: String(product.price),
          oldPrice: String(product.mrp || product.oldPrice || ''),
          desc: product.description || product.desc || '',
          stock: String(product.stock ?? 0),
          tags: Array.isArray(product.tags) ? product.tags.join(', ') : String(product.tags || ''),
          colors: (product.colors || []).join(', '),
          sizes: (product.sizes || []).join(', '),
          estimatedDeliveryDays: String(product.estimated_delivery_days ?? 0),
          status: product.status || 'active',
          isSponsored: Boolean(product.is_sponsored),
        });
        setSizeStock(
          Array.isArray(product.size_stock) && product.size_stock.length > 0
            ? product.size_stock.map((item) => ({ size: item.size || '', stock: String(item.stock || 0) }))
            : [{ size: 'S', stock: String(product.stock ?? 0) }]
        );
        setImages(product.imgs?.length ? product.imgs : product.image_url ? [product.image_url] : []);
      } catch (err) {
        router.push('/merchant/products');
      }
    };

    fetchProduct();
  }, [isLoggedIn, productId, router, session]);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!productId) return;
      setReviewLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/reviews/product/${encodeURIComponent(productId)}`);
        if (!response.ok) return;
        const data = await response.json();
        setReviewSummary({ averageRating: data.averageRating || 0, totalReviews: data.totalReviews || 0 });
      } catch (error) {
        console.error('Failed to load product reviews', error);
      } finally {
        setReviewLoading(false);
      }
    };

    fetchReviews();
  }, [productId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    if (name === 'categoryTop') {
      const nextTop = value;
      const nextCategories = {
        Men: ['T-Shirts', 'Jackets', 'Hoodies', 'Pants', 'Accessories'],
        Boys: ['T-Shirts', 'Sweaters', 'Shorts', 'Jeans', 'Accessories'],
      } as const;
      setFormData((prev) => ({
        ...prev,
        categoryTop: nextTop,
        category: nextCategories[nextTop as keyof typeof nextCategories][0] || prev.category,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImagesSelected = (selectedImages: string[]) => {
    setImages(selectedImages);
  };

  const handleSizeStockChange = (index: number, field: 'size' | 'stock', value: string) => {
    setSizeStock((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addSizeStockRow = () => {
    setSizeStock((prev) => [...prev, { size: '', stock: '0' }]);
  };

  const removeSizeStockRow = (index: number) => {
    setSizeStock((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!formData.name || !formData.price || !formData.category) {
      setError('Please fill in required fields');
      setIsLoading(false);
      return;
    }

    if (images.length === 0) {
      setError('Please upload at least one product image');
      setIsLoading(false);
      return;
    }

    try {
      const clerkToken = await session?.getToken?.().catch(() => null);
      const merchantToken = typeof window !== 'undefined' ? localStorage.getItem('merchant_token') : null;
      const token = merchantToken || clerkToken || (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);
      if (!token) {
        setError('Authentication required. Please sign in again.');
        setIsLoading(false);
        return;
      }

        const sizeStockPayload = sizeStock
          .filter((item) => item.size.trim() !== '')
          .map((item) => ({
            size: item.size.trim(),
            stock: Math.max(0, Number(item.stock) || 0),
          }));

        const resolvedStock = sizeStockPayload.length > 0
          ? sizeStockPayload.reduce((sum, item) => sum + item.stock, 0)
          : Number(formData.stock) || 0;

        const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: formData.name,
            brand: formData.brand,
            description: formData.desc,
            price: Number(formData.price),
            mrp: formData.oldPrice ? Number(formData.oldPrice) : undefined,
            category_top: formData.categoryTop,
            category: formData.category,
            tags: formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
            estimated_delivery_days: Number(formData.estimatedDeliveryDays) || 0,
            status: formData.status,
            is_sponsored: formData.isSponsored,
            colors: formData.colors.split(',').map((c) => c.trim()).filter(Boolean),
            sizes: formData.sizes.split(',').map((s) => s.trim()).filter(Boolean),
            image_url: images[0] || undefined,
            imgs: images,
            images: images.map((url) => ({ url })),
            size_stock: sizeStockPayload.length > 0 ? sizeStockPayload : undefined,
            stock: resolvedStock,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          throw new Error(errorData?.error || 'Failed to update product');
        }

        router.push('/merchant/products');
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to update product. Please try again.';
        setError(errorMsg);
      }

    setIsLoading(false);
  };

  if (!isLoggedIn) return null;

  const categoryTopOptions = ['Men', 'Boys'];
  const subcategoryMap = {
    Men: ['T-Shirts', 'Jackets', 'Hoodies', 'Pants', 'Accessories'],
    Boys: ['T-Shirts', 'Sweaters', 'Shorts', 'Jeans', 'Accessories'],
  } as const;
  const categories = subcategoryMap[formData.categoryTop as keyof typeof subcategoryMap];

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8 rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-gray-500">Product review analytics</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">{reviewLoading ? 'Loading...' : `${reviewSummary.averageRating.toFixed(1)} average rating`}</h2>
          </div>
          <div className="rounded-2xl border border-gray-800 bg-black/40 px-4 py-3 text-sm text-gray-300">
            <span className="font-semibold text-white">{reviewSummary.totalReviews}</span> verified reviews
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
          Edit Product
        </h1>
        <p className="text-gray-400">Update product details</p>
      </div>

      <div className="max-w-3xl bg-gray-900 border border-gray-800 rounded-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload Section */}
          <ImageUpload onImagesSelected={handleImagesSelected} maxImages={5} existingImages={images} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Brand</label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Shop Segment *</label>
              <select
                name="categoryTop"
                value={formData.categoryTop}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-accent transition-colors"
                required
              >
                {categoryTopOptions.map((top) => (
                  <option key={top} value={top}>
                    {top}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-accent transition-colors"
                required
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Stock *</label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Price (₹) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                min="0"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">MRP (₹)</label>
              <input
                type="number"
                name="oldPrice"
                value={formData.oldPrice}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Estimated Delivery (days)</label>
              <input
                type="number"
                name="estimatedDeliveryDays"
                value={formData.estimatedDeliveryDays}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                min="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Product Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-accent transition-colors"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="out_of_stock">Out of stock</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <input
                id="isSponsored"
                name="isSponsored"
                type="checkbox"
                checked={formData.isSponsored}
                onChange={handleChange}
                className="h-5 w-5 rounded border-gray-700 bg-gray-800 text-accent focus:ring-accent"
              />
              <label htmlFor="isSponsored" className="text-sm text-gray-400">
                Sponsored product
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Tags</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
              placeholder="e.g. summer, cotton, bestseller"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Description</label>
            <textarea
              name="desc"
              value={formData.desc}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors resize-none"
              rows={4}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Size / Stock</p>
              <button type="button" onClick={addSizeStockRow} className="text-xs text-accent uppercase tracking-wider">
                + Add row
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {sizeStock.map((item, index) => (
                <div key={`${item.size}-${index}`} className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={item.size}
                    onChange={(e) => handleSizeStockChange(index, 'size', e.target.value)}
                    placeholder="Size"
                    className="px-3 py-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                  />
                  <input
                    type="number"
                    value={item.stock}
                    onChange={(e) => handleSizeStockChange(index, 'stock', e.target.value)}
                    min="0"
                    placeholder="Stock"
                    className="px-3 py-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={() => removeSizeStockRow(index)}
                    className="px-3 py-2 bg-red-700 text-white rounded-md hover:bg-red-600 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Available Colors</label>
              <input
                type="text"
                name="colors"
                value={formData.colors}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                placeholder="Black, White, Navy"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Available Sizes</label>
              <input
                type="text"
                name="sizes"
                value={formData.sizes}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                placeholder="XS, S, M, L, XL"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 border border-red-500/50 text-red-400 text-sm rounded">
              {error}
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-6 py-3 bg-accent text-black font-semibold hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Updating...' : 'Save Changes'}
            </button>
            <Link
              href="/merchant/products"
              className="flex-1 px-6 py-3 border border-gray-700 text-white hover:border-accent transition-colors text-center"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
