'use client';

export type CollageLayout = 'hero' | 'wide' | 'small';

interface CategoryCollageCardProps {
  title: string;
  productCount: number;
  collageImages: string[];
  layout: CollageLayout;
  onClick?: () => void;
}

// How many photos each tile shows, and its place in the section grid.
const layouts = {
  hero: { photos: 4, tile: 'col-span-2 row-span-2' },
  wide: { photos: 3, tile: 'col-span-2' },
  small: { photos: 2, tile: 'col-span-1' },
};

function mosaic(layout: CollageLayout, count: number) {
  if (layout === 'hero' && count === 4) return { grid: 'grid-cols-3 grid-rows-3', first: 'col-span-2 row-span-3' };
  return { grid: ['grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-2 grid-rows-2'][count - 1], first: '' };
}

export default function CategoryCollageCard({ title, productCount, collageImages, layout, onClick }: CategoryCollageCardProps) {
  const images = (collageImages || []).filter((img) => img && img.trim()).slice(0, layouts[layout].photos);
  if (images.length === 0) return null;
  const { grid, first } = mosaic(layout, images.length);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${title}, ${productCount} ${productCount === 1 ? 'product' : 'products'}`}
      className={`group relative block h-full w-full overflow-hidden rounded-2xl bg-slate-900 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${layouts[layout].tile}`}
    >
      <span className={`absolute inset-0 grid gap-1 ${grid}`}>
        {images.map((image, index) => (
          <span key={`${image}-${index}`} className={`relative min-h-0 overflow-hidden ${index === 0 ? first : ''}`}>
            <img
              src={image}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
          </span>
        ))}
      </span>
      {/* Darkens only the bottom, so the title stays readable over any photo. */}
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
        <span className="min-w-0">
          <span className={`block font-display uppercase leading-tight text-white ${layout === 'hero' ? 'text-3xl sm:text-5xl' : 'text-xl sm:text-2xl'}`}>
            {title}
          </span>
          <span className="mt-1 block text-xs text-gray-200">{productCount} {productCount === 1 ? 'product' : 'products'}</span>
        </span>
        <span aria-hidden="true" className="shrink-0 rounded-full bg-white px-3 py-2 text-xs font-bold uppercase text-black transition-colors group-hover:bg-accent">
          <span className={layout === 'small' ? 'hidden lg:inline' : ''}>Shop </span>→
        </span>
      </span>
    </button>
  );
}
