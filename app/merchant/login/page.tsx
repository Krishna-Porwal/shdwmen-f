'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MerchantLoginRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/merchant-login');
  }, [router]);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold mb-4">Redirecting to merchant admin login...</h1>
        <p className="text-gray-400">
          If you are not redirected automatically,{' '}
          <a href="/merchant-login" className="text-accent underline">
            click here
          </a>
          .
        </p>
      </div>
    </div>
  );
}
