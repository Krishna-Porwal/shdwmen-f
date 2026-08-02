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
      let products = Array.isArray(allProducts) ? allProducts : allProducts?.products || [];
      
      // Filter out products without images and with empty tags/names
      products = products.filter((p: Product) => {
        return p.image_url && p.image_url.trim() && p.name && p.name.trim();
      });

      // Sort by created_at descending to prioritize latest, then randomize
      const sorted = [...products].sort((a: Product, b: Product) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA; // Latest first
      });

      // Take count items (latest products)
      return sorted.slice(0, count);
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
      let products = Array.isArray(allProducts) ? allProducts : allProducts?.products || [];
      
      // Filter out products without images
      products = products.filter((p: Product) => {
        return p.image_url && p.image_url.trim() && p.id !== excludeId;
      });

      // Sort by created_at descending to show latest first
      products = products.sort((a: Product, b: Product) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA;
      });

      return products.slice(0, limit);
    }
  } catch (error) {
    console.error('Error fetching related products:', error);
  }
  return [];
}

// For backward compatibility - returns empty array
// Deprecated: Use useProducts hook from hooks/useProducts.ts instead
export const PRODUCTS: Product[] = [];

