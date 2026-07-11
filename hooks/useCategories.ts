import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api.config';

export function useCategories() {
  const [categories, setCategories] = useState<string[]>(['all']);
  const [loading, setLoading] = useState(false);
  const [topCategories, setTopCategories] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
        const headers: HeadersInit = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}/products`, { headers });
        if (response.ok) {
          const products = await response.json();
          const uniqueCategories = new Set<string>(['all']);
          const topMap: Record<string, Set<string>> = {};

          if (Array.isArray(products)) {
            products.forEach((p: any) => {
              if (p.category) uniqueCategories.add(p.category);
              const top = p.category_top || 'Men';
              if (!topMap[top]) topMap[top] = new Set<string>();
              if (p.category) topMap[top].add(p.category);
            });
          }

          // Convert sets to arrays
          const topObj: Record<string, string[]> = {};
          Object.keys(topMap).forEach((k) => {
            topObj[k] = Array.from(topMap[k]);
          });

          setCategories(Array.from(uniqueCategories));
          setTopCategories(topObj);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        // Keep default categories on error
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading, topCategories };
}
