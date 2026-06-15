'use client';

import { useStore } from '@/store';
import { getProductById } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import Card3D from '@/components/Card3D';

export default function WishlistPage() {
  const wishlist = useStore((state) => state.wishlist);
  const clearWishlist = useStore((state) => state.clearWishlist);

  const wishlistProducts = wishlist
    .map((item) => getProductById(item.productId))
    .filter(Boolean);

  return (
    <div className="w-full pt-[72px]">
      <div className="max-w-7xl mx-auto">
        <div className="py-12 px-10 flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs font-bold uppercase text-accent mb-2" style={{ letterSpacing: '0.3em' }}>
              Your Collection
            </p>
            <h1 className="font-display text-5xl uppercase" style={{ letterSpacing: '0.04em' }}>
              Wishlist
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {wishlistProducts.length} items saved
            </p>
          </div>
          {wishlistProducts.length > 0 && (
            <button
              onClick={clearWishlist}
              className="btn btn-outline-dark btn-sm"
            >
              Clear All
            </button>
          )}
        </div>

        <div className="px-10 pb-20">
          {wishlistProducts.length === 0 ? (
            <div className="text-center py-32">
              <div className="text-6xl mb-6">🖤</div>
              <h2 className="font-display text-4xl uppercase mb-3" style={{ letterSpacing: '0.04em' }}>
                Your Wishlist Is Empty
              </h2>
              <p className="text-gray-600 mb-8">
                Save pieces you love and come back anytime.
              </p>
              <button
                onClick={() => window.location.href = '/shop'}
                className="btn btn-primary"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {wishlistProducts.map((product) => (
                <Card3D key={product!.id}>
                  <ProductCard product={product!} />
                </Card3D>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
