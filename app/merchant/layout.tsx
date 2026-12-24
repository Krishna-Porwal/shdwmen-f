'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useMerchantStore } from '@/store';
import { useEffect, useState } from 'react';

// Only decides what to show; the backend verifies the token on every request.
function hasLiveMerchantToken() {
  try {
    const payload = localStorage.getItem('merchant_token')?.split('.')[1];
    if (!payload) return false;
    const { exp } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof exp === 'number' && exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function clearMerchantSession() {
  localStorage.removeItem('merchant');
  localStorage.removeItem('merchant_token');
  localStorage.removeItem('merchant_user');
}

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { merchant, isLoggedIn, login, logout } = useMerchantStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.location.pathname.includes('/merchant/login') || window.location.pathname.includes('/merchant/signup') || window.location.pathname.includes('/merchant-login')) return;

    if (!hasLiveMerchantToken()) {
      clearMerchantSession();
      logout();
      router.push('/merchant-login');
      return;
    }

    if (isLoggedIn) return;

    const storedMerchant = localStorage.getItem('merchant');
    if (storedMerchant) {
      try {
        const parsedMerchant = JSON.parse(storedMerchant);
        if (parsedMerchant && parsedMerchant.id) {
          login(parsedMerchant);
          return;
        }
      } catch (error) {
        localStorage.removeItem('merchant');
      }
    }

    router.push('/merchant-login');
  }, [isLoggedIn, login, logout, router, pathname]);

  const handleLogout = () => {
    logout();
    clearMerchantSession();
    router.push('/merchant-login');
  };

  const isMerchantPage = pathname?.startsWith('/merchant/') && !pathname?.startsWith('/merchant/login') && !pathname?.startsWith('/merchant/signup');
  const isCampaignIndexPage = pathname === '/merchant/campaigns' || pathname === '/merchant/promotions';
  const showBackButton = isMerchantPage && pathname !== '/merchant/dashboard' && !isCampaignIndexPage;

  const backLink = (() => {
    if (!pathname) return '/merchant/dashboard';
    if (pathname === '/merchant/campaigns') return '/merchant/dashboard';
    if (pathname.startsWith('/merchant/products/new')) return '/merchant/products';
    if (pathname.startsWith('/merchant/products/') && pathname !== '/merchant/products') return '/merchant/products';
    if (pathname.startsWith('/merchant/promotions')) return '/merchant/campaigns';
    if (pathname.startsWith('/merchant/campaigns')) return '/merchant/campaigns';
    if (pathname.startsWith('/merchant/categories')) return '/merchant/categories';
    return '/merchant/dashboard';
  })();

  const backLabel = backLink === '/merchant/dashboard'
    ? 'Dashboard'
    : backLink === '/merchant/campaigns'
      ? 'Campaigns'
      : 'Products';

  return (
    <div className="min-h-screen bg-black">
      {isLoggedIn && (
        <nav className="fixed top-0 left-0 w-full bg-gradient-to-r from-black to-gray-900 border-b border-accent/20 z-50">
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-10 py-4">
            <div className="flex items-center gap-4">
              <Link href="/merchant/dashboard" className="flex items-center gap-2">
                <div className="text-2xl font-bold text-accent">SHDWMEN</div>
                <span className="text-sm text-gray-400">Merchant</span>
              </Link>
              <button
                className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-700 text-gray-300 hover:text-white hover:border-accent transition-colors"
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((open) => !open)}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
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
                  href="/merchant/categories"
                  className="text-sm hover:text-accent transition-colors"
                >
                  Categories
                </Link>
                <Link
                  href="/merchant/campaigns"
                  className="text-sm hover:text-accent transition-colors"
                >
                  Campaigns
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
              <div className="text-sm text-gray-400">{merchant?.shopName}</div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 border border-accent text-accent hover:bg-accent/10 transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          </div>
          <div className={`md:hidden overflow-hidden transition-all duration-300 ${mobileMenuOpen ? 'max-h-[420px] border-t border-gray-800' : 'max-h-0'}`}>
            <div className="px-4 pb-4 pt-2 space-y-2">
              <Link
                href="/merchant/dashboard"
                className="block text-sm text-gray-300 hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                href="/merchant/products"
                className="block text-sm text-gray-300 hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Products
              </Link>
              <Link
                href="/merchant/categories"
                className="block text-sm text-gray-300 hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Categories
              </Link>
              <Link
                href="/merchant/campaigns"
                className="block text-sm text-gray-300 hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Campaigns
              </Link>
              <Link
                href="/merchant/orders"
                className="block text-sm text-gray-300 hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Orders
              </Link>
              <Link
                href="/merchant/feedback"
                className="block text-sm text-gray-300 hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Feedback
              </Link>
              <Link
                href="/merchant/messages"
                className="block text-sm text-gray-300 hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Messages
              </Link>
            </div>
          </div>
        </nav>
      )}
      {isLoggedIn && showBackButton && (
        <div className="fixed top-16 left-0 w-full bg-gray-950 border-b border-gray-800 z-40">
          <div className="max-w-7xl mx-auto px-10 py-3">
            <Link
              href={backLink}
              className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white"
            >
              ← Back to {backLabel}
            </Link>
          </div>
        </div>
      )}
      <div className={isLoggedIn ? (showBackButton ? 'pt-28' : 'pt-20') : ''}>
        {/* Pages redirect when logged out, so they wait until the saved session is restored. */}
        {isLoggedIn || !isMerchantPage ? children : <p className="p-10 text-gray-400">Loading…</p>}
      </div>
    </div>
  );
}
