'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api.config';

export default function MerchantProfile() {
  const { merchant, isLoggedIn, updateProfile } = useMerchantStore();
  const router = useRouter();
  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    email: '',
    phone: '',
    address: '',
    description: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant-login');
      return;
    }

    if (merchant) {
      setFormData({
        shopName: merchant.shopName,
        ownerName: merchant.ownerName,
        email: merchant.email,
        phone: merchant.phone || '',
        address: merchant.address || '',
        description: merchant.description || '',
      });
    }
  }, [isLoggedIn, merchant, router]);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('merchant_token')}`,
  });

  // The saved profile on the server wins over this browser's copy.
  useEffect(() => {
    if (!isLoggedIn) return;
    fetch(`${API_BASE_URL}/merchant/profile`, { headers: authHeaders() })
      .then((response) => (response.ok ? response.json() : null))
      .then((saved) => {
        if (!saved) return;
        updateProfile({
          shopName: saved.shopName || '',
          ownerName: saved.ownerName || '',
          phone: saved.phone || '',
          address: saved.address || '',
          description: saved.description || '',
        });
      })
      .catch((error) => console.error('Failed to load profile', error));
  }, [isLoggedIn, updateProfile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const response = await fetch(`${API_BASE_URL}/merchant/profile`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(formData),
    }).catch(() => null);
    if (!response?.ok) {
      const data = await response?.json().catch(() => ({}));
      window.alert(data?.error || 'Could not save the profile');
      return;
    }
    updateProfile(formData);
    localStorage.setItem('merchant', JSON.stringify({ ...merchant, ...formData }));
    setSuccessMessage('Profile updated successfully!');
    setTimeout(() => {
      setSuccessMessage('');
      setIsEditing(false);
    }, 2000);
  };

  if (!merchant) return null;

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
          Shop Settings
        </h1>
        <p className="text-gray-400">Manage your merchant profile</p>
      </div>

      <div className="max-w-2xl bg-gray-900 border border-gray-800 rounded-lg p-8">
        {successMessage && (
          <div className="mb-6 p-4 bg-green-900/20 border border-green-500/50 text-green-400 rounded">
            {successMessage}
          </div>
        )}

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Shop Name</label>
              <input
                type="text"
                name="shopName"
                value={formData.shopName}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Owner Name</label>
              <input
                type="text"
                name="ownerName"
                value={formData.ownerName}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                disabled
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-gray-500 placeholder-gray-500 focus:outline-none cursor-not-allowed opacity-50"
              />
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="+91-9999999999"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Shop Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="Your shop address"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Shop Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="Tell customers about your shop"
              rows={4}
            />
          </div>

          <div className="flex gap-4 pt-4">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="flex-1 px-6 py-3 bg-accent text-black font-semibold hover:bg-accent/90 transition-colors"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 px-6 py-3 border border-gray-700 text-white hover:border-accent transition-colors"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full px-6 py-3 border border-accent text-accent hover:bg-accent/10 transition-colors"
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Account Security */}
      <div className="max-w-2xl bg-gray-900 border border-gray-800 rounded-lg p-8 mt-8">
        <h2 className="text-2xl font-bold text-white mb-3">Account Security</h2>
        <p className="text-gray-400 text-sm">
          To change the merchant password, run <code>npm run set-merchant-password</code> on the server and restart it.
          This signs out every device.
        </p>
      </div>
    </div>
  );
}
