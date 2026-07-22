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
        const response = await fetch(`${API_BASE_URL}/categories`);
        if (response.ok) {
          const data = await response.json();
          const categoryList = Array.isArray(data.categories) ? data.categories : [];
          const topCategoriesFromApi = data.topCategories || {};
          const uniqueCategories = new Set<string>(['all']);

          categoryList.forEach((category: any) => {
            if (category?.name) uniqueCategories.add(category.name);
          });

          setCategories(Array.from(uniqueCategories));
          setTopCategories(topCategoriesFromApi);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        // Keep fallback categories on error
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading, topCategories };
}
