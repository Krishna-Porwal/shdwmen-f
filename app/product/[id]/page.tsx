'use client';

import Image from 'next/image';
import { getProductById, getRelatedProducts, getAvailableSizes } from '@/lib/products';
import { useStore } from '@/store';
import ProductCard from '@/components/ProductCard';
import Card3D from '@/components/Card3D';
import AccordionItem from '@/components/AccordionItem';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import type { Product } from '@/types';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = Array.isArray(params.id) ? params.id[0] : params.id || '';
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const { addToCart, showToast, addToWishlist, removeFromWishlist } = useStore();
  const isWishlisted = useStore((state) => state.wishlist.some((w) => w.productId === productId));
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState(0);

  const availableSizes = product ? getAvailableSizes(product) : [];

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const p = await getProductById(productId);
      setProduct(p);
      // no local wishlist state required; store selector keeps count accurate
      setLoading(false);
    };
    fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (availableSizes.length > 0 && !selectedSize) {
      setSelectedSize(availableSizes[0]);
    }
  }, [availableSizes, selectedSize]);

  useEffect(() => {
    const fetchRelated = async () => {
      if (!product) return;
      const related = await getRelatedProducts(product.category, product.id, 4);
      setRelatedProducts(related);
    };
    fetchRelated();
  }, [product]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">Product not found</p>
      </div>
    );
  }

  const handleAddToCart = () => {
    const sizeToUse = selectedSize || availableSizes[0];
    if (!sizeToUse) {
      showToast('Please select a size', 'error');
      return;
    }
    addToCart({
      productId: product.id,
      size: sizeToUse,
      quantity,
      price: product.price,
    });
    showToast('Added to cart', 'success');
  };

  const handleWishlist = () => {
    if (isWishlisted) {
      removeFromWishlist(product.id);
      showToast('Removed from wishlist', 'info');
    } else {
      addToWishlist(product.id);
      showToast('Added to wishlist', 'success');
    }
  };

  return (
    <div className="w-full pt-[72px]">
      {/* DETAIL LAYOUT */}
      <div className="max-w-7xl mx-auto py-8 lg:py-12 px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 gap-8 lg:gap-12 lg:grid-cols-2 md:grid-cols-1 md:gap-8">
          {/* GALLERY */}
          <div className="order-2 md:order-1">
            <div className="aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 mb-4 relative group max-w-sm mx-auto md:max-w-none">
              <Image
                src={(product.imgs?.[mainImage] || product.image_url || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80')}
                alt={product.name}
                fill
                className="object-cover w-full h-full group-hover:scale-106 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 500px"
              />
              <div className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                🔍 Hover to zoom
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {(product.imgs || []).map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setMainImage(idx)}
                  className={`w-16 h-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                    mainImage === idx ? 'border-black' : 'border-transparent'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} ${idx}`}
                    width={70}
                    height={90}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* INFO */}
          <div className="order-1 md:order-2">
            <p className="text-xs font-bold uppercase text-accent" style={{ letterSpacing: '0.25em' }}>
              {product.brand}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-4xl uppercase leading-tight my-2" style={{ letterSpacing: '0.03em' }}>
              {product.name}
            </h1>
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={`text-lg ${
                      i < Math.floor(product.rating ?? 0) ? 'text-accent' : 'text-gray-200'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-sm font-bold">{product.rating ?? 0}</span>
              <span className="text-sm text-gray-400">({product.reviews} reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-2 flex-wrap">
              <span className="text-2xl sm:text-3xl font-bold">₹{product.price.toLocaleString('en-IN')}</span>
              {product.oldPrice && (
                <>
                  <span className="text-lg sm:text-xl text-gray-400 line-through">
                    ₹{product.oldPrice.toLocaleString('en-IN')}
                  </span>
                  {product.discount && (
                    <span className="text-xs font-bold px-2 py-1 bg-accent text-black rounded">
                      {product.discount}% OFF
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="text-xs font-bold text-success">✓ In Stock — Ships in 2–3 days</p>

            <div className="border-t border-gray-200 my-6"></div>

            {/* SIZE */}
            <div className="mb-6">
              <p className="text-xs sm:text-sm font-bold uppercase mb-3" style={{ letterSpacing: '0.1em' }}>Size</p>
              <div className="flex gap-2 flex-wrap">
              {availableSizes.length > 0 ? (
                availableSizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg border-2 font-bold text-xs sm:text-sm flex items-center justify-center transition-all ${
                      selectedSize === size
                        ? 'bg-black text-white border-black'
                        : 'border-gray-200 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))
              ) : (
                <p className="text-sm text-gray-500">No size data available for this product.</p>
              )}
            </div>
            </div>

            {/* QUANTITY */}
            <div className="mb-6">
              <p className="text-xs sm:text-sm font-bold uppercase mb-3" style={{ letterSpacing: '0.1em' }}>Quantity</p>
              <div className="flex items-center border border-gray-200 rounded-base w-fit overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 sm:w-11 h-9 sm:h-11 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-sm sm:text-base"
                >
                  −
                </button>
                <span className="w-10 sm:w-12 h-9 sm:h-11 flex items-center justify-center font-bold text-xs sm:text-sm border-l border-r border-gray-200">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-9 sm:w-11 h-9 sm:h-11 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-sm sm:text-base"
                >
                  +
                </button>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="flex flex-col gap-2 sm:gap-3 mb-6">
              <button onClick={handleAddToCart} className="btn btn-primary w-full justify-center py-3 sm:py-4 text-xs sm:text-sm">
                Add to Cart
              </button>
              <button
                onClick={() => {
                  const sizeToUse = selectedSize || availableSizes[0];
                  if (!sizeToUse) {
                    showToast('Please select a size', 'error');
                    return;
                  }
                  addToCart({
                    productId: product.id,
                    size: sizeToUse,
                    quantity,
                    price: product.price,
                  });
                  showToast('Added to cart', 'success');
                  setTimeout(() => router.push('/checkout'), 500);
                }}
                className="btn btn-outline-dark w-full justify-center py-3 sm:py-4 text-xs sm:text-sm"
              >
                Buy Now
              </button>
            </div>

            <div className="flex gap-3 sm:gap-6 mb-6 flex-wrap">
              <button
                onClick={handleWishlist}
                className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 hover:text-black transition-all"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                Add to Wishlist
              </button>
              <button className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 hover:text-black transition-all">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                Share
              </button>
            </div>

            <div className="border-t border-gray-200 py-6">
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{product.desc}</p>
              <ul className="mt-4 space-y-2">
                {(product.features ?? []).map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="w-1 h-1 rounded-full bg-accent flex-shrink-0"></span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* ACCORDION */}
            <div className="mt-6">
              <AccordionItem
                title="Shipping & Returns"
                content="Free shipping on orders above ₹999. Standard delivery 2–5 business days. Easy 30-day returns for unworn items."
              />
              <AccordionItem
                title="Size & Fit"
                content={`Model is 6'1" and wears size M. Oversized fit — size down for a regular look. Chest 38–40" for size M.`}
              />
              <AccordionItem
                title="Care Instructions"
                content="Machine wash cold on gentle cycle. Do not bleach. Tumble dry low or air dry. Wash inside out to preserve print."
              />
            </div>
          </div>
        </div>
      </div>

      {/* RELATED */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16 border-t border-gray-200">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase text-accent mb-2" style={{ letterSpacing: '0.3em' }}>
            You Might Also Like
          </p>
          <h2 className="font-display text-3xl sm:text-4xl uppercase" style={{ letterSpacing: '0.04em' }}>
            Related Products
          </h2>
          <div className="w-10 h-0.5 bg-accent mt-3"></div>
        </div>
        <div className="grid grid-cols-4 gap-4 sm:gap-6 md:grid-cols-3 sm:grid-cols-2 xs:grid-cols-1">
          {relatedProducts.map((p) => (
            <Card3D key={p.id}>
              <ProductCard product={p} />
            </Card3D>
          ))}
        </div>
      </div>
    </div>
  );
}
