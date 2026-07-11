'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MerchantSignupRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/merchant-login');
  }, [router]);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold mb-4">Merchant signup is disabled.</h1>
        <p className="text-gray-400">Please use the merchant admin login page.<br />If you are not redirected automatically, <a href="/merchant-login" className="text-accent underline">click here</a>.</p>
      </div>
    </div>
  );
}
