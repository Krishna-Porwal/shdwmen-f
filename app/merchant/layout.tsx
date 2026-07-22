'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useMerchantStore } from '@/store';
import { useEffect } from 'react';

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { merchant, isLoggedIn, login, logout } = useMerchantStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (isLoggedIn) return;
    if (window.location.pathname.includes('/merchant/login') || window.location.pathname.includes('/merchant/signup') || window.location.pathname.includes('/merchant-login')) return;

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
  }, [isLoggedIn, login, router]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('merchant');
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
        {children}
      </div>
    </div>
  );
}
