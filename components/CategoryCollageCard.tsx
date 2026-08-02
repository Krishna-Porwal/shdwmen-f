'use client';

interface CategoryCollageCardProps {
  title: string;
  productCount: number;
  collageImages: string[];
  onClick?: () => void;
}

const cardPositions = [
  'top-4 left-4 w-2/3 h-2/3 rotate-[-4deg] animate-float',
  'top-10 right-4 w-1/2 h-1/2 rotate-[5deg] animate-float delay-150',
  'bottom-8 left-8 w-1/2 h-1/2 rotate-[8deg] animate-float delay-300',
  'bottom-6 right-10 w-2/3 h-2/3 rotate-[-7deg] animate-float delay-450',
];

export default function CategoryCollageCard({ title, productCount, collageImages, onClick }: CategoryCollageCardProps) {
  // Filter valid images only and take up to 4
  const images = (collageImages || [])
    .filter((img: string | null | undefined) => img && img.trim())
    .slice(0, 4);

  // Don't render card if no valid images
  if (images.length === 0) {
    return null;
  }

  const displayedImages = [...images, ...Array(4 - images.length).fill('')].slice(0, 4);

  return (
    <button
      type="button"
      onClick={onClick}
      className="category-card group relative min-w-[310px] overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950 p-6 text-left shadow-[0_30px_80px_rgba(0,0,0,0.25)] transition-transform duration-500 hover:-translate-y-1 hover:shadow-[0_35px_100px_rgba(0,0,0,0.35)] lg:min-w-0"
    >
      <div className="relative h-80 w-full sm:h-[28rem] overflow-hidden rounded-[2rem] bg-gradient-to-br from-black/90 via-slate-900 to-accent/10">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {cardPositions.map((position, index) => {
          const image = displayedImages[index];
          return (
            <div
              key={index}
              className={`absolute overflow-hidden rounded-3xl bg-slate-900/80 shadow-2xl transition-all duration-500 ease-out ${position}`}
            >
              {image ? (
                <img
                  src={image}
                  alt={`${title} collage ${index + 1}`}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="h-full w-full bg-slate-900/80" />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 text-white">
        <p className="text-xs uppercase tracking-[0.35em] text-accent">{title}</p>
        <h3 className="mt-3 text-2xl font-display uppercase leading-tight text-white">{title}</h3>
        <p className="mt-3 text-sm text-gray-300">{productCount.toLocaleString()} products curated for this collection.</p>
      </div>
    </button>
  );
}
