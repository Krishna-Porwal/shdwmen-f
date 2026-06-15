'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { Merchant } from '@/types';

export default function MerchantLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useMerchantStore();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate merchant login (in production, this would be an API call)
    if (email && password.length >= 6) {
      const merchant: Merchant = {
        id: 'merchant-' + Date.now(),
        email,
        shopName: email.split('@')[0].toUpperCase() + ' Store',
        ownerName: email.split('@')[0],
        phone: '+91-9999999999',
        description: 'Premium Fashion Merchant',
        createdAt: new Date().toISOString(),
      };

      login(merchant);
      localStorage.setItem('merchant', JSON.stringify(merchant));
      router.push('/merchant/dashboard');
    } else {
      setError('Invalid email or password');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-accent mb-2">SHDWMEN</h1>
          <p className="text-gray-400">Merchant Portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
              placeholder="merchant@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 border border-red-500/50 text-red-400 text-sm rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-4 py-3 bg-accent text-black font-semibold hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-800">
          <p className="text-center text-gray-400 text-sm mb-4">Don't have a merchant account?</p>
          <Link href="/merchant/signup" className="block text-center px-4 py-3 border border-accent text-accent hover:bg-accent/10 transition-colors">
            Sign Up as Merchant
          </Link>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-gray-400 hover:text-accent transition-colors">
            Back to Store
          </Link>
        </div>

        <div className="mt-8 p-4 bg-gray-900/50 border border-gray-800 rounded text-xs text-gray-400">
          <p className="font-semibold mb-2 text-accent">Demo Credentials:</p>
          <p>Email: demo@merchant.com</p>
          <p>Password: demo123456</p>
        </div>
      </div>
    </div>
  );
}
