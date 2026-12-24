'use client';

import ProductCard from '@/components/ProductCard';
import HeroCanvas from '@/components/HeroCanvas';
import Card3D from '@/components/Card3D';
import CategoryCollageCard from '@/components/CategoryCollageCard';
import SkeletonSection from '@/components/SkeletonSection';
import Newsletter from '@/components/Newsletter';
import { getRandomProducts } from '@/lib/products';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { Product } from '@/types';
import { API_BASE_URL } from '@/lib/api.config';
import { useCategoryCollages } from '@/hooks/useCategoryCollages';

export default function Home() {
  const router = useRouter();
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeCampaign, setActiveCampaign] = useState<any>(null);
  const [campaignProducts, setCampaignProducts] = useState<Product[]>([]);
  const [timer, setTimer] = useState({ h: '08', m: '24', s: '00' });
  const { collections, loading: collagesLoading } = useCategoryCollages();

  useEffect(() => {
    const fetchProducts = async () => {
      // Comes back newest first; "trending" is what sells most.
      const products = await getRandomProducts(100);
      const bestSelling = [...products].sort((a: any, b: any) => Number(b.sold_count || 0) - Number(a.sold_count || 0));
      setTrendingProducts(bestSelling.slice(0, 4));
      setNewArrivals(products.slice(0, 6));
      setLoadingProducts(false);
    };

    fetchProducts();

    const fetchCampaign = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/campaigns?active=true`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (!res.ok) return;
        const data = await res.json();
        const campaigns = Array.isArray(data) ? data : data?.campaigns || [];
        setActiveCampaign(campaigns.length > 0 ? campaigns[0] : null);
      } catch (err) {
        console.error('Failed to fetch campaign', err);
      }
    };

    fetchCampaign();
  }, []);

  useEffect(() => {
    if (!activeCampaign) {
      setCampaignProducts([]);
      return;
    }

    const resolvedProducts = Array.isArray(activeCampaign.products)
      ? activeCampaign.products
      : Array.isArray(activeCampaign.product_ids) && activeCampaign.product_ids.length > 0
        ? []
        : [];

    setCampaignProducts(resolvedProducts as Product[]);
  }, [activeCampaign]);

  useEffect(() => {
    const interval = setInterval(() => {
      const endTime = activeCampaign?.end_date ? new Date(activeCampaign.end_date).getTime() : Date.now() + (8 * 3600 + 24 * 60) * 1000;
      const diff = Math.max(0, endTime - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimer({
        h: String(h).padStart(2, '0'),
        m: String(m).padStart(2, '0'),
        s: String(s).padStart(2, '0'),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeCampaign]);

  const formattedTimer = useMemo(() => {
    if (!activeCampaign?.end_date) return `${timer.h}:${timer.m}:${timer.s}`;
    const endDate = new Date(activeCampaign.end_date).getTime();
    const diff = Math.max(0, endDate - Date.now());
    if (diff <= 0) return '00:00:00';
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [activeCampaign, timer]);

  const campaignTitle = activeCampaign?.title || activeCampaign?.name || 'Limited Time Drop';
  const campaignHeadline = activeCampaign?.headline || activeCampaign?.title || 'Limited Time Drop';
  const campaignOffer = activeCampaign?.offer_text || (activeCampaign?.discount_percent ? `UP TO ${activeCampaign.discount_percent}% OFF` : 'Limited Time Drop');
  const campaignSubtitle = activeCampaign?.subtitle || activeCampaign?.description || 'Exclusive discounts on our most coveted pieces. The shadows don’t last forever.';
  const campaignButtonText = activeCampaign?.button_text || 'Grab The Deal';
  const campaignButtonLink = activeCampaign?.button_link || '/shop';
  const bannerImage = activeCampaign?.banner_image || null;
  const showCampaignProducts = activeCampaign && campaignProducts.length > 0;
  const campaignExpired = activeCampaign?.end_date ? new Date(activeCampaign.end_date).getTime() <= Date.now() : false;
  const timerSegments = formattedTimer.split(':');

  return (
    <div className="w-full">
      {/* HERO */}
      <section className="relative min-h-[85vh] sm:min-h-screen flex items-center justify-center overflow-hidden bg-black pt-[72px]">
        <HeroCanvas />
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <p className="text-xs font-bold uppercase text-accent mb-5 animate-fadeUp" style={{ letterSpacing: '0.35em' }}>
            New Drop — SS 2027
          </p>
          <h1 className="font-display uppercase text-white leading-tight animate-fadeUp" style={{ 
            animationDelay: '0.15s', 
            letterSpacing: '0.06em',
            fontSize: 'clamp(3.5rem, 12vw, 10rem)'
          }}>
            SHDW<span className="text-accent">MEN</span>
          </h1>
          <p className="text-lg sm:text-xl font-light uppercase text-white/70 mt-5 animate-fadeUp" style={{ animationDelay: '0.3s', letterSpacing: '0.25em' }}>
            Wear Your Identity
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10 animate-fadeUp" style={{ animationDelay: '0.45s' }}>
            <button
              onClick={() => router.push('/shop')}
              className="btn btn-primary btn-lg w-full sm:w-auto"
            >
              Shop Collection
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
            <button
              onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn btn-outline btn-lg w-full sm:w-auto"
            >
              Explore
            </button>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 text-white/30 text-xs sm:text-sm uppercase animate-fadeIn" style={{ animationDelay: '0.8s', letterSpacing: '0.2em' }}>
          <span>Scroll</span>
          <div className="w-0.5 h-8 sm:h-12 bg-gradient-to-b from-accent to-transparent animate-scrollLine"></div>
        </div>
      </section>

      {/* TICKER */}
      <div className="bg-accent py-2.5 overflow-hidden">
        <div className="inline-block whitespace-nowrap animate-ticker text-xs font-bold uppercase text-black" style={{ letterSpacing: '0.2em' }}>
          New Collection 2027 &nbsp;★&nbsp; Free Shipping Over ₹1,999 &nbsp;★&nbsp; Limited Drop &nbsp;★&nbsp; Wear Your Identity &nbsp;★&nbsp; Shadow Culture &nbsp;★&nbsp; New Collection 2027 &nbsp;★&nbsp; Free Shipping Over ₹1,999 &nbsp;★&nbsp; Limited Drop &nbsp;★&nbsp; Wear Your Identity &nbsp;★&nbsp; Shadow Culture &nbsp;★&nbsp;
        </div>
      </div>

      {/* CATEGORIES */}
      <section className="section" id="categories">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">Shop By Category</p>
              <h2 className="section-title">Find Your Style</h2>
              <div className="divider"></div>
            </div>
            <button
              onClick={() => router.push('/shop')}
              className="btn btn-outline-dark btn-sm"
            >
              View All
            </button>
          </div>
          {collagesLoading ? (
            <SkeletonSection variant="collage" count={4} />
          ) : collections.length > 0 ? (
            // The biggest collection gets the large tile. The grid fills any gaps left by other counts.
            <div className="grid grid-flow-dense auto-rows-[200px] grid-cols-2 gap-3 sm:auto-rows-[260px] lg:auto-rows-[300px] lg:grid-cols-4 lg:gap-4">
              {[...collections]
                .filter((collection) => collection.collageImages?.some(Boolean))
                .sort((x, y) => y.productCount - x.productCount)
                .map((collection, i) => (
                  <CategoryCollageCard
                    key={collection.title}
                    layout={i === 0 ? 'hero' : i === 1 ? 'wide' : 'small'}
                    title={collection.title}
                    productCount={collection.productCount}
                    collageImages={collection.collageImages}
                    onClick={() => router.push(`/shop?collection=${encodeURIComponent(collection.title)}`)}
                  />
                ))}
            </div>
          ) : (
            <div className="text-gray-600 py-12">No categories available.</div>
          )}
        </div>
      </section>

      {/* TRENDING */}
      <section className="section bg-gray-100 overflow-hidden">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">Most Wanted</p>
              <h2 className="section-title">Trending Now</h2>
              <div className="divider"></div>
            </div>
            <button
              onClick={() => router.push('/shop')}
              className="btn btn-outline-dark btn-sm"
            >
              See All
            </button>
          </div>
          {loadingProducts ? (
            <SkeletonSection count={4} className="mb-10" />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
              {trendingProducts.map((product) => (
                <Card3D key={product.id} className="h-full">
                  <ProductCard product={product} />
                </Card3D>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PROMO */}
      {activeCampaign && (
      <section className="py-20 px-10">
        <div className="container">
          <div className="rounded-lg bg-black overflow-hidden relative min-h-80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 p-8 sm:p-12"
            style={{
              backgroundImage: bannerImage
                ? `linear-gradient(180deg, rgba(0,0,0,0.86), rgba(0,0,0,0.72)), url(${bannerImage})`
                : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-black/60" />
            <div className="relative z-10 w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase text-accent mb-3" style={{ letterSpacing: '0.35em' }}>
                  {campaignHeadline}
                </p>
                <h2 className="font-display text-4xl md:text-5xl text-white uppercase leading-tight mb-4" style={{ letterSpacing: '0.04em' }}>
                  {campaignOffer}
                </h2>
                <p className="text-base text-white/70 mt-4 max-w-sm leading-relaxed">
                  {campaignSubtitle}
                </p>
                <div className={activeCampaign.end_date ? "grid grid-cols-3 gap-4 mt-8 mb-8 max-w-sm" : "hidden"}>
                  {['Hours', 'Minutes', 'Seconds'].map((label, index) => (
                    <div key={label}>
                      <div className="font-display text-3xl md:text-5xl text-white" style={{ letterSpacing: '0.04em' }}>
                        {timerSegments[index] || '00'}
                      </div>
                      <div className="text-xs font-bold uppercase text-gray-300 mt-1" style={{ letterSpacing: '0.2em' }}>
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => router.push(campaignButtonLink)}
                  className={`btn btn-primary btn-lg ${activeCampaign.end_date ? '' : 'mt-8'}`}
                  disabled={campaignExpired}
                >
                  {campaignExpired ? 'Campaign Ended' : campaignButtonText}
                </button>
              </div>

              {(showCampaignProducts || campaignExpired) && (
              <div className="flex-1 relative">
                {showCampaignProducts ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 relative z-10">
                    {campaignProducts.map((p) => (
                      <div key={p.id} className="bg-black/70 p-2 rounded border border-white/10">
                        <ProductCard product={p} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="relative z-10 rounded-3xl border border-white/10 bg-white/5 p-10 text-center text-gray-300">
                    This drop has ended. Browse the collection for current offers.
                  </div>
                )}
              </div>
              )}
            </div>
          </div>
        </div>
      </section>

      )}

      {/* NEW ARRIVALS */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">Fresh Drops</p>
              <h2 className="section-title">New Arrivals</h2>
              <div className="divider"></div>
            </div>
            <button
              onClick={() => router.push('/shop')}
              className="btn btn-outline-dark btn-sm"
            >
              View All
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 sm:px-1">
            {!loadingProducts && newArrivals.length === 0 ? (
              <p className="text-gray-600 py-8">
                No products to show right now.{' '}
                <button onClick={() => window.location.reload()} className="underline font-semibold">Try again</button>
              </p>
            ) : loadingProducts ? (
              <SkeletonSection count={6} className="min-w-full" />
            ) : (
              newArrivals.map((product) => (
                <div key={product.id} className="min-w-[240px] flex-shrink-0">
                  <Card3D>
                    <ProductCard product={product} />
                  </Card3D>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* PROMISE */}
      <section className="bg-black py-20 px-10">
        <div className="container">
          <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: 'M12 3l2.4 5 5.6.7-4.1 3.8 1.1 5.5L12 15.3 7 18l1.1-5.5L4 8.7 9.6 8z', title: 'PREMIUM FABRIC', desc: 'Curated materials that define edge and comfort' },
              { icon: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z', title: 'FREE SHIPPING', desc: 'On all orders above ₹1,999 across India' },
              { icon: 'M4 10a8 8 0 0114-4l2 2M20 4v4h-4M20 14a8 8 0 01-14 4l-2-2M4 20v-4h4', title: '7-DAY RETURNS', desc: 'Return unworn items within 7 days of delivery' },
              { icon: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3M12 14.5v2', title: 'SECURE PAYMENT', desc: '256-bit encrypted checkout experience' },
            ].map((item, i) => (
              <div key={i}>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto mb-4 h-9 w-9 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d={item.icon} />
                </svg>
                <h3 className="font-display text-xl text-white uppercase mb-2" style={{ letterSpacing: '0.05em' }}>
                  {item.title}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-gray-100 py-20 px-10 text-center">
        <p className="text-xs font-bold uppercase text-accent mb-2" style={{ letterSpacing: '0.3em' }}>
          Stay Connected
        </p>
        <h2 className="font-display text-4xl uppercase mb-3" style={{ letterSpacing: '0.04em' }}>
          Join The Shadow Crew
        </h2>
        <p className="text-base text-gray-600 mb-8">
          Get first access to drops, exclusive deals, and style inspiration.
        </p>
        <Newsletter />
      </section>
    </div>
  );
}
