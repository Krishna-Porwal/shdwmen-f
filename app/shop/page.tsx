'use client';

import ProductCard from '@/components/ProductCard';
import Card3D from '@/components/Card3D';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Product } from '@/types';

function ShopContent() {
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [priceRange, setPriceRange] = useState(100000);
  const [sortBy, setSortBy] = useState('featured');
  const [gridCols, setGridCols] = useState(4);
  const [showFilters, setShowFilters] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch categories from backend (includes topCategories mapping)
  const { categories, topCategories } = useCategories();
  const searchParams = useSearchParams();

  // Listen to ?category and ?search query params on mount/param change
  useEffect(() => {
    try {
      const categoryParam = searchParams?.get('category');
      const searchParam = searchParams?.get('search');

      setSelectedCategory(categoryParam || 'all');
      setSearchQuery(searchParam || '');
    } catch (e) {
      // ignore
    }
  }, [searchParams]);

  // Debounce search input
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  // Fetch products from backend
  const { products, loading, error } = useProducts(
    selectedCategory !== 'all' ? selectedCategory : undefined,
    debouncedSearch,
    sortBy
  );

  // Filter and sort products
  useEffect(() => {
    let filtered = [...products];

    // Price filter
    filtered = filtered.filter((p) => p.price <= priceRange);

    // Sort
    if (sortBy === 'newest') {
      filtered = filtered.sort((a, b) => 
        new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime()
      );
    } else if (sortBy === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(filtered);
  }, [products, priceRange, sortBy]);


  // Set responsive grid columns
  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined') {
        const width = window.innerWidth;
        if (width < 640) {
          setGridCols(2);
        } else if (width < 1024) {
          setGridCols(3);
        } else {
          setGridCols(4);
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="w-full pt-[72px]">
      {/* HEADER */}
      <div className="bg-black py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-bold uppercase text-accent mb-2" style={{ letterSpacing: '0.3em' }}>
            SHDWMEN Collection
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase text-white" style={{ letterSpacing: '0.04em' }}>
            THE SHOP
          </h1>
          <p className="text-sm sm:text-base text-white/40 mt-2">Curated pieces for the modern shadow.</p>
        </div>
      </div>

      {/* SHOP LAYOUT */}
      <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-10">
        {/* Mobile Filter Toggle */}
        <div className="md:hidden mb-4 flex justify-between items-center">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-lg text-sm font-bold uppercase"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
            Filters
          </button>
          {(selectedCategory !== 'all' || searchQuery) && (
            <span className="text-xs bg-accent text-black px-3 py-1 rounded-full font-bold">
              {(selectedCategory !== 'all' ? 1 : 0) + (searchQuery ? 1 : 0)} Active
            </span>
          )}
        </div>

        <div className={`grid gap-10 ${showFilters ? 'grid-cols-[260px_1fr]' : 'grid-cols-1'} md:grid-cols-[260px_1fr]`}>
          {/* SIDEBAR - Collapsible on mobile */}
          <aside className={`${!showFilters && 'hidden'} md:block bg-white border border-gray-200 rounded-lg p-6 h-fit md:sticky md:top-24`}>
            <div className="flex justify-between items-center mb-6 md:hidden">
              <h3 className="text-sm font-bold uppercase" style={{ letterSpacing: '0.15em' }}>Filter</h3>
              <button onClick={() => setShowFilters(false)} className="text-xl">✕</button>
            </div>
            <h3 className="text-sm font-bold uppercase mb-6 hidden md:block" style={{ letterSpacing: '0.15em' }}>Filter</h3>

            {/* Search */}
            <div className="mb-7">
              <p className="text-sm font-bold mb-3">Search</p>
              <input
                type="text"
                placeholder="Product name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>

            {/* Category */}
              <div className="mb-7">
                <p className="text-sm font-bold mb-3">Category</p>
                <div className="flex flex-col gap-3">
                  {/* Top-level groups (Men / Boys) if available */}
                  {Object.keys(topCategories).length > 0 ? (
                    Object.keys(topCategories).map((top) => (
                      <div key={top} className="mb-2">
                        <div className="text-xs text-gray-500 font-semibold mb-2">{top}</div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setSelectedCategory('all')}
                            className={`px-3 py-1 text-xs rounded-lg ${selectedCategory === 'all' ? 'bg-black text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>
                            All
                          </button>
                          {topCategories[top].map((sub) => (
                            <button
                              key={sub}
                              onClick={() => setSelectedCategory(sub)}
                              className={`px-3 py-1 text-xs rounded-lg ${selectedCategory === sub ? 'bg-black text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>
                              {sub}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col gap-2">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase cursor-pointer transition-all text-left ${
                            selectedCategory === cat
                              ? 'bg-black text-white'
                              : 'bg-gray-100 hover:bg-gray-200'
                          }`}
                        >
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            {/* Price */}
            <div className="mb-7">
              <p className="text-sm font-bold mb-3">Price Range</p>
              <div className="flex justify-between text-xs text-gray-600 mb-2">
                <span>₹0</span>
                <span>₹{priceRange.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100000"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>

            {/* Sort */}
            <div>
              <p className="text-sm font-bold mb-3">Sort By</p>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="featured">Featured</option>
                <option value="trending">Trending</option>
                <option value="best-seller">Best Seller</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <main>
            {/* HEADER */}
            <div className="flex justify-between items-center mb-8 pb-6 border-b">
              <p className="text-sm text-gray-600">
                Showing <span className="font-bold">{filteredProducts.length}</span> products
              </p>
              <div className="hidden md:flex gap-3">
                <button className="p-2 bg-black text-white rounded">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex justify-center items-center h-96">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-accent border-t-black rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading products...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="text-center py-12">
                <p className="text-red-600 font-bold mb-2">Error loading products</p>
                <p className="text-gray-600 text-sm">{error}</p>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-600 font-bold mb-2">No products found</p>
                <p className="text-sm text-gray-500">Try adjusting your filters or search query</p>
              </div>
            )}

            {/* Products Grid */}
            {!loading && filteredProducts.length > 0 && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                gap: '2rem',
              }}>
                {filteredProducts.map((product) => (
                  <Card3D key={product.id}>
                    <ProductCard product={product} />
                  </Card3D>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-lg text-gray-600">Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
