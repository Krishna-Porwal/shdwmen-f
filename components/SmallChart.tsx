"use client";
import React from 'react';

type Point = { day: string; value: number };

export default function SmallChart({ data, height = 60 }: { data: Point[]; height?: number }) {
  if (!data || data.length === 0) return <div className="text-gray-400 text-sm">No data</div>;

  const values = data.map((d) => d.value);
  const max = Math.max(...values, 1);
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1 || 1)) * 100;
    const y = 100 - (d.value / max) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-16">
      <polyline fill="none" stroke="#60a5fa" strokeWidth={2} points={points} />
    </svg>
  );
}
