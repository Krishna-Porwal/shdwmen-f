'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMerchantStore } from '@/store';
import { useEffect } from 'react';

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { merchant, isLoggedIn, logout } = useMerchantStore();
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined' && !isLoggedIn && !window.location.pathname.includes('/merchant/login') && !window.location.pathname.includes('/merchant/signup')) {
      const storedMerchant = localStorage.getItem('merchant');
      if (!storedMerchant) {
        router.push('/merchant/login');
      }
    }
  }, [isLoggedIn, router]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('merchant');
    router.push('/merchant/login');
  };

  return (
    <div className="min-h-screen bg-black">
      {isLoggedIn && (
        <nav className="fixed top-0 left-0 w-full bg-gradient-to-r from-black to-gray-900 border-b border-accent/20 z-50">
          <div className="flex items-center justify-between px-10 py-4">
            <div className="flex items-center gap-8">
              <Link href="/merchant/dashboard" className="flex items-center gap-2">
                <div className="text-2xl font-bold text-accent">SHDWMEN</div>
                <span className="text-sm text-gray-400">Merchant</span>
              </Link>
              <div className="hidden md:flex items-center gap-6">
                <Link
                  href="/merchant/dashboard"
                  className="text-sm hover:text-accent transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/merchant/products"
                  className="text-sm hover:text-accent transition-colors"
                >
                  Products
                </Link>
                <Link
                  href="/merchant/orders"
                  className="text-sm hover:text-accent transition-colors"
                >
                  Orders
                </Link>
                <Link
                  href="/merchant/feedback"
                  className="text-sm hover:text-accent transition-colors"
                >
                  Feedback
                </Link>
                <Link
                  href="/merchant/messages"
                  className="text-sm hover:text-accent transition-colors"
                >
                  Messages
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-400">
                {merchant?.shopName}
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 border border-accent text-accent hover:bg-accent/10 transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </nav>
      )}
      <div className={isLoggedIn ? 'pt-20' : ''}>
        {children}
      </div>
    </div>
  );
}
