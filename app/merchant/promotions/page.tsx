'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getMerchantCampaigns } from '@/lib/api.config';
import { Campaign } from '@/types';

export default function MerchantPromotions() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const data = await getMerchantCampaigns();
        setCampaigns(Array.isArray(data) ? data : data?.campaigns || []);
      } catch (err) {
        console.error('Failed to load merchant campaigns:', err);
        setError(err instanceof Error ? err.message : 'Failed to load campaigns');
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">Promotions</h1>
          <p className="text-gray-400">Manage sale campaigns and premium bundles.</p>
        </div>
        <Link
          href="/merchant/promotions/new"
          className="inline-flex items-center justify-center px-6 py-3 bg-accent text-black font-semibold hover:bg-accent/90 transition-colors"
        >
          + New Campaign
        </Link>
      </div>

      {loading ? (
        <div className="text-white text-center py-20">Loading campaigns...</div>
      ) : error ? (
        <div className="text-danger text-center py-20">{error}</div>
      ) : campaigns.length === 0 ? (
        <div className="text-gray-400 text-center py-20">No campaigns found. Add a new campaign to run sales.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="rounded-3xl bg-gray-900 border border-gray-800 p-6">
              <div className="relative h-52 mb-5 overflow-hidden rounded-3xl bg-gray-800">
                {campaign.banner_image ? (
                  <img src={campaign.banner_image} alt={campaign.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">No banner image</div>
                )}
                {campaign.active ? (
                  <span className="absolute top-4 left-4 bg-accent text-black text-xs font-bold uppercase px-3 py-1 rounded-full">Live</span>
                ) : (
                  <span className="absolute top-4 left-4 bg-gray-700 text-white text-xs font-bold uppercase px-3 py-1 rounded-full">Inactive</span>
                )}
              </div>
              <h2 className="text-xl font-bold text-white mb-2">{campaign.name}</h2>
              {campaign.description && <p className="text-gray-400 mb-4">{campaign.description}</p>}
              <div className="grid gap-2 text-sm text-gray-400">
                {campaign.discount_percent !== undefined && <p>Discount: {campaign.discount_percent}%</p>}
                {campaign.category_top && <p>Top category: {campaign.category_top}</p>}
                {campaign.category && <p>Category: {campaign.category}</p>}
                {campaign.gender && <p>Gender: {campaign.gender}</p>}
                {campaign.start_date && <p>Start: {new Date(campaign.start_date).toLocaleDateString()}</p>}
                {campaign.end_date && <p>End: {new Date(campaign.end_date).toLocaleDateString()}</p>}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/merchant/promotions/${campaign.id}/edit`}
                  className="px-4 py-2 text-xs font-bold uppercase bg-white text-black rounded-full"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="px-4 py-2 text-xs font-bold uppercase border border-gray-700 text-gray-300 rounded-full hover:border-accent"
                >
                  Deactivate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
