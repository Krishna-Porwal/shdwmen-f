'use client';

import Image from 'next/image';
import { getProductById, getRelatedProducts, getAvailableSizes } from '@/lib/products';
import { useStore } from '@/store';
import ProductCard from '@/components/ProductCard';
import ReviewImageGallery from '@/components/ReviewImageGallery';
import Card3D from '@/components/Card3D';
import AccordionItem from '@/components/AccordionItem';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { API_BASE_URL } from '@/lib/api.config';
import type { Product, ProductReview } from '@/types';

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
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewSummary, setReviewSummary] = useState({ totalReviews: 0, averageRating: 0 });
  const [reviewsLoading, setReviewsLoading] = useState(false);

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
    const fetchReviews = async () => {
      if (!productId) return;
      setReviewsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/reviews/product/${encodeURIComponent(productId)}`);
        if (!response.ok) return;
        const data = await response.json();
        setReviews(data.reviews || []);
        setReviewSummary({ totalReviews: data.totalReviews || 0, averageRating: data.averageRating || 0 });
      } catch (error) {
        console.error('Failed to load reviews', error);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [productId]);

  useEffect(() => {
    const syncReviewMeta = (event: Event) => {
      const customEvent = event as CustomEvent<{ productId?: string | number; averageRating?: number; totalReviews?: number }>;
      if (String(customEvent.detail?.productId) !== String(productId)) return;
      const averageRating = Number(customEvent.detail?.averageRating || 0);
      const totalReviews = Number(customEvent.detail?.totalReviews || 0);
      setReviewSummary({ totalReviews, averageRating });
      setProduct((current) => current ? { ...current, avg_rating: averageRating, review_count: totalReviews } : current);
    };

    window.addEventListener('reviews:updated', syncReviewMeta as EventListener);
    return () => window.removeEventListener('reviews:updated', syncReviewMeta as EventListener);
  }, [productId]);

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

  const tags = product?.tags
    ? Array.isArray(product.tags)
      ? product.tags
      : String(product.tags).split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  const productAttributes = [
    ...(product.brand ? [{ label: 'Brand name', value: product.brand }] : []),
    ...(product.category ? [{ label: 'Category', value: product.category }] : []),
    ...(product.category_top ? [{ label: 'Shop segment', value: product.category_top }] : []),
    ...(product.subcategory ? [{ label: 'Subcategory', value: product.subcategory }] : []),
    ...(product.sizes?.length ? [{ label: 'Sizes', value: product.sizes.join(', ') }] : []),
    ...(product.colors?.length ? [{ label: 'Colors', value: product.colors.join(', ') }] : []),
    ...(typeof product.is_sponsored === 'boolean' ? [{ label: 'Sponsored', value: product.is_sponsored ? 'Yes' : 'No' }] : []),
    ...(typeof product.status === 'string' ? [{ label: 'Status', value: product.status.replace(/_/g, ' ') }] : []),
    ...(product.estimated_delivery_days ? [{ label: 'Shipping days', value: `${product.estimated_delivery_days} day${product.estimated_delivery_days === 1 ? '' : 's'}` }] : []),
    ...(product.size_stock?.length ? [{ label: 'Size stock', value: product.size_stock.map((item) => `${item.size}: ${item.stock}`).join(', ') }] : []),
    ...Object.entries(product.attributes || {}).map(([key, value]) => ({
      label: key.replace(/_/g, ' ').replace(/\b\w/g, (chr) => chr.toUpperCase()),
      value: String(value),
    })),
  ].filter((item) => item.value.trim());

  const mrp = product?.oldPrice ?? product?.mrp;
  const discountValue = typeof product?.discount === 'number'
    ? product.discount
    : mrp && product.price < mrp
      ? Math.round(((mrp - product.price) / mrp) * 100)
      : 0;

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
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* GALLERY */}
          <div className="order-2 lg:order-1">
            <div className="aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 mb-4 relative group w-full">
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
                      i < Math.floor(reviewSummary.averageRating || product.rating || 0) ? 'text-accent' : 'text-gray-200'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-sm font-bold">{(reviewSummary.averageRating || product.rating || 0).toFixed(1)}</span>
              <span className="text-sm text-gray-400">({reviewSummary.totalReviews || product.reviews || 0} reviews)</span>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-gray-100 px-3 py-1 text-xs uppercase tracking-[0.18em] text-gray-700">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {productAttributes.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 mb-4">
                {productAttributes.map((attribute) => (
                  <div key={attribute.label} className="rounded-3xl border border-gray-200 bg-gray-50 px-4 py-4 text-sm text-gray-700">
                    <div className="text-[0.7rem] uppercase tracking-[0.24em] text-gray-500">{attribute.label}?</div>
                    <div className="mt-2 font-semibold text-gray-900">{attribute.value}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-baseline gap-3 mb-2">
              <span className="text-2xl sm:text-3xl font-bold">₹{product.price.toLocaleString('en-IN')}</span>
              {mrp && (
                <>
                  <span className="text-lg sm:text-xl text-gray-400 line-through">
                    ₹{mrp.toLocaleString('en-IN')}
                  </span>
                  {discountValue > 0 && (
                    <span className="text-xs font-bold px-2 py-1 bg-accent text-black rounded">
                      {discountValue}% OFF
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="text-xs font-bold text-success">
              ✓ In Stock — Ships in {product.estimated_delivery_days ? `${product.estimated_delivery_days} day${product.estimated_delivery_days === 1 ? '' : 's'}` : '2–3 days'}
            </p>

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12 border-t border-gray-200">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-accent mb-2" style={{ letterSpacing: '0.3em' }}>Verified buyer reviews</p>
            <h2 className="font-display text-3xl sm:text-4xl uppercase" style={{ letterSpacing: '0.04em' }}>What customers say</h2>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
            <span className="font-semibold text-black">{reviewSummary.averageRating.toFixed(1)}</span> average • {reviewSummary.totalReviews} reviews
          </div>
        </div>

        {reviewsLoading ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[1, 2].map((placeholder) => (
              <div key={placeholder} className="rounded-3xl border border-gray-200 bg-gray-50 p-5">
                <div className="h-3 w-24 rounded bg-gray-200" />
                <div className="mt-3 h-3 w-40 rounded bg-gray-200" />
                <div className="mt-4 h-20 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : reviews.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-black">{review.userName || 'Anonymous Customer'}</p>
                    <p className="text-sm text-gray-500">{new Date(review.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-accent">{'★'.repeat(review.rating)}</div>
                    {review.isVerifiedPurchase ? (
                      <span className="mt-1 inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">✔ Verified Purchase</span>
                    ) : null}
                  </div>
                </div>
                {review.title ? <p className="mt-3 text-sm font-semibold text-gray-800">{review.title}</p> : null}
                <p className="mt-3 text-sm leading-6 text-gray-600">{review.comment}</p>
                <div className="mt-4 flex justify-start">
                  <button type="button" className="rounded-full border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-black hover:text-black">
                    Helpful
                  </button>
                </div>
                {review.reviewImages && review.reviewImages.length > 0 ? (
                  <div className="mt-4">
                    <ReviewImageGallery images={review.reviewImages} limit={4} />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-8 text-center text-sm text-gray-500">
            No reviews yet for this product. Be the first to share your experience.
          </div>
        )}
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
