'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/store';
import { useRouter } from 'next/navigation';
import { UserButton, SignInButton, useUser, useSession } from '@clerk/nextjs';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { user, isLoaded } = useUser();
  const { session } = useSession();
  const cart = useStore((state) => state.cart);
  const wishlist = useStore((state) => state.wishlist);
  const [mounted, setMounted] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const loadToken = async () => {
      if (!session) {
        setSessionToken(null);
        return;
      }

      const token = await session.getToken();
      setSessionToken(token || null);
    };

    loadToken();
  }, [session]);

  const handleNavigation = (path: string) => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    router.push(path);
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push('/shop');
    }
    setMobileSearchOpen(false);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[1000] h-16 md:h-[72px] flex items-center justify-between px-4 sm:px-6 lg:px-10 bg-white/95 backdrop-blur-lg border-b border-transparent hover:border-gray-200 transition-all duration-300">
        <div className="flex items-center gap-4">
          <button
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 bg-white text-black shadow-sm"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span className="sr-only">Menu</span>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <div
            className="font-display text-xl sm:text-2xl cursor-pointer"
            style={{ letterSpacing: '0.18em' }}
            onClick={() => handleNavigation('/')}
          >
            SHDW<span className="text-accent">MEN</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-5">
          <div className="hidden md:flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 border border-transparent hover:border-accent hover:bg-white transition-all">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="22" y2="22" />
            </svg>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search styles..."
              className="bg-transparent border-none outline-none text-xs w-44"
            />
          </div>

          <button onClick={() => handleNavigation('/')} className="text-xs font-bold uppercase text-gray-600 hover:text-black transition-all" style={{ letterSpacing: '0.12em' }}>
            Home
          </button>
          <button onClick={() => handleNavigation('/shop')} className="text-xs font-bold uppercase text-gray-600 hover:text-black transition-all" style={{ letterSpacing: '0.12em' }}>
            Shop
          </button>
          <button onClick={() => handleNavigation('/orders')} className="text-xs font-bold uppercase text-gray-600 hover:text-black transition-all" style={{ letterSpacing: '0.12em' }}>
            Orders
          </button>
          <button onClick={() => handleNavigation('/shop?search=new')} className="text-xs font-bold uppercase text-gray-600 hover:text-black transition-all" style={{ letterSpacing: '0.12em' }}>
            New Arrivals
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 bg-white text-black shadow-sm md:hidden"
            aria-label="Search"
            onClick={() => {
              setMobileSearchOpen((open) => !open);
              setMobileMenuOpen(false);
            }}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="22" y2="22" />
            </svg>
          </button>

          <button
            onClick={() => handleNavigation('/wishlist')}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all relative"
            aria-label="Wishlist"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-black fill-none stroke-[1.8]">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {mounted && wishlist.length > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-accent text-black text-[0.6rem] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            onClick={() => handleNavigation('/cart')}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all relative"
            aria-label="Cart"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-black fill-none stroke-[1.8]">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {mounted && cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-accent text-black text-[0.6rem] font-bold flex items-center justify-center animate-pop">
                {cartCount}
              </span>
            )}
          </button>

          {mounted && isLoaded && !user && (
            <SignInButton mode="modal">
              <button className="hidden md:inline-flex text-xs font-bold uppercase px-4 py-2 border border-black rounded hover:bg-black hover:text-white transition-all" style={{ letterSpacing: '0.12em' }}>
                Login
              </button>
            </SignInButton>
          )}

          {mounted && isLoaded && user && (
            <div className="hidden md:flex items-center gap-3">
              <NotificationBell token={sessionToken} />
              <UserButton />
            </div>
          )}
        </div>
      </nav>

      <div className={`fixed inset-x-0 top-16 z-[999] bg-white border-b border-gray-200 shadow-sm transition-all duration-300 md:hidden ${mobileMenuOpen ? 'max-h-[400px]' : 'max-h-0'} overflow-hidden`}>
        <div className="px-4 py-4 space-y-4">
          <button
            onClick={() => handleNavigation('/')}
            className="w-full text-left text-sm font-bold uppercase text-gray-700 hover:text-black"
          >
            Home
          </button>
          <button
            onClick={() => handleNavigation('/shop')}
            className="w-full text-left text-sm font-bold uppercase text-gray-700 hover:text-black"
          >
            Shop
          </button>
          <button
            onClick={() => handleNavigation('/orders')}
            className="w-full text-left text-sm font-bold uppercase text-gray-700 hover:text-black"
          >
            Orders
          </button>
          <button
            onClick={() => handleNavigation('/shop?search=new')}
            className="w-full text-left text-sm font-bold uppercase text-gray-700 hover:text-black"
          >
            New Arrivals
          </button>
        </div>
      </div>

      <div className={`fixed inset-x-0 top-16 z-[998] bg-white border-b border-gray-200 shadow-sm transition-all duration-300 md:hidden ${mobileSearchOpen ? 'max-h-28' : 'max-h-0'} overflow-hidden`}>
        <div className="px-4 py-3">
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search styles..."
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none"
            />
            <button
              onClick={handleSearch}
              className="inline-flex items-center justify-center rounded-lg bg-black text-white px-4 py-2 text-sm font-semibold"
            >
              Go
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
