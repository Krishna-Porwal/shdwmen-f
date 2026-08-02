import React, { useState } from 'react';
import { parseImages } from './reviewImageParser';

function Thumbnail({ src, alt, onClick }: { src: string; alt: string; onClick: () => void }) {
  const [hasError, setHasError] = useState(false);

  return hasError ? (
    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gray-100 text-xs text-gray-500">
      Image unavailable
    </div>
  ) : (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      onClick={onClick}
      className="h-20 w-20 rounded-2xl object-cover cursor-pointer transition-transform hover:scale-105"
    />
  );
}

export default function ReviewImageGallery({ images, limit = 4 }: { images?: unknown; limit?: number }) {
  const imgs: string[] = parseImages(images).slice(0, limit);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  if (!imgs || imgs.length === 0) return null;

  return (
    <>
      <div className="mt-2 flex flex-wrap gap-2">
        {imgs.map((src: string, i: number) => (
          <Thumbnail
            key={`${src}-${i}`}
            src={src}
            alt={`Review ${i + 1}`}
            onClick={() => {
              setIndex(i);
              setOpen(true);
            }}
          />
        ))}
      </div>

      {open ? (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4">
          <button
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 z-10 rounded-full bg-white/90 p-2 text-sm font-semibold"
            aria-label="Close image"
          >
            ✕
          </button>
          <div className="max-w-[90vw] max-h-[90vh]">
            <img src={imgs[index]} alt={`Enlarged ${index + 1}`} className="max-w-full max-h-[90vh] rounded-xl object-contain" />
          </div>
        </div>
      ) : null}
    </>
  );
}
