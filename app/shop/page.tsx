'use client';

import ProductCard from '@/components/ProductCard';
import Card3D from '@/components/Card3D';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Product } from '@/types';
import SkeletonSection from '@/components/SkeletonSection';

function ShopContent() {
  const filterCategories = [
    'All',
    'T-Shirts',
    'Oversized T-Shirts',
    'Shirts',
    'Polo Shirts',
    'Hoodies',
    'Sweatshirts',
    'Jackets',
    'Jeans',
    'Cargo Pants',
    'Trousers',
    'Shorts',
    'Co-ords',
  ];
  const fitOptions = ['Oversized', 'Regular', 'Slim', 'Relaxed', 'Boxy'];
  const fabricOptions = ['Cotton', 'Heavy GSM Cotton', 'Terry', 'Linen', 'Denim', 'Polyester Blend'];
  const sizeOptions = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  const colorOptions = ['Black', 'White', 'Grey', 'Blue', 'Brown', 'Green', 'Beige', 'Red'];
  const availabilityOptions = ['In Stock', 'Out of Stock'];
  const discountOptions = ['10%', '20%', '30%', '40%', '50%'];
  const sortOptions = [
    { value: 'newest', label: 'Newest' },
    { value: 'trending', label: 'Trending' },
    { value: 'best-seller', label: 'Best Selling' },
    { value: 'highest-rated', label: 'Highest Rated' },
    { value: 'price-low', label: 'Price Low to High' },
    { value: 'price-high', label: 'Price High to Low' },
  ];

  const categoryIcons: Record<string, string> = {
    'T-Shirts': '👕',
    'Oversized T-Shirts': '👕',
    'Shirts': '👔',
    'Polo Shirts': '🧥',
    'Hoodies': '🧥',
    'Sweatshirts': '👕',
    'Jackets': '🧥',
    'Jeans': '👖',
    'Cargo Pants': '🩳',
    'Trousers': '👖',
    'Shorts': '🩳',
    'Co-ords': '🧳',
  };

  const DEFAULT_PRICE_RANGE: [number, number] = [499, 1999];

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>(DEFAULT_PRICE_RANGE);
  const [priceBounds, setPriceBounds] = useState<[number, number]>(DEFAULT_PRICE_RANGE);
  const [selectedFits, setSelectedFits] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedAvailability, setSelectedAvailability] = useState<string[]>([]);
  const [selectedDiscounts, setSelectedDiscounts] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortPanelOpen, setSortPanelOpen] = useState(false);
  const [sectionOpen, setSectionOpen] = useState<Record<string, boolean>>({
    categories: true,
    price: true,
    size: true,
    color: true,
    fit: true,
    fabric: true,
    availability: true,
    discount: true,
  });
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

  useEffect(() => {
    if (!products.length) return;

    const prices = products
      .map((product) => product.price)
      .filter((price): price is number => typeof price === 'number');

    if (!prices.length) return;

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    setPriceBounds([minPrice, maxPrice]);
    setPriceRange((current) => {
      if (current[0] === DEFAULT_PRICE_RANGE[0] && current[1] === DEFAULT_PRICE_RANGE[1]) {
        return [minPrice, maxPrice];
      }
      return [
        Math.max(current[0], minPrice),
        Math.min(current[1], maxPrice),
      ];
    });
  }, [products]);

  const getProductText = (product: Product) => {
    return [
      product.category,
      product.description,
      ...(product.tags ?? []),
      ...(product.colors ?? []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
  };

  const getProductSizes = (product: Product) => {
    const sizesFromStock = product.size_stock?.map((item) => item.size) ?? [];
    return [...new Set([...(product.sizes ?? []), ...sizesFromStock])].map((size) => size.toUpperCase());
  };

  const getProductDiscountValue = (product: Product) => {
    if (typeof product.discount === 'number') return product.discount;
    if (product.oldPrice && product.oldPrice > product.price) {
      return Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
    }
    return 0;
  };

  const isProductInStock = (product: Product) => {
    const stockValue = product.stock ?? product.size_stock?.reduce((sum, item) => sum + (item.stock ?? 0), 0) ?? 0;
    return product.status !== 'out_of_stock' && stockValue > 0;
  };

  // Filter and sort products
  const isPriceFilterActive = priceRange[0] > priceBounds[0] || priceRange[1] < priceBounds[1];

  useEffect(() => {
    const filtered = products.filter((product) => {
      // Always filter out products without valid images
      if (!product.image_url || !product.image_url.trim()) {
        return false;
      }

      if (isPriceFilterActive) {
        if (product.price < priceRange[0] || product.price > priceRange[1]) {
          return false;
        }
      }

      const productText = getProductText(product);
      if (selectedFits.length > 0 && !selectedFits.some((fit) => productText.includes(fit.toLowerCase()))) {
        return false;
      }

      if (selectedFabrics.length > 0 && !selectedFabrics.some((fabric) => productText.includes(fabric.toLowerCase()))) {
        return false;
      }

      if (selectedSizes.length > 0) {
        const productSizes = getProductSizes(product);
        if (!selectedSizes.some((filterSize) => productSizes.includes(filterSize))) {
          return false;
        }
      }

      if (selectedColors.length > 0) {
        const availableColors = (product.colors ?? []).map((color) => color.toLowerCase());
        if (!selectedColors.some((color) => availableColors.includes(color.toLowerCase()))) {
          return false;
        }
      }

      if (selectedAvailability.length > 0) {
        const inStock = isProductInStock(product);
        if (selectedAvailability.includes('In Stock') && !inStock) {
          return false;
        }
        if (selectedAvailability.includes('Out of Stock') && inStock) {
          return false;
        }
      }

      if (selectedDiscounts.length > 0) {
        const discountValue = getProductDiscountValue(product);
        if (!selectedDiscounts.some((discount) => discountValue >= Number(discount.replace('%', '')))) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'newest') {
      sorted.sort((a, b) =>
        new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime()
      );
    } else if (sortBy === 'price-low') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'highest-rated') {
      sorted.sort((a, b) =>
        (b.avg_rating ?? b.rating ?? 0) - (a.avg_rating ?? a.rating ?? 0)
      );
    } else if (sortBy === 'best-seller') {
      sorted.sort((a, b) =>
        (b.review_count ?? b.reviews ?? 0) - (a.review_count ?? a.reviews ?? 0)
      );
    } else if (sortBy === 'trending') {
      sorted.sort((a, b) =>
        Number(!!b.is_sponsored) - Number(!!a.is_sponsored)
      );
    }

    setFilteredProducts(sorted);
  }, [products, priceRange, selectedFits, selectedFabrics, selectedSizes, selectedColors, selectedAvailability, selectedDiscounts, sortBy]);

  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const currentProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const activeFilterCount = [
    selectedCategory !== 'all' ? 1 : 0,
    searchQuery ? 1 : 0,
    selectedFits.length,
    selectedFabrics.length,
    selectedSizes.length,
    selectedColors.length,
    selectedAvailability.length,
    selectedDiscounts.length,
    isPriceFilterActive ? 1 : 0,
  ].reduce((count, value) => count + value, 0);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedFits([]);
    setSelectedFabrics([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedAvailability([]);
    setSelectedDiscounts([]);
    setPriceRange(DEFAULT_PRICE_RANGE);
    setSortBy('featured');
  };

  const applyFilters = () => {
    setDrawerOpen(false);
    setSortPanelOpen(false);
  };

  const toggleSection = (section: string) => {
    setSectionOpen((current) => ({
      ...current,
      [section]: !current[section],
    }));
  };

  const filterPanel = (mobile = false) => {
    const rangeSpan = Math.max(priceBounds[1] - priceBounds[0], 1);
    const minPercent = ((priceRange[0] - priceBounds[0]) / rangeSpan) * 100;
    const maxPercent = ((priceRange[1] - priceBounds[0]) / rangeSpan) * 100;

    const colorStyles: Record<string, string> = {
      Black: 'bg-black',
      White: 'bg-white border border-gray-300',
      Grey: 'bg-gray-400',
      Blue: 'bg-[#2f6cc2]',
      Brown: 'bg-[#7c4a30]',
      Green: 'bg-[#2f6c3a]',
      Beige: 'bg-[#d6c9b0]',
      Red: 'bg-[#b43030]',
    };

    return (
      <div className={`bg-white border border-gray-200 ${mobile ? 'rounded-t-[2rem] rounded-bl-[2rem]' : 'rounded-[1.5rem]'} shadow-[0_24px_80px_rgba(15,23,42,0.08)] ${mobile ? 'h-full' : ''}`}>
        <div className={`flex items-center justify-between ${mobile ? 'px-5 pt-6 pb-5' : 'px-6 pt-6 pb-5'}`}>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-gray-500">Filters</p>
            <h2 className="mt-2 text-xl font-semibold text-gray-900">Shop Preferences</h2>
            {mobile && (
              <p className="mt-1 text-xs text-gray-500">{activeFilterCount} active filter{activeFilterCount !== 1 ? 's' : ''}</p>
            )}
          </div>
          {mobile ? (
            <button onClick={() => setDrawerOpen(false)} className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-600 hover:text-black">
              Close
            </button>
          ) : (
            <button onClick={clearFilters} className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold uppercase text-gray-700 transition hover:border-black hover:text-black">
              Clear all
            </button>
          )}
        </div>

        <div className="divide-y divide-gray-200 px-6 pb-6 space-y-6">
          <section className="pt-6">
            <button
              onClick={() => toggleSection('categories')}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Categories</p>
                <p className="mt-1 text-xs text-gray-500">Shop signature silhouettes</p>
              </div>
              <span className={`text-2xl transition-transform ${sectionOpen.categories ? 'rotate-180' : 'rotate-0'}`}>
                ▼
              </span>
            </button>
            {sectionOpen.categories && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                {filterCategories.map((category) => {
                  const isActive = selectedCategory === (category === 'All' ? 'all' : category);
                  return (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category === 'All' ? 'all' : category)}
                      className={`group rounded-[1.25rem] border px-4 py-4 text-left transition ${
                        isActive ? 'border-black bg-black text-white shadow-sm' : 'border-gray-200 bg-white text-gray-700 hover:border-black hover:text-black'
                      }`}
                    >
                      <span className="block text-xl leading-none">{categoryIcons[category] ?? '🛍️'}</span>
                      <span className="mt-3 block text-[0.77rem] font-semibold uppercase tracking-[0.18em]">{category}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="pt-6">
            <button
              onClick={() => toggleSection('price')}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Price</p>
                <p className="mt-1 text-xs text-gray-500">Fine-tune your budget</p>
              </div>
              <span className={`text-2xl transition-transform ${sectionOpen.price ? 'rotate-180' : 'rotate-0'}`}>
                ▼
              </span>
            </button>
            {sectionOpen.price && (
              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between text-sm uppercase tracking-[0.15em] text-gray-500">
                  <span>Minimum</span>
                  <span>Maximum</span>
                </div>
                <div className="relative h-3 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="absolute inset-y-0 rounded-full bg-black transition-all duration-300 z-10"
                    style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
                  />
                  <div
                    className="absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full border-4 border-white bg-black shadow-lg pointer-events-none z-20"
                    style={{ left: `calc(${minPercent}% - 0.875rem)` }}
                  />
                  <div
                    className="absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full border-4 border-white bg-black shadow-lg pointer-events-none z-20"
                    style={{ left: `calc(${maxPercent}% - 0.875rem)` }}
                  />
                </div>
                <div className="relative">
                  <input
                    type="range"
                    min={priceBounds[0]}
                    max={priceBounds[1]}
                    value={priceRange[0]}
                    step={1}
                    onChange={(e) => {
                      const minValue = Math.min(Number(e.target.value), priceRange[1] - 50);
                      setPriceRange([minValue, priceRange[1]]);
                    }}
                    className="absolute inset-x-0 top-0 h-8 w-full appearance-none bg-transparent"
                    style={{ WebkitAppearance: 'none', appearance: 'none' }}
                  />
                  <input
                    type="range"
                    min={priceBounds[0]}
                    max={priceBounds[1]}
                    value={priceRange[1]}
                    step={1}
                    onChange={(e) => {
                      const maxValue = Math.max(Number(e.target.value), priceRange[0] + 50);
                      setPriceRange([priceRange[0], maxValue]);
                    }}
                    className="absolute inset-x-0 top-0 h-8 w-full appearance-none bg-transparent"
                    style={{ WebkitAppearance: 'none', appearance: 'none' }}
                  />
                </div>
                <div className="flex items-center justify-between text-sm font-semibold text-gray-900">
                  <span>₹{priceRange[0].toLocaleString('en-IN')}</span>
                  <span>₹{priceRange[1].toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}
          </section>

          <section className="pt-6">
            <button
              onClick={() => toggleSection('size')}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Size</p>
                <p className="mt-1 text-xs text-gray-500">Premium fit chips</p>
              </div>
              <span className={`text-2xl transition-transform ${sectionOpen.size ? 'rotate-180' : 'rotate-0'}`}>
                ▼
              </span>
            </button>
            {sectionOpen.size && (
              <div className="mt-4 flex flex-wrap gap-3">
                {sizeOptions.map((option) => {
                  const isActive = selectedSizes.includes(option);
                  return (
                    <button
                      key={option}
                      onClick={() => setSelectedSizes((current) =>
                        current.includes(option)
                          ? current.filter((value) => value !== option)
                          : [...current, option]
                      )}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold uppercase tracking-[0.15em] transition ${
                        isActive ? 'border-black bg-black text-white shadow-sm' : 'border-gray-200 bg-white text-gray-700 hover:border-black hover:text-black'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="pt-6">
            <button
              onClick={() => toggleSection('color')}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Color</p>
                <p className="mt-1 text-xs text-gray-500">Select your signature shade</p>
              </div>
              <span className={`text-2xl transition-transform ${sectionOpen.color ? 'rotate-180' : 'rotate-0'}`}>
                ▼
              </span>
            </button>
            {sectionOpen.color && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {colorOptions.map((option) => {
                  const isActive = selectedColors.includes(option);
                  return (
                    <button
                      key={option}
                      onClick={() => setSelectedColors((current) =>
                        current.includes(option)
                          ? current.filter((value) => value !== option)
                          : [...current, option]
                      )}
                      className={`relative flex h-11 w-11 items-center justify-center rounded-full border transition ${
                        isActive ? 'border-black shadow-lg' : 'border-gray-200 hover:border-black'
                      }`}
                    >
                      <span className={`block h-6 w-6 rounded-full ${colorStyles[option] ?? 'bg-gray-400'}`} />
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="pt-6">
            <button
              onClick={() => toggleSection('fit')}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Fit</p>
                <p className="mt-1 text-xs text-gray-500">From relaxed to slim</p>
              </div>
              <span className={`text-2xl transition-transform ${sectionOpen.fit ? 'rotate-180' : 'rotate-0'}`}>
                ▼
              </span>
            </button>
            {sectionOpen.fit && (
              <div className="mt-4 flex flex-wrap gap-2">
                {fitOptions.map((option) => {
                  const isActive = selectedFits.includes(option);
                  return (
                    <button
                      key={option}
                      onClick={() => setSelectedFits((current) =>
                        current.includes(option)
                          ? current.filter((value) => value !== option)
                          : [...current, option]
                      )}
                      className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition ${
                        isActive ? 'bg-black text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="pt-6">
            <button
              onClick={() => toggleSection('fabric')}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Fabric</p>
                <p className="mt-1 text-xs text-gray-500">Material matters</p>
              </div>
              <span className={`text-2xl transition-transform ${sectionOpen.fabric ? 'rotate-180' : 'rotate-0'}`}>
                ▼
              </span>
            </button>
            {sectionOpen.fabric && (
              <div className="mt-4 flex flex-wrap gap-2">
                {fabricOptions.map((option) => {
                  const isActive = selectedFabrics.includes(option);
                  return (
                    <button
                      key={option}
                      onClick={() => setSelectedFabrics((current) =>
                        current.includes(option)
                          ? current.filter((value) => value !== option)
                          : [...current, option]
                      )}
                      className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition ${
                        isActive ? 'bg-black text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="pt-6">
            <button
              onClick={() => toggleSection('availability')}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Availability</p>
                <p className="mt-1 text-xs text-gray-500">Ready to ship</p>
              </div>
              <span className={`text-2xl transition-transform ${sectionOpen.availability ? 'rotate-180' : 'rotate-0'}`}>
                ▼
              </span>
            </button>
            {sectionOpen.availability && (
              <div className="mt-4 flex flex-wrap gap-2">
                {availabilityOptions.map((option) => {
                  const isActive = selectedAvailability.includes(option);
                  return (
                    <button
                      key={option}
                      onClick={() => setSelectedAvailability((current) =>
                        current.includes(option)
                          ? current.filter((value) => value !== option)
                          : [...current, option]
                      )}
                      className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition ${
                        isActive ? 'bg-black text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="pt-6">
            <button
              onClick={() => toggleSection('discount')}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Discount</p>
                <p className="mt-1 text-xs text-gray-500">Save on select styles</p>
              </div>
              <span className={`text-2xl transition-transform ${sectionOpen.discount ? 'rotate-180' : 'rotate-0'}`}>
                ▼
              </span>
            </button>
            {sectionOpen.discount && (
              <div className="mt-4 flex flex-wrap gap-2">
                {discountOptions.map((option) => {
                  const isActive = selectedDiscounts.includes(option);
                  return (
                    <button
                      key={option}
                      onClick={() => setSelectedDiscounts((current) =>
                        current.includes(option)
                          ? current.filter((value) => value !== option)
                          : [...current, option]
                      )}
                      className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition ${
                        isActive ? 'bg-black text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="pt-6 pb-6">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Sort</div>
            <div className="mt-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-full border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-900 shadow-sm focus:border-black focus:outline-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </section>
        </div>

        {mobile ? (
          <div className="sticky bottom-0 left-0 right-0 z-10 border-t border-gray-200 bg-white px-6 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                onClick={applyFilters}
                className="w-full rounded-full bg-black px-4 py-3 text-sm font-semibold uppercase text-white transition hover:bg-gray-900"
              >
                Apply Filters
              </button>
              <button
                onClick={clearFilters}
                className="w-full rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-semibold uppercase text-gray-700 transition hover:border-black hover:text-black"
              >
                Clear Filters
              </button>
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedCategory, priceRange, selectedFits, selectedFabrics, selectedSizes, selectedColors, selectedAvailability, selectedDiscounts, sortBy]);

  useEffect(() => {
    if (currentPage > pageCount) {
      setCurrentPage(pageCount);
    }
  }, [currentPage, pageCount]);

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
        <div className="md:hidden sticky top-20 z-30 mb-4 bg-white/95 backdrop-blur-md border-b border-gray-200 pb-4">
          <div className="flex items-center gap-3 px-0">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <line x1="17" y1="17" x2="22" y2="22" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-full text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <button
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2 px-4 py-3 bg-black text-white rounded-full text-sm font-bold uppercase shadow-sm transition hover:bg-gray-900"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
              Filters
            </button>
            <button
              onClick={() => setSortPanelOpen((current) => !current)}
              className="flex items-center gap-2 px-4 py-3 border border-gray-200 rounded-full bg-white text-sm font-bold uppercase text-gray-900 shadow-sm transition hover:border-black"
            >
              Sort
            </button>
          </div>
          {activeFilterCount > 0 && (
            <p className="mt-3 text-xs text-gray-600 px-0">
              {activeFilterCount} active filter{activeFilterCount > 1 ? 's' : ''}
            </p>
          )}
        </div>

        {sortPanelOpen && (
          <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={() => setSortPanelOpen(false)} />
            <div className="relative mx-auto w-full max-w-3xl rounded-t-[2rem] bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-900">Sort By</p>
                  <p className="text-xs text-gray-500">Choose a premium sort style</p>
                </div>
                <button onClick={() => setSortPanelOpen(false)} className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 hover:text-black">
                  Close
                </button>
              </div>
              <div className="grid gap-3">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value);
                      setSortPanelOpen(false);
                    }}
                    className={`w-full rounded-full px-4 py-4 text-left text-sm font-semibold uppercase transition ${
                      sortBy === option.value ? 'bg-black text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-10 md:grid-cols-[280px_1fr] lg:grid-cols-[320px_1fr]">
          <aside className="hidden md:block bg-white border border-gray-200 rounded-[1.5rem] p-6 shadow-[0_24px_80px_rgba(15,23,42,0.06)] h-fit md:sticky md:top-24">
            {filterPanel()}
          </aside>

          {drawerOpen && (
            <div className="fixed inset-0 z-40 md:hidden">
              <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
              <div className="absolute right-0 top-0 h-full w-full max-w-[92vw] rounded-tl-[2rem] bg-white p-6 shadow-2xl overflow-y-auto">
                {filterPanel(true)}
              </div>
            </div>
          )}

          {/* MAIN CONTENT */}
          <main>
            {activeFilterCount > 0 && (
              <div className="mb-6 flex flex-wrap items-center gap-3 rounded-[1.5rem] border border-gray-200 bg-white px-4 py-3 shadow-sm">
                {searchQuery ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    Search: {searchQuery}
                    <button type="button" onClick={() => setSearchQuery('')} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ) : null}
                {selectedCategory !== 'all' ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    {selectedCategory}
                    <button type="button" onClick={() => setSelectedCategory('all')} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ) : null}
                {isPriceFilterActive ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    ₹{priceRange[0].toLocaleString('en-IN')}-{priceRange[1].toLocaleString('en-IN')}
                    <button type="button" onClick={() => setPriceRange(DEFAULT_PRICE_RANGE)} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ) : null}
                {selectedSizes.map((size) => (
                  <span key={size} className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    {size}
                    <button type="button" onClick={() => setSelectedSizes((current) => current.filter((value) => value !== size))} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ))}
                {selectedColors.map((color) => (
                  <span key={color} className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    {color}
                    <button type="button" onClick={() => setSelectedColors((current) => current.filter((value) => value !== color))} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ))}
                {selectedFits.map((fit) => (
                  <span key={fit} className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    {fit}
                    <button type="button" onClick={() => setSelectedFits((current) => current.filter((value) => value !== fit))} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ))}
                {selectedFabrics.map((fabric) => (
                  <span key={fabric} className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    {fabric}
                    <button type="button" onClick={() => setSelectedFabrics((current) => current.filter((value) => value !== fabric))} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ))}
                {selectedAvailability.map((status) => (
                  <span key={status} className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    {status}
                    <button type="button" onClick={() => setSelectedAvailability((current) => current.filter((value) => value !== status))} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ))}
                {selectedDiscounts.map((discount) => (
                  <span key={discount} className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold uppercase text-gray-700">
                    {discount}
                    <button type="button" onClick={() => setSelectedDiscounts((current) => current.filter((value) => value !== discount))} className="text-gray-500 hover:text-black">✕</button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ml-auto rounded-full border border-gray-300 bg-white px-4 py-2 text-xs font-semibold uppercase text-gray-700 transition hover:border-black hover:text-black"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* HEADER */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8 pb-6 border-b">
              <p className="text-sm text-gray-600">
                Showing <span className="font-bold">{filteredProducts.length}</span> products
              </p>
              <div className="hidden md:flex items-center gap-4">
                <label className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Sort by</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-full border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-900 shadow-sm focus:border-black focus:outline-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="pb-10">
                <SkeletonSection count={12} />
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
            {!loading && currentProducts.length > 0 && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
                  {currentProducts.map((product) => (
                    <Card3D key={product.id} className="h-full">
                      <ProductCard product={product} />
                    </Card3D>
                  ))}
                </div>

                {pageCount > 1 && (
                  <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-gray-600">
                      Page <span className="font-bold">{currentPage}</span> of <span className="font-bold">{pageCount}</span>
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        className="min-w-[110px] rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-black hover:text-black"
                        disabled={currentPage === 1}
                      >
                        Previous
                      </button>
                      {Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`min-w-[42px] rounded-full px-3 py-2 text-sm font-semibold transition ${
                            page === currentPage
                              ? 'bg-black text-white'
                              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}
                        className="min-w-[110px] rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-black hover:text-black"
                        disabled={currentPage === pageCount}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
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
