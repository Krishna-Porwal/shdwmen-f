'use client';

import Image from 'next/image';
import { Product } from '@/types';
import { useStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addToWishlist, removeFromWishlist, isInWishlist, showToast } = useStore();
  const [isWishlisted, setIsWishlisted] = useState(isInWishlist(product.id));

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isWishlisted) {
      removeFromWishlist(product.id);
      setIsWishlisted(false);
      showToast('Removed from wishlist', 'info');
    } else {
      addToWishlist(product.id);
      setIsWishlisted(true);
      showToast('Added to wishlist', 'success');
    }
  };

  const handleClick = () => {
    router.push(`/product/${product.id}`);
  };

  const discount = product.discount || 0;

  return (
    <div
      onClick={handleClick}
      className="cursor-pointer transition-all duration-300 group"
    >
      <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 mb-4">
        <Image
          src={product.imgs[0]}
          alt={product.name}
          fill
          className="object-cover w-full h-full group-hover:scale-106 transition-transform duration-700"
        />
        <Image
          src={product.imgs[1] || product.imgs[0]}
          alt={product.name}
          fill
          className="object-cover w-full h-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        />

        {product.tags.length > 0 && (
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className={`text-xs font-bold px-2.5 py-1.5 rounded-sm text-white uppercase letter-spacing-[0.1em] ${
                  tag === 'new'
                    ? 'bg-black'
                    : tag === 'sale'
                      ? 'bg-danger'
                      : 'bg-accent text-black'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 z-10 ${
            isWishlisted
              ? 'bg-white'
              : 'bg-white/92 hover:bg-white hover:scale-110'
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

        <div className="absolute bottom-0 left-0 right-0 bg-black/88 backdrop-blur-[10px] px-3 py-3 text-center transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 rounded-b-lg">
          <span className="text-xs font-bold uppercase letter-spacing-[0.15em] text-white">
            Quick Add
          </span>
        </div>
      </div>

      <div className="mb-3">
        <h3 className="text-sm font-bold letter-spacing-[0.02em]">{product.name}</h3>
        <p className="text-xs text-gray-600 mt-0.5">{product.category}</p>
        <div className="flex items-center gap-2.5 mt-2">
          <span className="text-base font-bold">₹{product.price.toLocaleString('en-IN')}</span>
          {product.oldPrice && (
            <>
              <span className="text-sm text-gray-400 line-through">₹{product.oldPrice.toLocaleString('en-IN')}</span>
              {discount > 0 && <span className="text-xs font-bold text-danger">{discount}% OFF</span>}
            </>
          )}
        </div>
        <div className="flex gap-0.5 mt-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`text-xs ${
                i < Math.floor(product.rating) ? 'text-accent' : 'text-gray-200'
              }`}
            >
              ★
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
