"use client";

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getMerchantCampaigns, createCampaign, updateCampaign, deactivateCampaign } from '@/lib/api.config';
import type { Campaign } from '@/types';
import { API_BASE_URL } from '@/lib/api.config';
import { downloadCsvFromJson } from '@/lib/downloadCsv';

export default function MerchantCampaignsPage() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const response = await getMerchantCampaigns();
      const list = Array.isArray(response?.data) ? response.data : response;
      setCampaigns(list as Campaign[]);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const stats = useMemo(() => ({
    active: campaigns.filter((campaign) => campaign.status === 'active' || campaign.active).length,
    draft: campaigns.filter((campaign) => campaign.status === 'draft').length,
    total: campaigns.length,
  }), [campaigns]);

  const handleCreate = async () => {
    try {
      const payload = {
        name: `Campaign ${campaigns.length + 1}`,
        title: 'New limited time drop',
        headline: 'Fresh offers for your audience',
        offer_text: 'Save big today',
        subtitle: 'A new merchant campaign is ready to go live.',
        button_text: 'Shop now',
        button_link: '/shop',
        status: 'draft',
        active: false,
      };
      const result = await createCampaign(payload);
      const created = result?.data ?? result;
      if (created?.id) {
        router.push(`/merchant/promotions/${created.id}/edit`);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create campaign');
    }
  };

  const handleToggle = async (campaign: Campaign) => {
    try {
      const nextStatus = campaign.status === 'active' ? 'paused' : 'active';
      await updateCampaign(String(campaign.id), { status: nextStatus, active: nextStatus === 'active' });
      await loadCampaigns();
    } catch (err: any) {
      setError(err.message || 'Failed to update campaign');
    }
  };

  const handleDelete = async (campaign: Campaign) => {
    if (!window.confirm('Delete this campaign?')) return;
    try {
      await deactivateCampaign(String(campaign.id));
      await loadCampaigns();
    } catch (err: any) {
      setError(err.message || 'Failed to delete campaign');
    }
  };

  const downloadSubscribers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/newsletter`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('merchant_token')}` },
      });
      if (!response.ok) throw new Error('Failed to load subscribers');
      const rows = await response.json();
      if (!rows.length) return setError('Nobody has subscribed yet.');
      setError(null);
      downloadCsvFromJson('subscribers.csv', rows, ['email', 'created_at']);
    } catch (err: any) {
      setError(err.message || 'Failed to load subscribers');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Campaigns</h1>
          <p className="text-sm text-gray-600">Manage sale campaigns for the homepage Limited Time Drop section.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadSubscribers} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-900">
            Download subscribers
          </button>
          <button
            onClick={handleCreate}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
          >
            New campaign
          </button>
        </div>
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">Total</div>
          <div className="mt-2 text-2xl font-semibold">{stats.total}</div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">Active</div>
          <div className="mt-2 text-2xl font-semibold">{stats.active}</div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">Draft</div>
          <div className="mt-2 text-2xl font-semibold">{stats.draft}</div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-600">Loading campaigns…</div>
      ) : campaigns.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-sm text-gray-600">
          No campaigns yet. Create one to power the homepage section.
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-gray-900">{campaign.title || campaign.name || 'Untitled campaign'}</h2>
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium uppercase tracking-wide text-gray-600">
                      {campaign.status || (campaign.active ? 'active' : 'draft')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{campaign.offer_text || campaign.description || 'No description yet.'}</p>
                  {!(campaign as any).products?.length && (
                    <p className="mt-1 text-sm text-amber-700">No products selected, so this sale changes no prices. Press Edit to choose.</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => router.push(`/merchant/promotions/${campaign.id}/edit`)}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleToggle(campaign)}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700"
                  >
                    {campaign.status === 'active' || campaign.active ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDelete(campaign)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
