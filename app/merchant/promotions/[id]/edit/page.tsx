"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getCampaignById, getMerchantCampaigns, updateCampaign } from '@/lib/api.config';
import type { Campaign, Product } from '@/types';

export default function EditCampaignPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [campaignResponse, merchantCampaigns] = await Promise.all([
          getCampaignById(id),
          getMerchantCampaigns(),
        ]);
        const currentCampaign = (campaignResponse?.data ?? campaignResponse) as Campaign;
        const campaigns = Array.isArray(merchantCampaigns?.data) ? merchantCampaigns.data : merchantCampaigns;
        const selectedCampaign = (campaigns as Campaign[]).find((item) => String(item.id) === String(id)) ?? currentCampaign;
        setCampaign(selectedCampaign || null);
        setProducts((selectedCampaign?.products || []) as Product[]);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to load campaign');
      } finally {
        setLoading(false);
      }
    };

    if (id) load();
  }, [id]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!campaign) return;

    try {
      setSaving(true);
      const payload = {
        name: campaign.name || campaign.title || 'Campaign',
        title: campaign.title || campaign.name || 'Campaign',
        headline: campaign.headline || campaign.title || 'Limited Time Drop',
        offer_text: campaign.offer_text || campaign.description || 'Special offer',
        subtitle: campaign.subtitle || campaign.description || 'Shop now before it ends',
        button_text: campaign.button_text || 'Shop now',
        button_link: campaign.button_link || '/shop',
        description: campaign.description || campaign.subtitle || campaign.offer_text || 'Special offer',
        category_top: campaign.category_top || null,
        category: campaign.category || null,
        gender: campaign.gender || null,
        discount_percent: Number(campaign.discount_percent ?? campaign.discount_value ?? 0),
        discount_type: campaign.discount_type || 'percent',
        discount_value: Number(campaign.discount_value ?? campaign.discount_percent ?? 0),
        banner_image: campaign.banner_image || null,
        product_ids: campaign.product_ids || [],
        selected_categories: campaign.selected_categories || [],
        product_selection_mode: campaign.product_selection_mode || 'category',
        status: campaign.status || 'draft',
        active: campaign.status === 'active' || campaign.active === true,
        start_date: campaign.start_date || null,
        end_date: campaign.end_date || null,
      };
      await updateCampaign(id, payload);
      router.refresh();
      router.push('/merchant/campaigns');
    } catch (err: any) {
      setError(err.message || 'Failed to save campaign');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-600">Loading campaign…</div>;
  }

  if (!campaign) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-sm text-red-700">Campaign not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Edit campaign</h1>
          <p className="text-sm text-gray-600">Customize the homepage Limited Time Drop section.</p>
        </div>
        <button
          onClick={() => router.push('/merchant/campaigns')}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700"
        >
          Back to campaigns
        </button>
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Sale banner title</span>
            <input
              value={campaign.title || ''}
              onChange={(event) => setCampaign({ ...campaign, title: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="Limited Time Drop"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Banner headline</span>
            <input
              value={campaign.headline || ''}
              onChange={(event) => setCampaign({ ...campaign, headline: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="The drop is live"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Offer text</span>
            <input
              value={campaign.offer_text || ''}
              onChange={(event) => setCampaign({ ...campaign, offer_text: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="Up to 50% off"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Button text</span>
            <input
              value={campaign.button_text || ''}
              onChange={(event) => setCampaign({ ...campaign, button_text: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="Shop now"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Button link</span>
            <input
              value={campaign.button_link || ''}
              onChange={(event) => setCampaign({ ...campaign, button_link: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="/shop"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Banner image URL</span>
            <input
              value={campaign.banner_image || ''}
              onChange={(event) => setCampaign({ ...campaign, banner_image: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="https://example.com/banner.jpg"
            />
          </label>
        </div>

        <label className="space-y-2 text-sm text-gray-700">
          <span className="font-medium">Banner subtitle</span>
          <textarea
            value={campaign.subtitle || ''}
            onChange={(event) => setCampaign({ ...campaign, subtitle: event.target.value })}
            className="min-h-24 w-full rounded-lg border border-gray-300 px-3 py-2"
            placeholder="A short message shown beneath the banner headline"
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Status</span>
            <select
              value={campaign.status || 'draft'}
              onChange={(event) => setCampaign({ ...campaign, status: event.target.value, active: event.target.value === 'active' })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Discount type</span>
            <select
              value={campaign.discount_type || 'percent'}
              onChange={(event) => setCampaign({ ...campaign, discount_type: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="percent">Percent</option>
              <option value="fixed">Fixed</option>
            </select>
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Discount value</span>
            <input
              type="number"
              value={campaign.discount_value ?? campaign.discount_percent ?? 0}
              onChange={(event) => setCampaign({ ...campaign, discount_value: Number(event.target.value) })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Campaign description</span>
            <input
              value={campaign.description || ''}
              onChange={(event) => setCampaign({ ...campaign, description: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="Optional internal detail"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Start date</span>
            <input
              type="date"
              value={campaign.start_date ? campaign.start_date.slice(0, 10) : ''}
              onChange={(event) => setCampaign({ ...campaign, start_date: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">End date</span>
            <input
              type="date"
              value={campaign.end_date ? campaign.end_date.slice(0, 10) : ''}
              onChange={(event) => setCampaign({ ...campaign, end_date: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
        </div>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
          <p className="font-medium text-gray-700">Connected products</p>
          <p className="mt-1">{products.length > 0 ? products.map((product) => product.name).join(', ') : 'No products selected yet.'}</p>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save campaign'}
          </button>
        </div>
      </form>
    </div>
  );
}
