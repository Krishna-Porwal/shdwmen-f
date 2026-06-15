'use client';

import ProductCard from '@/components/ProductCard';
import Card3D from '@/components/Card3D';
import { PRODUCTS } from '@/lib/products';
import { useState, useEffect } from 'react';

export default function ShopPage() {
  const [filteredProducts, setFilteredProducts] = useState(PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState(5000);
  const [sortBy, setSortBy] = useState('featured');
  const [gridCols, setGridCols] = useState(4);
  const [showFilters, setShowFilters] = useState(false);

  const categories = ['all', 'tshirts', 'hoodies', 'jeans', 'jackets', 'accessories'];
  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const colors = [
    { name: 'black', hex: '#0a0a0a' },
    { name: 'white', hex: '#fafafa' },
    { name: 'gray', hex: '#888' },
    { name: 'olive', hex: '#6b6b3a' },
    { name: 'navy', hex: '#1a2035' },
  ];

  const handleFilter = () => {
    let filtered = PRODUCTS;

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    // Size filter
    if (selectedSize) {
      filtered = filtered.filter((p) => p.sizes.includes(selectedSize));
    }

    // Color filter
    if (selectedColors.length > 0) {
      filtered = filtered.filter((p) =>
        p.colors.some((c) => selectedColors.includes(c.toLowerCase()))
      );
    }

    // Price filter
    filtered = filtered.filter((p) => p.price <= priceRange);

    // Sort
    if (sortBy === 'newest') {
      filtered = filtered.reverse();
    } else if (sortBy === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => b.reviews - a.reviews);
    }

    setFilteredProducts(filtered);
  };

  useEffect(() => {
    handleFilter();
  }, [selectedCategory, selectedSize, selectedColors, priceRange, sortBy]);

  // Set responsive grid columns on mount and window resize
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
          {(selectedCategory !== 'all' || selectedSize || selectedColors.length > 0) && (
            <span className="text-xs bg-accent text-black px-3 py-1 rounded-full font-bold">
              {selectedCategory !== 'all' ? 1 : 0 + (selectedSize ? 1 : 0) + selectedColors.length} Active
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

            {/* Category */}
            <div className="mb-7">
              <p className="text-sm font-bold mb-3">Category</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase cursor-pointer transition-all border border-gray-200 ${
                      selectedCategory === cat
                        ? 'bg-black text-white border-black'
                        : 'hover:border-black'
                    }`}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="mb-7">
              <p className="text-sm font-bold mb-3">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      setSelectedSize(selectedSize === size ? null : size);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase cursor-pointer transition-all border border-gray-200 ${
                      selectedSize === size
                        ? 'bg-black text-white border-black'
                        : 'hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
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
                max="10000"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>

            {/* Color */}
            <div className="mb-7">
              <p className="text-sm font-bold mb-3">Color</p>
              <div className="flex flex-wrap gap-3">
                {colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => {
                      setSelectedColors(
                        selectedColors.includes(color.name)
                          ? selectedColors.filter((c) => c !== color.name)
                          : [...selectedColors, color.name]
                      );
                    }}
                    className={`w-7 h-7 rounded-full cursor-pointer border-2 transition-all outline-2 outline-offset-2 ${
                      selectedColors.includes(color.name)
                        ? 'outline-accent'
                        : 'border-transparent outline-transparent'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Clear */}
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedSize(null);
                setPriceRange(5000);
                setSelectedColors([]);
                setShowFilters(false);
              }}
              className="btn btn-outline-dark w-full text-xs"
            >
              Clear Filters
            </button>
          </aside>

          {/* MAIN */}
          <main>
            {/* HEADER */}
            <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Showing {filteredProducts.length} products</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-200 rounded-base outline-none text-xs sm:text-sm cursor-pointer focus:border-accent transition-all"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low → High</option>
                  <option value="price-high">Price: High → Low</option>
                  <option value="popular">Most Popular</option>
                </select>
                <div className="flex gap-1">
                  {[4, 3, 2].map((cols) => (
                    <button
                      key={cols}
                      onClick={() => setGridCols(cols)}
                      className={`w-7 sm:w-8 h-7 sm:h-8 rounded border border-gray-200 flex items-center justify-center transition-all text-xs sm:text-sm font-bold ${
                        gridCols === cols
                          ? 'border-black bg-black text-white'
                          : 'hover:border-black'
                      }`}
                    >
                      {cols}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* PRODUCTS GRID */}
            <div className={`grid gap-4 sm:gap-6`} style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}>
              {filteredProducts.map((product) => (
                <Card3D key={product.id}>
                  <ProductCard product={product} />
                </Card3D>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-20">
                <p className="text-xl text-gray-600">No products found</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
