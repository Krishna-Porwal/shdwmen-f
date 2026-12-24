'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMerchantStore } from '@/store';
import { API_BASE_URL } from '@/lib/api.config';

export default function MerchantLogin() {
  const router = useRouter();
  const { login } = useMerchantStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Text typed before the page is ready would be lost, so the form waits.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const isWindowAvailable = typeof window !== 'undefined';
  const apiBaseUrlOrigin = (() => {
    if (!isWindowAvailable) return null;
    try {
      return new URL(API_BASE_URL).origin;
    } catch {
      return null;
    }
  })();

  const isApiUrlInvalid = isWindowAvailable && apiBaseUrlOrigin === null;
  const isApiUrlMisconfigured = isWindowAvailable && apiBaseUrlOrigin === window.location.origin;
  const apiConfigurationWarning = isApiUrlInvalid
    ? 'NEXT_PUBLIC_API_URL must include a valid protocol and host, for example: http://localhost:5000/api'
    : isApiUrlMisconfigured
    ? 'NEXT_PUBLIC_API_URL is pointing to the frontend. Set it to your backend URL, for example: http://localhost:5000/api'
    : '';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (apiConfigurationWarning) {
      setError(apiConfigurationWarning);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/merchant/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Login failed');
        setLoading(false);
        return;
      }

      const data = await response.json();

      // Store token and merchant info
      localStorage.setItem('merchant_token', data.token);
      localStorage.setItem('merchant_user', JSON.stringify(data.user));

      const merchantData = {
        id: data.user.id,
        email: data.user.email || 'merchant@shdwmen.com',
        shopName: 'SHDWMEN Store',
        ownerName: data.user.name,
        phone: '',
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem('merchant', JSON.stringify(merchantData));
      login(merchantData);
      router.push('/merchant/dashboard');
    } catch (err) {
      setError('Cannot reach the server. Check that the backend is running, then try again.');
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-gray-900 rounded-lg p-8 border border-gray-800">
          <h1 className="text-3xl font-bold mb-2">Merchant Login</h1>
          <p className="text-gray-400 mb-6">Access your merchant dashboard</p>

          <form method="post" onSubmit={handleLogin} className="space-y-4">
            {apiConfigurationWarning && (
              <div className="bg-yellow-900/20 border border-yellow-700 text-yellow-200 p-3 rounded">
                {apiConfigurationWarning}
              </div>
            )}
            {error && (
              <div className="bg-red-900/20 border border-red-700 text-red-200 p-3 rounded">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Username</label>
              <input
                type="text"
                name="username"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                placeholder="Enter username"
                disabled={!ready || loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                placeholder="Enter password"
                disabled={!ready || loading}
              />
              <label className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
                Show password
              </label>
            </div>

            <button
              type="submit"
              disabled={!ready || loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-semibold py-2 px-4 rounded transition"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
