'use client';

import { useRouter } from 'next/navigation';

export default function SuccessPage() {
  const router = useRouter();

  return (
    <div className="w-full pt-[72px] min-h-screen flex items-center justify-center text-center px-4">
      <div>
        <div className="w-20 h-20 rounded-full bg-success flex items-center justify-center mx-auto mb-6 animate-float">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            width="40"
            height="40"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <p className="text-xs font-bold uppercase text-accent mb-2" style={{ letterSpacing: '0.3em' }}>
          Order Confirmed
        </p>
        <h1 className="font-display text-5xl uppercase mb-3" style={{ letterSpacing: '0.04em' }}>
          THANK YOU!
        </h1>
        <p className="text-base text-gray-600 mb-2">Your order has been placed successfully.</p>
        <p className="text-sm text-accent font-bold mb-8">Order #SHDW-2025-0042</p>
        <p className="text-base text-gray-600 max-w-md mx-auto mb-12 leading-relaxed">
          You'll receive an email confirmation shortly. Your shadow arrives in 2–5 business days.
        </p>

        <div className="flex gap-4 flex-wrap justify-center">
          <button
            onClick={() => router.push('/')}
            className="btn btn-primary btn-lg"
          >
            Continue Shopping
          </button>
          <button
            onClick={() => router.push('/shop')}
            className="btn btn-outline-dark"
          >
            View More
          </button>
        </div>
      </div>
    </div>
  );
}
