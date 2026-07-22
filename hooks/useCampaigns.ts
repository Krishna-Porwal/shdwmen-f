import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api.config';

export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/campaigns?active=true`);
        if (!response.ok) {
          throw new Error('Failed to fetch campaigns');
        }
        const data = await response.json();
        setCampaigns(Array.isArray(data) ? data : data?.campaigns || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load campaigns');
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  return { campaigns, loading, error };
}
