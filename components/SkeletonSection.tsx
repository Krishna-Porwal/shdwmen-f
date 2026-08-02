'use client';

interface SkeletonSectionProps {
  count?: number;
  variant?: 'product' | 'collage';
  className?: string;
}

export default function SkeletonSection({ count = 4, variant = 'product', className = '' }: SkeletonSectionProps) {
  const items = Array.from({ length: count });

  if (variant === 'collage') {
    return (
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${className}`}>
        {items.map((_, index) => (
          <div key={index} className="relative min-h-[22rem] overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.18)] sm:p-5">
            <div className="relative h-64 w-full overflow-hidden rounded-[1.75rem] bg-slate-800 sm:h-72">
              <div className="absolute inset-0 bg-slate-700 animate-pulse" />
            </div>
            <div className="mt-5 space-y-3">
              <div className="h-3 w-2/3 rounded-full bg-slate-700 animate-pulse" />
              <div className="h-3 w-1/2 rounded-full bg-slate-700 animate-pulse" />
              <div className="flex gap-2 pt-3">
                <div className="h-2.5 w-20 rounded-full bg-slate-700 animate-pulse" />
                <div className="h-2.5 w-12 rounded-full bg-slate-700 animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8 ${className}`}>
      {items.map((_, index) => (
        <div key={index} className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-3xl bg-gray-200 animate-pulse" />
          <div className="mt-4 space-y-3">
            <div className="h-4 w-3/4 rounded-full bg-gray-200 animate-pulse" />
            <div className="h-4 w-1/2 rounded-full bg-gray-200 animate-pulse" />
            <div className="h-10 w-full rounded-full bg-gray-200 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
