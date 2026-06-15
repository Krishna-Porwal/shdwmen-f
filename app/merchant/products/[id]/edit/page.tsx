'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { MerchantProduct } from '@/types';
import ImageUpload from '@/components/ImageUpload';

export default function EditProduct() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const router = useRouter();
  const params = useParams();
  const productId = parseInt(params.id as string);

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'T-Shirts',
    price: '',
    oldPrice: '',
    desc: '',
    stock: '10',
    colors: '',
    sizes: '',
  });
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant/login');
      return;
    }

    const storedProducts = JSON.parse(localStorage.getItem('merchantProducts') || '[]');
    const product = storedProducts.find((p: MerchantProduct) => p.id === productId);

    if (!product) {
      router.push('/merchant/products');
      return;
    }

    setFormData({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price.toString(),
      oldPrice: product.oldPrice?.toString() || '',
      desc: product.desc,
      stock: product.stock.toString(),
      colors: product.colors.join(', '),
      sizes: product.sizes.join(', '),
    });
    setImages(product.imgs || []);
  }, [isLoggedIn, productId, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImagesSelected = (selectedImages: string[]) => {
    setImages(selectedImages);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!formData.name || !formData.price) {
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
      const storedProducts = JSON.parse(localStorage.getItem('merchantProducts') || '[]');
      const updated = storedProducts.map((p: MerchantProduct) =>
        p.id === productId
          ? {
              ...p,
              name: formData.name,
              brand: formData.brand,
              category: formData.category,
              price: parseInt(formData.price),
              oldPrice: formData.oldPrice ? parseInt(formData.oldPrice) : undefined,
              desc: formData.desc,
              stock: parseInt(formData.stock),
              colors: formData.colors.split(',').map((c) => c.trim()),
              sizes: formData.sizes.split(',').map((s) => s.trim()),
              imgs: images,
              updatedAt: new Date().toISOString(),
            }
          : p
      );

      localStorage.setItem('merchantProducts', JSON.stringify(updated));

      // Update in main products list
      const allProducts = JSON.parse(localStorage.getItem('allProducts') || '[]');
      const allUpdated = allProducts.map((p: MerchantProduct) =>
        p.id === productId
          ? {
              ...p,
              name: formData.name,
              brand: formData.brand,
              category: formData.category,
              price: parseInt(formData.price),
              oldPrice: formData.oldPrice ? parseInt(formData.oldPrice) : undefined,
              desc: formData.desc,
              stock: parseInt(formData.stock),
              colors: formData.colors.split(',').map((c) => c.trim()),
              sizes: formData.sizes.split(',').map((s) => s.trim()),
              imgs: images,
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      localStorage.setItem('allProducts', JSON.stringify(allUpdated));

      router.push('/merchant/products');
    } catch (err) {
      setError('Failed to update product. Please try again.');
    }

    setIsLoading(false);
  };

  if (!isLoggedIn) return null;

  const categories = ['T-Shirts', 'Jackets', 'Hoodies', 'Pants', 'Accessories'];

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

            <div>
              <label className="block text-sm text-gray-400 mb-2">Old Price (₹)</label>
              <input
                type="number"
                name="oldPrice"
                value={formData.oldPrice}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                min="0"
              />
            </div>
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
