'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { API_BASE_URL } from '@/lib/api.config';
import ImageUpload from '@/components/ImageUpload';
import { useSession } from '@clerk/nextjs';

export default function AddProduct() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const { session } = useSession();
  const router = useRouter();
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
    colors: 'Black,White,Navy',
    sizes: 'S,M,L',
    estimatedDeliveryDays: '3',
    status: 'active',
    isSponsored: false,
  });
  const [images, setImages] = useState<string[]>([]);
  const [sizeStock, setSizeStock] = useState([{ size: 'S', stock: '10' }, { size: 'M', stock: '10' }]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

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

    if (!formData.name || !formData.price || !formData.category || !formData.categoryTop) {
      setError('Please fill in all required fields');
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

      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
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
          image_url: images[0] || undefined,
          imgs: images,
          images: images.map((url) => ({ url })),
          size_stock: sizeStockPayload.length > 0 ? sizeStockPayload : undefined,
          stock: resolvedStock,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to create product');
      }

      const createdProduct = await response.json();
      console.log('[ADD_PRODUCT] Product created successfully:', createdProduct);
      
      // Clear product cache
      localStorage.removeItem('products_cache');

      router.push('/merchant/products');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to add product. Please try again.';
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
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
          Add New Product
        </h1>
        <p className="text-gray-400">Create a new item for your store</p>
      </div>

      <div className="max-w-3xl bg-gray-900 border border-gray-800 rounded-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload Section */}
          <ImageUpload onImagesSelected={handleImagesSelected} maxImages={5} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                placeholder="e.g., Premium Cotton T-Shirt"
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
                placeholder="Brand name"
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
                placeholder="2999"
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
                placeholder="3999"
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
              placeholder="Describe your product features and details"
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
                placeholder="Black, White, Navy (comma separated)"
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
                placeholder="XS, S, M, L, XL, XXL (comma separated)"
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
              {isLoading ? 'Adding...' : 'Add Product'}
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
