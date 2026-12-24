'use client';

import { useEffect, useState } from 'react';

interface Props {
  bounds: [number, number];
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

/** Two handles on one track, plus boxes for typing an exact price. */
export default function PriceRange({ bounds, value, onChange }: Props) {
  const [min, max] = bounds;
  const [low, high] = value;
  const [draft, setDraft] = useState([String(low), String(high)]);
  useEffect(() => setDraft([String(low), String(high)]), [low, high]);

  const percent = (price: number) => ((price - min) / Math.max(max - min, 1)) * 100;
  const clamp = (price: number) => Math.min(max, Math.max(min, price));
  // Moving one end never pushes it past the other.
  const setLow = (price: number) => onChange([Math.min(clamp(price), high), high]);
  const setHigh = (price: number) => onChange([low, Math.max(clamp(price), low)]);

  const commit = (end: 0 | 1) => {
    const price = Number(draft[end]);
    if (!draft[end] || !Number.isFinite(price)) return setDraft([String(low), String(high)]);
    (end === 0 ? setLow : setHigh)(price);
    setDraft([String(low), String(high)]);
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gray-200" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-black"
          style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
        />
        <input
          type="range"
          aria-label="Minimum price"
          min={min}
          max={max}
          value={low}
          onChange={(e) => setLow(Number(e.target.value))}
          // When both handles sit at the top, this one must be on top to be dragged back.
          className={`price-range ${percent(low) > 90 ? 'z-20' : 'z-10'}`}
        />
        <input
          type="range"
          aria-label="Maximum price"
          min={min}
          max={max}
          value={high}
          onChange={(e) => setHigh(Number(e.target.value))}
          className="price-range z-10"
        />
      </div>

      <div className="flex items-end gap-3">
        {(['Minimum', 'Maximum'] as const).map((label, end) => (
          <label key={label} className="min-w-0 flex-1 text-xs uppercase tracking-[0.15em] text-gray-500">
            {label}
            <span className="mt-1 flex items-center rounded-full border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-900 focus-within:border-black">
              ₹
              <input
                type="number"
                inputMode="numeric"
                value={draft[end]}
                onChange={(e) => setDraft(end === 0 ? [e.target.value, draft[1]] : [draft[0], e.target.value])}
                onBlur={() => commit(end as 0 | 1)}
                onKeyDown={(e) => e.key === 'Enter' && commit(end as 0 | 1)}
                className="ml-1 w-full min-w-0 bg-transparent outline-none"
              />
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
