import { useEffect, useState } from 'react';
import { getCategoryCollages } from '@/lib/api.config';

type CollageCollection = {
  title: string;
  productCount: number;
  productIds?: string[];
  collageImages: string[];
};

export function useCategoryCollages() {
  const [collections, setCollections] = useState<CollageCollection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCollages = async () => {
      try {
        setLoading(true);
        let data = await getCategoryCollages();
        let resolved = Array.isArray(data) ? data : data?.collections || [];

        const isEmptyResult =
          !Array.isArray(resolved) ||
          resolved.length === 0 ||
          resolved.every((collection: CollageCollection) => !collection.collageImages?.length);

        if (isEmptyResult) {
          const retryData = await getCategoryCollages();
          const retryResolved = Array.isArray(retryData) ? retryData : retryData?.collections || [];
          if (
            Array.isArray(retryResolved) &&
            retryResolved.length > 0 &&
            retryResolved.some((collection: CollageCollection) => collection.collageImages?.length > 0)
          ) {
            resolved = retryResolved;
          }
        }

        if (Array.isArray(resolved) && resolved.length > 0) {
          setCollections(resolved as CollageCollection[]);
        } else {
          // No collections returned — clear collections so UI can show loading/placeholders
          setCollections([]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load category collages');
        // On error, clear collections so UI shows placeholders
        setCollections([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCollages();
  }, []);

  return { collections, loading, error };
}
