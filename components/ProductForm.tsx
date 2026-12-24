'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { API_BASE_URL, getMerchantCategories } from '@/lib/api.config';
import ImageUpload from '@/components/ImageUpload';
import { useSession } from '@clerk/nextjs';

type CustomAttribute = {
  key: string;
  value: string;
};

export type ProductFormMode = 'create' | 'edit';

interface ProductFormProps {
  mode: ProductFormMode;
  productId?: string;
  initialValues?: {
    name?: string;
    brand?: string;
    categoryTop?: string;
    category?: string;
    subcategory?: string;
    price?: string;
    oldPrice?: string;
    desc?: string;
    stock?: string;
    estimatedDeliveryDays?: string;
    status?: string;
    isSponsored?: boolean;
    slug?: string;
    tags?: string;
    images?: string[];
    colors?: string[];
    sizeStock?: Array<{ size: string; stock: string }>;
    attributes?: Record<string, string>;
    customAttributes?: CustomAttribute[];
  };
  onSubmit?: (data: any) => Promise<void>;
  onCancel?: () => void;
}

const defaultCategoryOptions = [
  'Shirts',
  'T-Shirts',
  'Polo T-Shirts',
  'Hoodies',
  'Sweatshirts',
  'Jackets',
  'Jeans',
  'Cargo Pants',
  'Trousers',
  'Shorts',
  'Accessories',
];

const subcategoryMap: Record<string, string[]> = {
  Shirts: ['Oversized', 'Formal', 'Casual', 'Printed', 'Checked', 'Solid'],
  'T-Shirts': ['Crew Neck', 'V-Neck', 'Graphic', 'Plain', 'Long Sleeve'],
  'Polo T-Shirts': ['Classic', 'Slim Fit', 'Color Block', 'Striped', 'Performance'],
  Hoodies: ['Pullover', 'Zip-Up', 'Fleece', 'Oversized', 'Cropped'],
  Sweatshirts: ['Crewneck', 'Hoodie', 'Graphic', 'Plain', 'Oversized'],
  Jackets: ['Bomber', 'Denim', 'Leather', 'Windbreaker', 'Puffer'],
  Jeans: ['Skinny', 'Slim', 'Straight', 'Bootcut', 'Relaxed'],
  'Cargo Pants': ['Slim', 'Relaxed', 'Utility', 'Tech', 'Jogger'],
  Trousers: ['Chinos', 'Formal', 'Wide Leg', 'Tailored', 'Pleated'],
  Shorts: ['Denim', 'Cargo', 'Chino', 'Sport', 'Swim'],
  Accessories: ['Belts', 'Caps', 'Bags', 'Socks', 'Watches'],
};

const categoryAttributes: Record<string, string[]> = {
  Shirts: ['Collar', 'Sleeve', 'Fit', 'Fabric', 'Pattern'],
  'T-Shirts': ['Neckline', 'Sleeve', 'Fit', 'Fabric', 'Print'],
  'Polo T-Shirts': ['Collar', 'Fit', 'Fabric', 'Button Style', 'Pattern'],
  Hoodies: ['Fabric', 'Hood Type', 'Fit', 'Pocket Type', 'Closure'],
  Sweatshirts: ['Fabric', 'Fit', 'Pattern', 'Neckline', 'Sleeve'],
  Jackets: ['Material', 'Lining', 'Fit', 'Closure', 'Pockets'],
  Jeans: ['Waist', 'Length', 'Fit', 'Stretch', 'Rise', 'Denim Wash'],
  'Cargo Pants': ['Waist', 'Fit', 'Length', 'Pockets', 'Fabric'],
  Trousers: ['Fit', 'Waist', 'Length', 'Material', 'Pleat Style'],
  Shorts: ['Length', 'Waist', 'Fit', 'Fabric', 'Style'],
  Accessories: ['Material', 'Occasion', 'Style', 'Finish', 'Length'],
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const buildTagList = (
  name: string,
  brand: string,
  category: string,
  subcategory: string,
  rawAttributes: Record<string, string>,
  customAttributes: CustomAttribute[]
) => {
  const tags = new Set<string>();
  [name, brand, category, subcategory].forEach((value) => {
    value
      .split(/[,\s]+/)
      .filter(Boolean)
      .forEach((tag) => tags.add(tag.toLowerCase()));
  });

  Object.values(rawAttributes)
    .join(' ')
    .split(/[,\s]+/)
    .filter(Boolean)
    .forEach((tag) => tags.add(tag.toLowerCase()));

  customAttributes.forEach((attr) => {
    attr.key
      .split(/[,\s]+/)
      .filter(Boolean)
      .forEach((tag) => tags.add(tag.toLowerCase()));
    attr.value
      .split(/[,\s]+/)
      .filter(Boolean)
      .forEach((tag) => tags.add(tag.toLowerCase()));
  });

  return Array.from(tags).slice(0, 12).join(', ');
};

export default function ProductForm({
  mode,
  productId,
  initialValues = {},
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const { isLoggedIn } = useMerchantStore();
  const { session } = useSession();
  const router = useRouter();

  // State
  const [categoryOptions, setCategoryOptions] = useState<string[]>(defaultCategoryOptions);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [customSubcategories, setCustomSubcategories] = useState<string[]>([]);
  const [customSubcategoryInput, setCustomSubcategoryInput] = useState('');
  
  const [attributes, setAttributes] = useState<Record<string, string>>(() =>
    categoryAttributes[initialValues.category || 'Shirts'].reduce((acc, key) => {
      acc[key] = initialValues.attributes?.[key] || '';
      return acc;
    }, {} as Record<string, string>)
  );
  
  const [customAttributes, setCustomAttributes] = useState<CustomAttribute[]>(initialValues.customAttributes || []);
  const [colors, setColors] = useState<string[]>(initialValues.colors || ['Black', 'White', 'Navy']);
  const [colorInput, setColorInput] = useState('');
  const [tagsDirty, setTagsDirty] = useState(false);
  const [slugDirty, setSlugDirty] = useState(false);
  
  const [formData, setFormData] = useState({
    name: initialValues.name || '',
    brand: initialValues.brand || '',
    categoryTop: initialValues.categoryTop || 'Men',
    category: initialValues.category || 'Shirts',
    subcategory: initialValues.subcategory || 'Oversized',
    price: initialValues.price || '',
    oldPrice: initialValues.oldPrice || '',
    desc: initialValues.desc || '',
    stock: initialValues.stock || '10',
    estimatedDeliveryDays: initialValues.estimatedDeliveryDays || '3',
    status: initialValues.status || 'active',
    isSponsored: initialValues.isSponsored || false,
    slug: initialValues.slug || '',
    tags: initialValues.tags || '',
  });
  
  const [images, setImages] = useState<string[]>(initialValues.images || []);
  const [sizeStock, setSizeStock] = useState(initialValues.sizeStock || [{ size: 'S', stock: '10' }, { size: 'M', stock: '10' }]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Memoized computed values
  const activeSubcategoryOptions = useMemo(
    () => subcategoryMap[formData.category] || customSubcategories,
    [formData.category, customSubcategories]
  );

  const isCustomCategory = !subcategoryMap[formData.category];

  const activeAttributeKeys = useMemo(
    () => categoryAttributes[formData.category] || ['Material', 'Fit', 'Feature'],
    [formData.category]
  );

  const previewAttributes = useMemo(() => {
    const entries: Array<[string, string]> = [];
    activeAttributeKeys.forEach((key) => {
      const value = attributes[key] || '';
      if (value.trim()) entries.push([key, value]);
    });
    customAttributes.forEach((attr) => {
      if (attr.key.trim() && attr.value.trim()) {
        entries.push([attr.key.trim(), attr.value.trim()]);
      }
    });
    return entries;
  }, [activeAttributeKeys, attributes, customAttributes]);

  const discountPercent = useMemo(() => {
    const mrp = Number(formData.oldPrice);
    const price = Number(formData.price);
    if (!mrp || !price || price >= mrp) return 0;
    return Math.round(((mrp - price) / mrp) * 100);
  }, [formData.oldPrice, formData.price]);

  const previewSizes = useMemo(
    () => sizeStock.filter((item) => item.size.trim()).map((item) => item.size.trim()),
    [sizeStock]
  );

  // Effects
  // Categories made on the Categories page can be picked here.
  useEffect(() => {
    getMerchantCategories()
      .then((saved: any) => {
        const names: string[] = (Array.isArray(saved) ? saved : []).map((item: any) => item.name);
        setCategoryOptions((current) => Array.from(new Set([...current, ...names])));
      })
      .catch((err) => console.error('Failed to load categories', err));
  }, []);

  useEffect(() => {
    const keys = activeAttributeKeys;
    setAttributes((prev) => {
      const next: Record<string, string> = {};
      keys.forEach((key) => {
        next[key] = prev[key] ?? '';
      });
      return next;
    });
  }, [activeAttributeKeys]);

  useEffect(() => {
    if (!slugDirty) {
      const slugSource = formData.name || `${formData.category} ${formData.brand}`;
      setFormData((prev) => ({ ...prev, slug: slugify(slugSource) }));
    }
  }, [formData.name, formData.brand, formData.category, slugDirty]);

  useEffect(() => {
    if (!tagsDirty) {
      setFormData((prev) => ({
        ...prev,
        tags: buildTagList(
          prev.name,
          prev.brand,
          prev.category,
          prev.subcategory,
          attributes,
          customAttributes
        ),
      }));
    }
  }, [attributes, customAttributes, formData.brand, formData.category, formData.name, formData.subcategory, tagsDirty]);

  useEffect(() => {
    if (subcategoryMap[formData.category]) {
      setFormData((prev) => ({
        ...prev,
        subcategory: subcategoryMap[formData.category][0] || '',
      }));
    } else if (customSubcategories.length > 0) {
      setFormData((prev) => ({ ...prev, subcategory: customSubcategories[0] }));
    } else {
      setFormData((prev) => ({ ...prev, subcategory: '' }));
    }
  }, [formData.category, customSubcategories]);

  // Handlers
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;

    if (name === 'category') {
      const nextCategory = value;
      setFormData((prev) => ({
        ...prev,
        category: nextCategory,
        subcategory: subcategoryMap[nextCategory]?.[0] || '',
      }));
      return;
    }

    if (name === 'tags') {
      setTagsDirty(true);
    }

    if (name === 'slug') {
      setSlugDirty(true);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }, []);

  const handleImagesSelected = useCallback((selectedImages: string[]) => {
    setImages(selectedImages);
  }, []);

  const handleAttributeChange = useCallback((key: string, value: string) => {
    setAttributes((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleCustomAttributeChange = useCallback((index: number, field: 'key' | 'value', value: string) => {
    setCustomAttributes((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  }, []);

  const addCustomAttribute = useCallback(() => {
    setCustomAttributes((prev) => [...prev, { key: '', value: '' }]);
  }, []);

  const removeCustomAttribute = useCallback((index: number) => {
    setCustomAttributes((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const addSizeStockRow = useCallback(() => {
    setSizeStock((prev) => [...prev, { size: '', stock: '0' }]);
  }, []);

  const removeSizeStockRow = useCallback((index: number) => {
    setSizeStock((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const handleSizeStockChange = useCallback((index: number, field: 'size' | 'stock', value: string) => {
    setSizeStock((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  }, []);

  const addColor = useCallback(() => {
    const next = colorInput.trim();
    if (!next) return;
    if (colors.some((item) => item.toLowerCase() === next.toLowerCase())) {
      setColorInput('');
      return;
    }
    setColors((prev) => [...prev, next]);
    setColorInput('');
  }, [colorInput, colors]);

  const removeColor = useCallback((value: string) => {
    setColors((prev) => prev.filter((color) => color !== value));
  }, []);

  const handleAddCategory = useCallback(() => {
    const next = newCategoryName.trim();
    if (!next) {
      setError('Category name is required.');
      return;
    }
    if (categoryOptions.includes(next)) {
      setError('That category already exists.');
      return;
    }
    setCategoryOptions((prev) => [...prev, next]);
    setFormData((prev) => ({ ...prev, category: next, subcategory: '' }));
    setNewCategoryName('');
    setShowCategoryModal(false);
    setCustomSubcategories([]);
    setError('');
  }, [newCategoryName, categoryOptions]);

  const addCustomSubcategory = useCallback(() => {
    const next = customSubcategoryInput.trim();
    if (!next) {
      setError('Subcategory name is required.');
      return;
    }
    if (customSubcategories.includes(next)) {
      setError('That subcategory already exists.');
      return;
    }
    setCustomSubcategories((prev) => [...prev, next]);
    setFormData((prev) => ({ ...prev, subcategory: next }));
    setCustomSubcategoryInput('');
    setError('');
  }, [customSubcategoryInput, customSubcategories]);

  const validateForm = useCallback(() => {
    if (!formData.name.trim()) {
      return 'Product name cannot be empty.';
    }
    if (!formData.price || Number(formData.price) < 0) {
      return 'Price must be a valid positive number.';
    }
    if (formData.oldPrice && Number(formData.price) > Number(formData.oldPrice)) {
      return 'Selling price cannot exceed MRP.';
    }
    if (Number(formData.estimatedDeliveryDays) < 0) {
      return 'Delivery days cannot be negative.';
    }

    const normalizedSizes = sizeStock
      .map((item) => item.size.trim().toLowerCase())
      .filter(Boolean);
    const duplicateSizes = normalizedSizes.some(
      (size, index) => normalizedSizes.indexOf(size) !== index
    );
    if (duplicateSizes) {
      return 'Duplicate sizes are not allowed.';
    }

    const negativeStockRow = sizeStock.some((item) => Number(item.stock) < 0);
    if (negativeStockRow) {
      return 'Stock values cannot be negative.';
    }

    if (images.length === 0) {
      return 'Upload at least one product image.';
    }

    if (!formData.category.trim()) {
      return 'Category is required.';
    }

    return '';
  }, [formData, sizeStock, images]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    try {
      const clerkToken = await session?.getToken?.().catch(() => null);
      const merchantToken = typeof window !== 'undefined' ? localStorage.getItem('merchant_token') : null;
      const token = merchantToken || clerkToken || (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);
      if (!token) {
        setError('Authentication required. Please sign in again.');
        setIsLoading(false);
        return;
      }

      const sizeStockPayload = sizeStock
        .filter((item) => item.size.trim() !== '')
        .map((item) => ({
          size: item.size.trim(),
          stock: Math.max(0, Number(item.stock) || 0),
        }));

      const resolvedStock = sizeStockPayload.length > 0
        ? sizeStockPayload.reduce((sum, item) => sum + item.stock, 0)
        : Number(formData.stock) || 0;

      const attributesPayload: Record<string, string> = { ...attributes };
      customAttributes.forEach((attr) => {
        if (attr.key.trim()) {
          attributesPayload[attr.key.trim()] = attr.value.trim();
        }
      });

      const payload = {
        name: formData.name.trim(),
        brand: formData.brand.trim(),
        description: formData.desc.trim(),
        price: Number(formData.price),
        mrp: formData.oldPrice ? Number(formData.oldPrice) : undefined,
        category_top: formData.categoryTop,
        category: formData.category,
        subcategory: formData.subcategory,
        slug: formData.slug.trim() || undefined,
        attributes: attributesPayload,
        colors,
        sizes: sizeStockPayload.map((item) => item.size.trim()).filter(Boolean),
        tags: formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
        estimated_delivery_days: Number(formData.estimatedDeliveryDays) || 0,
        status: formData.status,
        is_sponsored: formData.isSponsored,
        image_url: images[0] || undefined,
        imgs: images,
        images: images.map((url) => ({ url })),
        size_stock: sizeStockPayload.length > 0 ? sizeStockPayload : undefined,
        stock: resolvedStock,
      };

      if (onSubmit) {
        await onSubmit(payload);
      } else {
        // Default behavior
        const endpoint = mode === 'create' ? `${API_BASE_URL}/products` : `${API_BASE_URL}/products/${productId}`;
        const method = mode === 'create' ? 'POST' : 'PUT';

        const response = await fetch(endpoint, {
          method,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          throw new Error(errorData?.error || `Failed to ${mode} product`);
        }

        await response.json();
        localStorage.removeItem('products_cache');
        router.push('/merchant/products');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : `Failed to ${mode} product. Please try again.`;
      setError(errorMsg);
    }

    setIsLoading(false);
  }, [formData, attributes, customAttributes, colors, sizeStock, images, mode, productId, onSubmit, session, router, validateForm]);

  if (!isLoggedIn) return null;

  const pageTitle = mode === 'create' ? 'Add New Product' : 'Edit Product';
  const pageDesc = mode === 'create' ? 'Create a scalable product listing from a premium merchant dashboard.' : 'Update product details';
  const submitButtonText = mode === 'create' ? 'Save Product' : 'Update Product';
  const submitButtonLoadingText = mode === 'create' ? 'Adding product…' : 'Updating product…';

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">{pageTitle}</h1>
        <p className="text-gray-400">{pageDesc}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_0.9fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-gray-800 bg-gray-900 p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-6">
                <div className="rounded-3xl border border-gray-800 bg-gray-950/40 p-5">
                  <p className="text-sm font-semibold text-white mb-3">Product Images</p>
                  <ImageUpload onImagesSelected={handleImagesSelected} maxImages={5} existingImages={images} />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                      placeholder="Premium cotton shirt"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Brand</label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                      placeholder="Brand name"
                    />
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Shop Segment *</label>
                    <select
                      name="categoryTop"
                      value={formData.categoryTop}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-accent transition-colors"
                      required
                    >
                      <option value="Men">Men</option>
                      <option value="Boys">Boys</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-accent transition-colors"
                      required
                    >
                      {categoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(true)}
                    className="inline-flex items-center justify-center rounded-3xl border border-accent bg-accent/10 px-5 py-3 text-sm font-semibold text-accent transition hover:bg-accent/20"
                  >
                    + Add New Category
                  </button>
                  <p className="text-sm text-gray-500">Your custom categories update instantly and become selectable.</p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Subcategory *</label>
                    {isCustomCategory ? (
                      <div className="space-y-3">
                        <div className="flex gap-3">
                          <input
                            type="text"
                            value={customSubcategoryInput}
                            onChange={(e) => setCustomSubcategoryInput(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                            placeholder="Add custom subcategory"
                          />
                          <button
                            type="button"
                            onClick={addCustomSubcategory}
                            className="rounded-3xl bg-accent px-4 py-3 text-sm font-semibold text-black hover:bg-accent/90 transition"
                          >
                            Add
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {customSubcategories.map((subcategory) => (
                            <button
                              key={subcategory}
                              type="button"
                              onClick={() => setFormData((prev) => ({ ...prev, subcategory }))}
                              className={`rounded-full border px-4 py-2 text-sm transition ${formData.subcategory === subcategory ? 'border-accent bg-accent/10 text-accent' : 'border-gray-700 text-white hover:border-accent'}`}
                            >
                              {subcategory}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <select
                        name="subcategory"
                        value={formData.subcategory}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-accent transition-colors"
                        required
                      >
                        {(activeSubcategoryOptions || []).map((subcategory) => (
                          <option key={subcategory} value={subcategory}>
                            {subcategory}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">SEO Slug</label>
                    <input
                      type="text"
                      name="slug"
                      value={formData.slug}
                      onChange={(e) => {
                        setSlugDirty(true);
                        setFormData((prev) => ({ ...prev, slug: e.target.value }));
                      }}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                      placeholder="product-name-category"
                    />
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Price (₹) *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                      placeholder="2999"
                      min="0"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Product Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-accent transition-colors"
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                      <option value="out_of_stock">Out of stock</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">MRP (₹)</label>
                    <input
                      type="number"
                      name="oldPrice"
                      value={formData.oldPrice}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                      placeholder="3999"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Estimated Delivery (days)</label>
                    <input
                      type="number"
                      name="estimatedDeliveryDays"
                      value={formData.estimatedDeliveryDays}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                      min="0"
                    />
                  </div>
                </div>

                <div className="rounded-3xl border border-gray-800 bg-black/30 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.24em] text-gray-400">Dynamic Attributes</p>
                      <p className="text-xs text-gray-500">Fields adjust to the selected category.</p>
                    </div>
                    <button
                      type="button"
                      onClick={addCustomAttribute}
                      className="rounded-2xl border border-accent px-4 py-2 text-sm font-semibold text-accent hover:bg-accent/10 transition"
                    >
                      + Add Custom Attribute
                    </button>
                  </div>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {activeAttributeKeys.map((key) => (
                      <div key={key}>
                        <label className="block text-sm text-gray-400 mb-2">{key}</label>
                        <input
                          value={attributes[key] || ''}
                          onChange={(e) => handleAttributeChange(key, e.target.value)}
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                          placeholder={`Enter ${key}`}
                        />
                      </div>
                    ))}
                  </div>

                  {customAttributes.length > 0 && (
                    <div className="mt-5 space-y-3">
                      {customAttributes.map((attr, index) => (
                        <div key={`${attr.key}-${index}`} className="grid gap-3 md:grid-cols-[1.2fr_1fr_auto]">
                          <input
                            value={attr.key}
                            onChange={(e) => handleCustomAttributeChange(index, 'key', e.target.value)}
                            placeholder="Attribute"
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                          />
                          <input
                            value={attr.value}
                            onChange={(e) => handleCustomAttributeChange(index, 'value', e.target.value)}
                            placeholder="Value"
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => removeCustomAttribute(index)}
                            className="rounded-2xl bg-red-700 px-4 py-3 text-sm font-semibold text-white hover:bg-red-600 transition"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Colors</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => removeColor(color)}
                          className="rounded-full border border-gray-700 bg-white/5 px-3 py-2 text-xs text-white transition hover:border-red-500"
                        >
                          {color} ×
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <input
                        type="text"
                        value={colorInput}
                        onChange={(e) => setColorInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addColor()}
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                        placeholder="Add a custom color"
                      />
                      <button
                        type="button"
                        onClick={addColor}
                        className="rounded-3xl bg-accent px-4 py-3 text-sm font-semibold text-black hover:bg-accent/90 transition"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Tags</label>
                    <input
                      type="text"
                      name="tags"
                      value={formData.tags}
                      onChange={(e) => {
                        setTagsDirty(true);
                        setFormData((prev) => ({ ...prev, tags: e.target.value }));
                      }}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                      placeholder="summer, cotton, bestseller"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Description</label>
                  <textarea
                    name="desc"
                    value={formData.desc}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors resize-none"
                    placeholder="Describe your product features and benefits"
                    rows={5}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">Size / Stock</p>
                    <button type="button" onClick={addSizeStockRow} className="text-sm font-semibold text-accent hover:text-accent/80">
                      + Add row
                    </button>
                  </div>
                  <div className="grid gap-3">
                    {sizeStock.map((item, index) => (
                      <div key={`${item.size}-${index}`} className="grid grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={item.size}
                          onChange={(e) => handleSizeStockChange(index, 'size', e.target.value)}
                          placeholder="Size"
                          className="px-3 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                        />
                        <input
                          type="number"
                          value={item.stock}
                          onChange={(e) => handleSizeStockChange(index, 'stock', e.target.value)}
                          min="0"
                          placeholder="Stock"
                          className="px-3 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                        />
                        <button
                          type="button"
                          onClick={() => removeSizeStockRow(index)}
                          className="rounded-2xl bg-red-700 px-4 py-3 text-sm font-semibold text-white hover:bg-red-600 transition"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-3xl border border-red-600/40 bg-red-900/20 p-4 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full lg:w-auto rounded-3xl bg-accent px-6 py-4 text-sm font-semibold text-black transition hover:bg-accent/90 disabled:opacity-50"
                >
                  {isLoading ? `${mode === 'create' ? 'Adding' : 'Updating'} product…` : submitButtonText}
                </button>
                <Link
                  href={onCancel ? '#' : '/merchant/products'}
                  onClick={(e) => {
                    if (onCancel) {
                      e.preventDefault();
                      onCancel();
                    }
                  }}
                  className="w-full lg:w-auto rounded-3xl border border-gray-700 px-6 py-4 text-sm text-white text-center hover:border-accent transition"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="lg:sticky lg:top-6 rounded-3xl border border-gray-800 bg-gray-900 p-6">
            <div className="mb-6 flex items-start gap-4">
              <div className="h-16 w-16 rounded-3xl bg-gray-800 p-4">
                {images[0] ? (
                  <img src={images[0]} alt="Preview" className="h-full w-full rounded-3xl object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-3xl bg-gray-950 text-xs text-gray-500">
                    Preview image
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Live Preview</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Customer product card</h2>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-400">{formData.category} / {formData.subcategory || 'General'}</p>
                <h3 className="mt-2 text-xl font-semibold text-white">{formData.name || 'Product title goes here'}</h3>
                <p className="text-sm text-gray-500">{formData.brand || 'Brand name'}</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-3xl font-bold text-white">₹{formData.price || '0'}</div>
                {formData.oldPrice && Number(formData.oldPrice) > Number(formData.price) ? (
                  <div className="space-y-1">
                    <div className="text-sm text-gray-400 line-through">₹{formData.oldPrice}</div>
                    <div className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase text-black">{discountPercent}% OFF</div>
                  </div>
                ) : null}
              </div>

              <div className="rounded-3xl bg-gray-950/70 p-4">
                <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Delivery</p>
                <p className="mt-2 text-sm text-white">{Number(formData.estimatedDeliveryDays) > 0 ? `${formData.estimatedDeliveryDays} days delivery` : 'Delivery time not set'}</p>
              </div>

              <div className="grid gap-3">
                {previewAttributes.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Attributes</p>
                    <div className="space-y-2 rounded-3xl border border-gray-800 bg-black/50 p-4">
                      {previewAttributes.map(([key, value]) => (
                        <div key={`${key}-${value}`} className="flex items-center justify-between text-sm text-white/90">
                          <span className="text-gray-400">{key}</span>
                          <span>{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Available Sizes</p>
                  <div className="flex flex-wrap gap-2">
                    {previewSizes.length > 0 ? (
                      previewSizes.map((size) => (
                        <span key={size} className="rounded-full border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white">
                          {size}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">Add sizes to show them here</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Available Colors</p>
                  <div className="flex flex-wrap gap-2">
                    {colors.length > 0 ? (
                      colors.map((color) => (
                        <span key={color} className="rounded-full border border-gray-700 bg-white/5 px-3 py-2 text-sm text-white">
                          {color}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">Add colors to show them here</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-gray-800 bg-white/5 p-4">
                <p className="text-sm font-semibold text-white">Description</p>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  {formData.desc || 'A crisp product description will appear here when you type it.'}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="lg:hidden sticky bottom-0 left-0 right-0 z-40 border-t border-gray-800 bg-gray-900/95 p-4 backdrop-blur">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => document.querySelector('form')?.requestSubmit()}
            disabled={isLoading}
            className="flex-1 rounded-3xl bg-accent px-4 py-3 text-sm font-semibold text-black hover:bg-accent/90 transition disabled:opacity-50"
          >
            {isLoading ? `${mode === 'create' ? 'Adding' : 'Updating'}...` : submitButtonText}
          </button>
          <Link
            href={onCancel ? '#' : '/merchant/products'}
            onClick={(e) => {
              if (onCancel) {
                e.preventDefault();
                onCancel();
              }
            }}
            className="flex-1 rounded-3xl border border-gray-700 px-4 py-3 text-sm text-white text-center hover:border-accent transition"
          >
            Cancel
          </Link>
        </div>
      </div>

      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6">
          <div className="w-full max-w-lg rounded-3xl border border-gray-800 bg-gray-900 p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-3">Add New Category</h2>
            <p className="text-sm text-gray-400 mb-6">Create a custom category that appears immediately in the dropdown.</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Category Name</label>
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
                  placeholder="e.g. Jeans, Ethnic Wear, Blazer"
                />
              </div>
            </div>
            {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="rounded-3xl border border-gray-700 px-5 py-3 text-sm font-semibold text-white hover:border-accent transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddCategory}
                className="rounded-3xl bg-accent px-5 py-3 text-sm font-semibold text-black hover:bg-accent/90 transition"
              >
                Save Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
