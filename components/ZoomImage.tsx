'use client';

import Image from 'next/image';
import { useState, type PointerEvent } from 'react';

/** Magnifies the part under the pointer. On touch screens, tap to zoom and drag to look around. */
export default function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const percent = (value: number) => Math.min(100, Math.max(0, value * 100));
    setOrigin(`${percent((event.clientX - box.left) / box.width)}% ${percent((event.clientY - box.top) / box.height)}%`);
  };

  return (
    <div
      className={`absolute inset-0 overflow-hidden ${zoomed ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setZoomed(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setZoomed(false)}
      onPointerMove={follow}
      onPointerUp={(e) => {
        if (e.pointerType === 'mouse') return;
        follow(e);
        setZoomed((current) => !current);
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        // Larger than the frame, so the zoomed view stays sharp.
        sizes="(max-width: 1024px) 200vw, 1200px"
        className="object-cover transition-transform duration-200"
        style={{ transformOrigin: origin, transform: zoomed ? 'scale(2.5)' : 'none' }}
      />
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1.5 text-xs text-white">
        {zoomed ? 'Move to look around' : '🔍 Hover or tap to zoom'}
      </span>
    </div>
  );
}
