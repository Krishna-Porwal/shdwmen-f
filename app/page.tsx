'use client';

import ProductCard from '@/components/ProductCard';
import HeroCanvas from '@/components/HeroCanvas';
import Card3D from '@/components/Card3D';
import { getRandomProducts } from '@/lib/products';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Product } from '@/types';
import { API_BASE_URL } from '@/lib/api.config';

export default function Home() {
  const router = useRouter();
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [saleProducts, setSaleProducts] = useState<Product[]>([]);
  const [timer, setTimer] = useState({ h: '08', m: '24', s: '00' });

  useEffect(() => {
    const fetchProducts = async () => {
      const products = await getRandomProducts(10);
      setTrendingProducts(products.slice(0, 4));
      setNewArrivals(products.slice(0, 6));
    };

    fetchProducts();

    // Fetch sale products (products tagged 'sale' and where oldPrice > price)
    const fetchSaleProducts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/products`);
        if (!res.ok) return;
        const data = await res.json();
        const all = Array.isArray(data) ? data : data?.products || [];
        const sales = all.filter((p: any) => Array.isArray(p.tags) && p.tags.includes('sale') && p.oldPrice && p.price && p.oldPrice > p.price);
        setSaleProducts(sales.slice(0, 6));
      } catch (err) {
        console.error('Failed to fetch sale products', err);
      }
    };

    fetchSaleProducts();

    const endTime = Date.now() + (8 * 3600 + 24 * 60) * 1000;
    const interval = setInterval(() => {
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
  }, []);

  return (
    <div className="w-full">
      {/* HERO */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black pt-[72px]">
        <HeroCanvas />
        <div className="relative z-10 text-center px-6">
          <p className="text-xs font-bold uppercase text-accent mb-6 animate-fadeUp" style={{ letterSpacing: '0.35em' }}>
            New Drop — SS 2025
          </p>
          <h1 className="font-display uppercase text-white leading-tight animate-fadeUp" style={{ 
            animationDelay: '0.15s', 
            letterSpacing: '0.06em',
            fontSize: 'clamp(4rem, 15vw, 13rem)'
          }}>
            SHDW<span className="text-accent">MEN</span>
          </h1>
          <p className="text-xl md:text-lg font-light uppercase text-white/50 mt-6 animate-fadeUp" style={{ animationDelay: '0.3s', letterSpacing: '0.25em' }}>
            Wear Your Identity
          </p>
          <div className="flex gap-4 justify-center mt-12 flex-wrap animate-fadeUp" style={{ animationDelay: '0.45s' }}>
            <button
              onClick={() => router.push('/shop')}
              className="btn btn-primary btn-lg"
            >
              Shop Collection
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
            <button
              onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn btn-outline btn-lg"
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
          New Collection 2025 &nbsp;★&nbsp; Free Shipping Over ₹999 &nbsp;★&nbsp; Limited Drop &nbsp;★&nbsp; Wear Your Identity &nbsp;★&nbsp; Shadow Culture &nbsp;★&nbsp; New Collection 2025 &nbsp;★&nbsp; Free Shipping Over ₹999 &nbsp;★&nbsp; Limited Drop &nbsp;★&nbsp; Wear Your Identity &nbsp;★&nbsp; Shadow Culture &nbsp;★&nbsp;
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
          <div className="categories-grid">
            {[
              { title: 'MENS FORMAL', count: '58 Products', bg: 'from-slate-900 to-blue-900', tag: 'formal' },
              { title: 'MENS CASUAL', count: '84 Products', bg: 'from-amber-900 to-amber-700', tag: 'casual' },
              { title: 'NEW IN', count: '36 Products', bg: 'from-green-900 to-green-700', tag: 'new' },
            ].map((cat, i) => (
              <Card3D key={i} intensity={14}>
                <div
                  onClick={() => router.push(`/shop?category=${cat.tag}`)}
                  className={`relative aspect-[3/4] rounded-lg overflow-hidden bg-gradient-to-br ${cat.bg} cursor-pointer group`}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/20 flex flex-col justify-end p-8">
                    <p className="text-xs font-bold uppercase text-accent mb-2" style={{ letterSpacing: '0.3em' }}>
                      {i === 2 ? 'Just Dropped' : 'Explore'}
                    </p>
                    <h3 className="font-display text-4xl text-white group-hover:-translate-y-1 transition-transform duration-300" style={{ letterSpacing: '0.06em' }}>
                      {cat.title}
                    </h3>
                    <p className="text-xs text-white/50 mt-1">{cat.count}</p>
                  </div>
                </div>
              </Card3D>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING */}
      <section className="section bg-gray-100">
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
          <div className="products-grid">
            {trendingProducts.map((product) => (
              <Card3D key={product.id}>
                <ProductCard product={product} />
              </Card3D>
            ))}
          </div>
        </div>
      </section>

      {/* PROMO */}
      <section className="py-20 px-10">
        <div className="container">
          <div className="rounded-lg bg-black overflow-hidden relative min-h-80 flex items-center p-14">
            <svg className="absolute inset-0 opacity-5" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M40 0L0 0 0 40" fill="none" stroke="white" strokeWidth="0.4" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#g)" />
            </svg>
            <div className="relative z-10 w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="flex-1">
                <p className="text-xs font-bold uppercase text-accent mb-3" style={{ letterSpacing: '0.35em' }}>
                  Limited Time Drop
                </p>
                <h2 className="font-display text-4xl md:text-5xl text-white uppercase leading-tight mb-4" style={{ letterSpacing: '0.04em' }}>
                  UP TO <span className="text-accent">50% OFF</span>
                </h2>
                <p className="text-base text-white/50 mt-4 max-w-sm leading-relaxed">
                  Exclusive discounts on our most coveted pieces. The shadows don't last forever.
                </p>
                <div className="flex gap-6 mt-8 mb-8 items-center">
                  {[{ num: timer.h, label: 'Hours' }, { num: timer.m, label: 'Minutes' }, { num: timer.s, label: 'Seconds' }].map((item, i) => (
                    <div key={i}>
                      <div className="font-display text-3xl md:text-5xl text-white" style={{ letterSpacing: '0.04em' }}>
                        {item.num}
                      </div>
                      <div className="text-xs font-bold uppercase text-gray-400 mt-1" style={{ letterSpacing: '0.2em' }}>
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={() => router.push('/shop')} className="btn btn-primary btn-lg">Grab The Deal</button>
              </div>

              <div className="flex-1">
                {saleProducts.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {saleProducts.map((p) => (
                      <div key={p.id} className="bg-gray-900 p-2 rounded">
                        <ProductCard product={p} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-400">No sale items available right now.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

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
          <div className="flex gap-5 overflow-x-auto pb-4">
            {newArrivals.map((product) => (
              <div key={product.id} className="min-w-56 flex-shrink-0">
              <Card3D>
                <ProductCard product={product} />
              </Card3D>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROMISE */}
      <section className="bg-black py-20 px-10">
        <div className="container">
          <div className="grid grid-cols-4 gap-8 text-center md:grid-cols-2 sm:grid-cols-1">
            {[
              { icon: '🌑', title: 'PREMIUM FABRIC', desc: 'Curated materials that define edge and comfort' },
              { icon: '🚀', title: 'FREE SHIPPING', desc: 'On all orders above ₹999 across India' },
              { icon: '🔄', title: 'EASY RETURNS', desc: '30-day hassle-free returns & exchanges' },
              { icon: '🔒', title: 'SECURE PAYMENT', desc: '256-bit encrypted checkout experience' },
            ].map((item, i) => (
              <div key={i}>
                <div className="text-4xl mb-3">{item.icon}</div>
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
        <form className="flex gap-3 max-w-md mx-auto flex-wrap">
          <input
            type="email"
            placeholder="your@email.com"
            className="flex-1 min-w-52 px-5 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
            required
          />
          <button type="submit" className="btn btn-primary">
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}
