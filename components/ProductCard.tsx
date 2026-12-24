'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Product } from '@/types';
import { getAvailableSizes } from '@/lib/products';
import { useStore } from '@/store';
import { useRouter } from 'next/navigation';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addToCart, addToWishlist, removeFromWishlist, showToast } = useStore();
  const isWishlisted = useStore((state) => state.wishlist.some((w) => w.productId === product.id));

  const availableSizes = getAvailableSizes(product);
  const defaultSize = availableSizes[0];
  const [imageLoaded, setImageLoaded] = useState(false);
  const [liveRating, setLiveRating] = useState<number | null>(null);
  const [liveReviewCount, setLiveReviewCount] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(`review-metadata:${product.id}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setLiveRating(Number(parsed.averageRating || 0));
        setLiveReviewCount(Number(parsed.totalReviews || 0));
      } catch {
        // ignore
      }
    }

    const syncReviewMeta = (event: Event) => {
      const customEvent = event as CustomEvent<{ productId?: string | number; averageRating?: number; totalReviews?: number }>;
      if (String(customEvent.detail?.productId) !== String(product.id)) return;
      setLiveRating(Number(customEvent.detail?.averageRating || 0));
      setLiveReviewCount(Number(customEvent.detail?.totalReviews || 0));
    };

    window.addEventListener('reviews:updated', syncReviewMeta as EventListener);
    return () => window.removeEventListener('reviews:updated', syncReviewMeta as EventListener);
  }, [product.id]);

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isWishlisted) {
      removeFromWishlist(product.id);
      showToast('Removed from wishlist', 'info');
    } else {
      addToWishlist(product.id);
      showToast('Added to wishlist', 'success');
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!defaultSize) {
      showToast('Please select a size before adding to cart', 'error');
      return;
    }
    addToCart({
      productId: product.id,
      size: defaultSize,
      quantity: 1,
      price: product.price,
    });
    showToast('Added to cart', 'success');
  };

  const handleClick = () => {
    router.push(`/product/${product.id}`);
  };

  const tags = Array.isArray(product.tags)
    ? product.tags
    : typeof product.tags === 'string'
      ? product.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
      : [];

  const mrp = product.oldPrice ?? product.mrp;
  const discount =
    typeof product.discount === 'number'
      ? product.discount
      : mrp && mrp > product.price
        ? Math.round(((mrp - product.price) / mrp) * 100)
        : 0;

  return (
    <div
      onClick={handleClick}
      className="group cursor-pointer transition-all duration-300 hover:-translate-y-1 w-full min-w-0 h-full"
    >
      <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-gray-100 mb-4">
        <div className={`absolute inset-0 transition-opacity duration-300 ${imageLoaded ? 'opacity-0' : 'opacity-100'}`}>
          <div className="h-full w-full bg-gray-200 animate-pulse" />
        </div>
        <Image
          src={product.image_url || product.imgs?.[0] || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80'}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          onLoad={() => setImageLoaded(true)}
          className="object-cover w-full h-full transform transition-transform duration-700 group-hover:scale-110"
        />
        {(product.imgs?.[1] || product.image_url) && (
          <Image
            src={product.imgs?.[1] || product.image_url || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80'}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            onLoad={() => setImageLoaded(true)}
            className="object-cover w-full h-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        )}

        <button
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 z-10 ${
            isWishlisted
              ? 'bg-white'
              : 'bg-white/90 hover:bg-white hover:scale-110'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className={`w-4 h-4 stroke-[2] ${
              isWishlisted
                ? 'stroke-danger fill-danger'
                : 'stroke-black fill-none'
            }`}
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        {/* Mouse only: on a touch screen this would cover the picture the shopper is tapping. */}
        <div className="hidden [@media(hover:hover)]:block absolute bottom-0 left-0 right-0 bg-black/88 backdrop-blur-[10px] px-3 py-3 text-center transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 rounded-b-lg">
          <button
            onClick={handleQuickAdd}
            className="w-full rounded-lg bg-accent px-3 py-3 text-xs sm:text-sm font-bold uppercase text-black transition hover:bg-accent/90"
          >
            Add to cart
          </button>
        </div>
      </div>

      <div className="mb-3 flex-1">
        <h3 className="text-sm font-bold tracking-tight leading-tight text-black break-words overflow-hidden text-ellipsis line-clamp-2 whitespace-normal">{product.name}</h3>
        <p className="text-[0.72rem] text-gray-600 mt-1 truncate">{product.category}</p>
        <div className="flex items-center gap-2 flex-wrap mt-3">
          <span className="text-base font-bold">₹{product.price.toLocaleString('en-IN')}</span>
          {product.oldPrice && (
            <>
              <span className="text-sm text-gray-400 line-through">₹{product.oldPrice.toLocaleString('en-IN')}</span>
              {discount > 0 && <span className="text-xs font-bold text-danger">{discount}% OFF</span>}
            </>
          )}
        </div>
        {(product.avg_rating || product.rating || liveRating) ? (
          <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className={`text-xs ${
                    i < Math.floor(liveRating ?? product.avg_rating ?? product.rating ?? 0) ? 'text-accent' : 'text-gray-200'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="font-semibold text-black">{(liveRating ?? product.avg_rating ?? product.rating ?? 0).toFixed(1)}</span>
            <span>({liveReviewCount ?? product.review_count ?? product.reviews ?? 0})</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
