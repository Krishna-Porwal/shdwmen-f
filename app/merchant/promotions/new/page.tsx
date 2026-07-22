'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createCampaign, getMerchantCategories } from '@/lib/api.config';
import { Category } from '@/types';

export default function NewCampaignPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [headline, setHeadline] = useState('');
  const [offerText, setOfferText] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [buttonText, setButtonText] = useState('');
  const [buttonLink, setButtonLink] = useState('/shop');
  const [description, setDescription] = useState('');
  const [categoryTop, setCategoryTop] = useState('Men');
  const [category, setCategory] = useState('T-Shirts');
  const [gender, setGender] = useState('Men');
  const [discount, setDiscount] = useState(15);
  const [bannerUrl, setBannerUrl] = useState('');
  const [active, setActive] = useState(true);
  const [status, setStatus] = useState('draft');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getMerchantCategories();
        setCategories(Array.isArray(data) ? data : data?.categories || []);
      } catch (err) {
        console.error('Failed to fetch merchant categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const categoryOptions = categories.length > 0 ? categories : [
    { id: 'tshirts', name: 'T-Shirts', top_category: 'Men' },
    { id: 'hoodies', name: 'Hoodies', top_category: 'Men' },
    { id: 'sweaters', name: 'Sweaters', top_category: 'Boys' },
    { id: 'jeans', name: 'Jeans', top_category: 'Boys' },
  ];

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    if (!name && !title) {
      setError('Please enter a campaign title');
      setLoading(false);
      return;
    }

    try {
      await createCampaign({
        name: name || title,
        title: title || name,
        headline: headline || title || name,
        offer_text: offerText || `${discount}% off`,
        subtitle: subtitle || description,
        button_text: buttonText || 'Shop now',
        button_link: buttonLink,
        description,
        category_top: categoryTop,
        category,
        gender,
        discount_percent: discount,
        discount_type: 'percent',
        discount_value: discount,
        banner_image: bannerUrl,
        active: status === 'active' || active,
        status,
        start_date: startDate || null,
        end_date: endDate || null,
      });

      router.push('/merchant/campaigns');
    } catch (err) {
      console.error('Failed to create campaign:', err);
      setError(err instanceof Error ? err.message : 'Failed to create campaign');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-10">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">New Campaign</h1>
        <p className="text-gray-400">Create a sale campaign or premium category bundle.</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6 bg-gray-900 border border-gray-800 rounded-3xl p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="block">
            <span className="text-sm text-gray-400">Campaign Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              placeholder="Midnight Essentials"
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-400">Display Headline</span>
            <input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              placeholder="Limited Time Drop"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="block">
            <span className="text-sm text-gray-400">Campaign Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              placeholder="Internal label"
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-400">Category Top</span>
            <select
              value={categoryTop}
              onChange={(e) => setCategoryTop(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
            >
              <option value="Men">Men</option>
              <option value="Boys">Boys</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="block">
            <span className="text-sm text-gray-400">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
            >
              {categoryOptions
                .filter((categoryItem) => categoryItem.top_category === categoryTop)
                .map((categoryItem) => (
                  <option key={categoryItem.id} value={categoryItem.name}>
                    {categoryItem.name}
                  </option>
                ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm text-gray-400">Discount %</span>
            <input
              type="number"
              value={discount}
              min={0}
              max={100}
              onChange={(e) => setDiscount(Number(e.target.value))}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="block">
            <span className="text-sm text-gray-400">Offer Text</span>
            <input
              value={offerText}
              onChange={(e) => setOfferText(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              placeholder="Save up to 20%"
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-400">Button Text</span>
            <input
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              placeholder="Shop now"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="block">
            <span className="text-sm text-gray-400">Button Link</span>
            <input
              value={buttonLink}
              onChange={(e) => setButtonLink(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              placeholder="/shop"
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-400">Banner Image URL</span>
            <input
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              placeholder="https://..."
            />
          </label>
        </div>

        <div>
          <label className="block">
            <span className="text-sm text-gray-400">Subtitle</span>
            <textarea
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="mt-2 w-full rounded-3xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              rows={3}
              placeholder="Write a short campaign highlight..."
            />
          </label>
        </div>

        <div>
          <label className="block">
            <span className="text-sm text-gray-400">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full rounded-3xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
              rows={3}
              placeholder="Optional details for the merchant dashboard"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="block">
            <span className="text-sm text-gray-400">Gender</span>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
            >
              <option value="Men">Men</option>
              <option value="Boys">Boys</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="block">
            <span className="text-sm text-gray-400">Start Date</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-400">End Date</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="block">
            <span className="text-sm text-gray-400">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-3 rounded-2xl border border-gray-700 bg-black px-4 py-3 text-sm text-gray-400">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded border-gray-600 bg-gray-800 text-accent focus:ring-accent"
            />
            <span>Immediate live status</span>
          </label>
        </div>

        {error && <div className="text-danger text-sm">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-3xl bg-accent px-6 py-3 text-sm font-bold uppercase text-black transition hover:bg-accent/90 disabled:opacity-50"
        >
          {loading ? 'Creating…' : 'Create Campaign'}
        </button>
      </form>
    </div>
  );
}
