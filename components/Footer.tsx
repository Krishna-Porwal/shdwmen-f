'use client';

import Link from 'next/link';

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'New Arrivals', href: '/shop' },
      { label: 'Shirts', href: '/shop?search=shirt' },
      { label: 'Hoodies', href: '/shop?search=hoodie' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'My Orders', href: '/orders' },
      { label: 'Wishlist', href: '/wishlist' },
      { label: 'Cart', href: '/cart' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Message Us', href: '/messages' },
      { label: 'Track an Order', href: '/orders' },
      { label: 'Return Policy', href: '/returns' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-black text-white py-16 px-6 sm:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 gap-8 mb-12 md:grid-cols-5 md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <div className="font-display text-white text-lg" style={{ letterSpacing: '0.15em' }}>
              SHDW<span className="text-accent">MEN</span>
            </div>
            <p className="text-sm text-gray-400 mt-4 leading-relaxed max-w-60">
              Where shadows meet style. Premium streetwear crafted for those who define their own identity.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-accent mb-5">{column.title}</h4>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-all">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 md:col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-accent mb-2">Contact</h4>
            <p className="text-xs text-gray-400 leading-relaxed break-words">
              <a href="mailto:porwalkrishna997@gmail.com" className="hover:text-white">porwalkrishna997@gmail.com</a>
              <br />
              <a href="tel:+918826220180" className="hover:text-white">+91 8826220180</a>
            </p>
            <a
              href="https://www.instagram.com/shdw.men"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
              </svg>
              @shdw.men
              <span className="sr-only">on Instagram (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6">
          <p className="text-xs text-gray-600">© {new Date().getFullYear()} SHDWMEN. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
