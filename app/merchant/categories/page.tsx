'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createCategory, deactivateCategory, getMerchantCategories } from '@/lib/api.config';
import { Category } from '@/types';

export default function MerchantCategories() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [topCategory, setTopCategory] = useState('Men');
  const [gender, setGender] = useState('Men');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getMerchantCategories();
        setCategories(Array.isArray(data) ? data : data?.categories || []);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    setLoading(true);
    try {
      const result = await createCategory({
        name: name.trim(),
        top_category: topCategory,
        gender,
      });
      const newCategory = Array.isArray(result) ? result[0] : result;
      setCategories((current) => [...current, newCategory]);
      setName('');
    } catch (err) {
      console.error('Failed to create category:', err);
      setError(err instanceof Error ? err.message : 'Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deactivateCategory(id);
      setCategories((current) => current.filter((category) => category.id !== id));
    } catch (err) {
      console.error('Failed to delete category:', err);
    }
  };

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">Categories</h1>
          <p className="text-gray-400">Manage custom merchant categories for your collections.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-gray-800 bg-gray-900 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Your Categories</h2>
            <div className="space-y-4">
              {categories.length === 0 ? (
                <p className="text-gray-400">No custom categories created yet.</p>
              ) : (
                categories.map((category) => (
                  <div key={category.id} className="flex flex-col gap-2 rounded-3xl border border-gray-800 bg-black/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-white">{category.name}</p>
                      <p className="text-sm text-gray-400">{category.top_category || 'Men'} • {category.gender || 'Men'}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(category.id)}
                      className="px-4 py-2 rounded-2xl border border-red-700 text-red-300 hover:bg-red-900/20 transition"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-gray-800 bg-gray-900 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Create Category</h2>
            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label className="text-sm text-gray-400">Category Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
                  placeholder="Streetwear"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <label className="block">
                  <span className="text-sm text-gray-400">Top Category</span>
                  <select
                    value={topCategory}
                    onChange={(e) => setTopCategory(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
                  >
                    <option value="Men">Men</option>
                    <option value="Boys">Boys</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm text-gray-400">Gender</span>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-gray-700 bg-black px-4 py-3 text-white focus:border-accent focus:outline-none"
                  >
                    <option value="Men">Men</option>
                    <option value="Boys">Boys</option>
                  </select>
                </label>
              </div>

              {error && <p className="text-danger text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-3xl bg-accent px-6 py-3 text-sm font-bold uppercase text-black transition hover:bg-accent/90 disabled:opacity-50"
              >
                {loading ? 'Saving…' : 'Save Category'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
