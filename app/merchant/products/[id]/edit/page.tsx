'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useMerchantStore } from '@/store';
import { API_BASE_URL } from '@/lib/api.config';
import type { MerchantProduct } from '@/types';
import ProductForm from '@/components/ProductForm';
import { useSession } from '@clerk/nextjs';

export default function EditProductPage() {
  const { isLoggedIn } = useMerchantStore();
  const { session } = useSession();
  const router = useRouter();
  const params = useParams();
  const productId = params?.id as string;

  const [initialValues, setInitialValues] = useState<any | null>(null);
  const [reviewSummary, setReviewSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

        const response = await fetch(`${API_BASE_URL}/products/${productId}?pricing=base`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Product fetch failed');
        }

        const product: MerchantProduct = await response.json();
        const initial = {
          name: product.name,
          brand: product.brand || 'SHDWMEN',
          categoryTop: product.category_top || (product.gender === 'Boys' ? 'Boys' : 'Men'),
          category: product.category || '',
          subcategory: product.subcategory || '',
          price: String(product.price ?? 0),
          oldPrice: product.mrp !== undefined ? String(product.mrp) : product.oldPrice !== undefined ? String(product.oldPrice) : '',
          desc: product.description ?? product.desc ?? '',
          stock: String(product.stock ?? 0),
          estimatedDeliveryDays: String(product.estimated_delivery_days ?? 0),
          status: product.status ?? 'active',
          isSponsored: Boolean(product.is_sponsored),
          slug: product.slug ?? '',
          tags: Array.isArray(product.tags) ? product.tags.join(', ') : String(product.tags ?? ''),
          images: product.imgs?.length
            ? product.imgs
            : product.images?.length
            ? product.images.map((item) => item.url).filter(Boolean)
            : product.image_url
            ? [product.image_url]
            : [],
          colors: product.colors ?? [],
          sizeStock: Array.isArray(product.size_stock) && product.size_stock.length > 0
            ? product.size_stock.map((item) => ({ size: item.size ?? '', stock: String(item.stock ?? 0) }))
            : Array.isArray(product.sizes) && product.sizes.length > 0
            ? product.sizes.map((size) => ({ size, stock: String(product.stock ?? 0) }))
            : [{ size: 'S', stock: String(product.stock ?? 0) }],
          attributes: product.attributes ?? {},
          customAttributes: [],
        };

        setInitialValues(initial);
      } catch (fetchError) {
        console.error(fetchError);
        setError('Unable to load product details.');
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [isLoggedIn, productId, router, session]);

  useEffect(() => {
    if (!productId) return;

    setReviewLoading(true);
    const fetchReviews = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/reviews/product/${encodeURIComponent(productId)}`);
        if (!response.ok) return;
        const data = await response.json();
        setReviewSummary({
          averageRating: data.averageRating ?? 0,
          totalReviews: data.totalReviews ?? 0,
        });
      } catch (fetchError) {
        console.error('Failed to load product reviews', fetchError);
      } finally {
        setReviewLoading(false);
      }
    };

    fetchReviews();
  }, [productId]);

  const handleSubmit = async (payload: any) => {
    try {
      const clerkToken = await session?.getToken?.().catch(() => null);
      const merchantToken = typeof window !== 'undefined' ? localStorage.getItem('merchant_token') : null;
      const token = merchantToken || clerkToken || (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);

      if (!token) {
        throw new Error('Authentication required. Please sign in again.');
      }

      const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to update product');
      }

      router.push('/merchant/products');
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Failed to update product. Please try again.';
      setError(message);
      throw submitError;
    }
  };

  if (!isLoggedIn) return null;

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8 rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-gray-500">Product review analytics</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              {reviewLoading ? 'Loading...' : `${reviewSummary.averageRating.toFixed(1)} average rating`}
            </h2>
          </div>
          <div className="rounded-2xl border border-gray-800 bg-black/40 px-4 py-3 text-sm text-gray-300">
            <span className="font-semibold text-white">{reviewSummary.totalReviews}</span> verified reviews
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-gray-800 bg-gray-900 p-8 text-gray-400">Loading product details...</div>
      ) : initialValues ? (
        <ProductForm
          mode="edit"
          productId={productId}
          initialValues={initialValues}
          onSubmit={handleSubmit}
          onCancel={() => router.push('/merchant/products')}
        />
      ) : (
        <div className="rounded-3xl border border-gray-800 bg-gray-900 p-8 text-gray-400">Unable to load product details.</div>
      )}
    </div>
  );
}
                                                                                                                