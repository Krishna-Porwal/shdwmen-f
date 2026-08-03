'use client';

import ProductForm from '@/components/ProductForm';
import { useRouter } from 'next/navigation';
import { useSession } from '@clerk/nextjs';
import { API_BASE_URL } from '@/lib/api.config';

export default function CreateProductPage() {
  const router = useRouter();
  const { session } = useSession();

  const handleSubmit = async (payload: any) => {
    try {
      const token = (await session?.getToken?.().catch(() => null)) || 
                   (typeof window !== 'undefined' ? localStorage.getItem('merchant_token') : null) ||
                   (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);

      if (!token) {
        throw new Error('Authentication required. Please sign in again.');
      }

      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to create product');
      }

      const data = await response.json();
      localStorage.removeItem('products_cache');
      router.push('/merchant/products');
    } catch (err) {
      throw err;
    }
  };

  return <ProductForm mode="create" onSubmit={handleSubmit} />;
}

