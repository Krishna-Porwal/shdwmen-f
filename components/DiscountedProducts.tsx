'use client';

import { useEffect, useState } from 'react';
import { merchantApiCall } from '@/lib/api.config';
import type { Campaign } from '@/types';

/** Picks what a sale discounts: whole categories, or single products. */
export default function DiscountedProducts({ campaign, onChange }: { campaign: Campaign; onChange: (next: Campaign) => void }) {
  const [products, setProducts] = useState<Array<{ id: string; name: string; category: string }>>([]);
  const [error, setError] = useState('');
  const manual = campaign.product_selection_mode === 'manual';
  const chosen: string[] = ((manual ? campaign.product_ids : campaign.selected_categories) as string[]) || [];

  useEffect(() => {
    merchantApiCall('/merchant/products')
      .then((rows: any) => setProducts(Array.isArray(rows) ? rows : []))
      .catch(() => setError('Could not load your products.'));
  }, []);

  const options = manual
    ? products.map((p) => ({ value: p.id, label: p.name }))
    : Array.from(new Set(products.map((p) => p.category).filter(Boolean))).map((c) => ({ value: c, label: c }));

  const toggle = (value: string) => {
    const next = chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value];
    onChange({ ...campaign, [manual ? 'product_ids' : 'selected_categories']: next } as Campaign);
  };

  return (
    <fieldset className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
      <legend className="px-1 font-medium">What is discounted</legend>
      <div className="mb-3 flex gap-6">
        {[['category', 'Whole categories'], ['manual', 'Single products']].map(([mode, label]) => (
          <label key={mode} className="flex items-center gap-2">
            <input type="radio" checked={(mode === 'manual') === manual} onChange={() => onChange({ ...campaign, product_selection_mode: mode } as Campaign)} />
            {label}
          </label>
        ))}
      </div>
      <div className="grid max-h-60 gap-2 overflow-y-auto sm:grid-cols-2">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2">
            <input type="checkbox" checked={chosen.includes(option.value)} onChange={() => toggle(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
      {error ? <p className="text-red-600">{error}</p> : options.length === 0 && <p>Add a product first.</p>}
      {chosen.length === 0 && <p className="mt-3 text-amber-700">Nothing is selected, so no price changes.</p>}
    </fieldset>
  );
}
