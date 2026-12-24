'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/store';
import { useUser, RedirectToSignIn } from '@clerk/nextjs';
import { getProductsByIds, getAvailableSizes } from '@/lib/products';
import type { Product } from '@/types';

function WishlistContent() {
  const { wishlist, removeFromWishlist, addToCart, showToast } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sizes, setSizes] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (wishlist.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const productIds = wishlist.map((item) => item.productId);
      const fetched = await getProductsByIds(productIds);
      setProducts(fetched);
      setLoading(false);
    };

    fetchWishlistProducts();
  }, [wishlist]);

  const handleAddToCart = (product: Product) => {
    // A product with a single size needs no choice.
    const options = getAvailableSizes(product);
    const size = options.length === 1 ? options[0] : sizes[String(product.id)];
    if (!size) {
      showToast(options.length ? 'Please choose a size first' : 'This item has no sizes available', 'error');
      return;
    }
    addToCart({
      productId: product.id,
      size,
      quantity: 1,
      price: product.price,
    });
    showToast('Added to cart', 'success');
  };

  const handleRemove = (productId: string | number) => {
    removeFromWishlist(productId);
    showToast('Removed from wishlist', 'info');
  };

  if (loading) {
    return (
      <div className="w-full pt-[72px] min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">Loading wishlist...</p>
      </div>
    );
  }

  return (
    <div className="w-full pt-[72px] min-h-screen bg-white">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <h1 className="font-display text-4xl uppercase mb-2" style={{ letterSpacing: '0.04em' }}>
              My Wishlist
            </h1>
            <p className="text-gray-500">Save your favorite pieces and move them into cart anytime.</p>
          </div>
          <Link href="/shop" className="btn btn-outline-dark w-full sm:w-auto">
            Continue shopping
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-gray-300 rounded-xl">
            <p className="text-xl text-gray-600 mb-4">No items in your wishlist.</p>
            <Link href="/shop" className="btn btn-primary">
              Browse clothes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="group border border-gray-200 rounded-3xl overflow-hidden transition-shadow hover:shadow-lg">
                <Link href={`/product/${product.id}`} className="block relative aspect-[3/4] overflow-hidden bg-gray-100">
                  <img
                    src={product.image_url || product.imgs?.[0] || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80'}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </Link>
                <div className="p-5 bg-white">
                  <p className="text-xs uppercase tracking-[0.25em] text-accent mb-2">{product.category}</p>
                  <h2 className="font-bold text-lg mb-2">{product.name}</h2>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{product.desc || 'A premium fashion piece for your wardrobe.'}</p>
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-bold">₹{product.price.toLocaleString('en-IN')}</span>
                    {product.discount && <span className="text-xs font-bold text-danger">{product.discount}% OFF</span>}
                  </div>
                  <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={`Size for ${product.name}`}>
                    {getAvailableSizes(product).map((size) => {
                      const soldOut = product.size_stock?.find((item) => item.size === size)?.stock === 0;
                      const chosen = sizes[String(product.id)] === size || getAvailableSizes(product).length === 1;
                      return (
                        <button
                          key={size}
                          type="button"
                          disabled={soldOut}
                          aria-pressed={chosen}
                          onClick={() => setSizes((current) => ({ ...current, [String(product.id)]: size }))}
                          className={`min-w-10 rounded-lg border px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through ${
                            chosen ? 'border-black bg-black text-white' : 'border-gray-300'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid gap-3">
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="btn btn-primary w-full"
                    >
                      Add to cart
                    </button>
                    <button
                      onClick={() => handleRemove(product.id)}
                      className="btn btn-outline-dark w-full"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WishlistPage() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) return <div className="w-full h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <RedirectToSignIn />;

  return <WishlistContent />;
}
