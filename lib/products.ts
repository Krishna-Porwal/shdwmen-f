import { Product } from '@/types';
import { API_BASE_URL } from '@/lib/api.config';

// Fetch product by ID from backend API
export async function getProductById(id: string | number): Promise<Product | undefined> {
  try {
    const stringId = typeof id === 'number' ? String(id) : id?.trim();
    if (!stringId) {
      console.warn('Invalid product ID provided:', id);
      return undefined;
    }

    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(stringId)}`, { headers });
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Error fetching product:', error);
  }
  return undefined;
}

// Fetch multiple products by IDs from backend API
export async function getProductsByIds(ids: (string | number)[]): Promise<Product[]> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/products`, { headers });
    if (response.ok) {
      const allProducts = await response.json();
      return (Array.isArray(allProducts) ? allProducts : allProducts?.products || []).filter((p: Product) =>
        ids.includes(p.id)
      );
    }
  } catch (error) {
    console.error('Error fetching products:', error);
  }
  return [];
}

export function getAvailableSizes(product: Product): string[] {
  return product.sizes?.length
    ? product.sizes
    : product.size_stock?.map((item) => item.size).filter(Boolean) ?? [];
}

// Fetch random products from backend API
export async function getRandomProducts(count: number): Promise<Product[]> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/products`, { headers });
    if (response.ok) {
      const allProducts = await response.json();
      const products = Array.isArray(allProducts) ? allProducts : allProducts?.products || [];
      const shuffled = [...products].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, count);
    }
  } catch (error) {
    console.error('Error fetching random products:', error);
  }
  return [];
}

// Fetch related products by category, excluding current product
export async function getRelatedProducts(category: string, excludeId: string | number, limit = 4): Promise<Product[]> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/products?category=${encodeURIComponent(category)}`, { headers });
    if (response.ok) {
      const allProducts = await response.json();
      const products = Array.isArray(allProducts) ? allProducts : allProducts?.products || [];
      return products.filter((p: Product) => p.id !== excludeId).slice(0, limit);
    }
  } catch (error) {
    console.error('Error fetching related products:', error);
  }
  return [];
}

// For backward compatibility - returns empty array
// Deprecated: Use useProducts hook from hooks/useProducts.ts instead
export const PRODUCTS: Product[] = [];

