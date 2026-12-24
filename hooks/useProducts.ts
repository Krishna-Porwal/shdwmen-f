import { useEffect, useState, useRef } from 'react';
import { Product } from '@/types';
import { API_BASE_URL } from '@/lib/api.config';

export function useProducts(category?: string, search?: string, sortBy?: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // A slow reply for an earlier filter must not replace a newer one.
    let outdated = false;

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        let url = `${API_BASE_URL}/products`;
        const params = new URLSearchParams();
        
        if (category && category !== 'all') {
          const tagCandidates = ['formal', 'casual', 'new', 'sale', 'trending', 'limited'];
          if (tagCandidates.includes(String(category).toLowerCase())) {
            params.append('tag', String(category).toLowerCase());
          } else {
            params.append('category', category);
          }
        }
        if (search && search.trim()) {
          params.append('search', search.trim());
        }
        if (sortBy && sortBy !== 'featured') {
          params.append('sortBy', sortBy);
        }

        if (params.toString()) {
          url += `?${params.toString()}`;
        }

        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
        const headers: HeadersInit = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, { headers });
        if (!response.ok) {
          const text = await response.text().catch(() => '');
          const body = text ? text : response.statusText;
          throw new Error(`Failed to fetch products: ${response.status} ${response.statusText} ${body}`);
        }

        const data = await response.json();
        if (!outdated) setProducts(Array.isArray(data) ? data : data?.products || []);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        if (outdated) return;
        setError(message);
        console.error('Error fetching products:', message, err);
        setProducts([]);
      } finally {
        if (!outdated) setLoading(false);
      }
    };

    // Debounce search to avoid too many API calls (300ms)
    searchTimeoutRef.current = setTimeout(() => {
      fetchProducts();
    }, search ? 300 : 0);

    return () => {
      outdated = true;
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [category, search, sortBy]);

  return { products, loading, error };
}

export function useProductById(productId: string | number) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;

    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
        const headers: HeadersInit = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}/products/${productId}`, { headers });
        if (!response.ok) {
          throw new Error('Product not found');
        }

        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  return { product, loading, error };
}
