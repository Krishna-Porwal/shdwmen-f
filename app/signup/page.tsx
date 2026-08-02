'use client';

import { SignUp, useSession } from '@clerk/nextjs';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { API_BASE_URL } from '@/lib/api.config';

export default function SignupPage() {
  const [showPhoneForm, setShowPhoneForm] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { session, isSignedIn } = useSession();

  // Show phone form after Clerk signup
  useEffect(() => {
    if (isSignedIn && session) {
      setShowPhoneForm(true);
    }
  }, [isSignedIn, session]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const token = await session?.getToken();
      
      if (!token) {
        setError('Authentication failed. Please sign up again.');
        setIsSubmitting(false);
        return;
      }

      if (phone.trim()) {
        const response = await fetch(`${API_BASE_URL}/users/phone`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ phone: phone.trim() }),
        });

        if (!response.ok) {
          const data = await response.json();
          setError(data.error || 'Failed to save phone number');
          setIsSubmitting(false);
          return;
        }
      }

      // Redirect to home
      setTimeout(() => {
        router.push('/');
      }, 500);
    } catch (err) {
      setError('Failed to save phone number. Please try again.');
      console.error('Phone save error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showPhoneForm) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-accent mb-2">SHDWMEN</h1>
            <p className="text-gray-400">Almost there! Add Your Phone Number</p>
          </div>

          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2 bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors text-sm"
                placeholder="+91-9999999999"
              />
              <p className="text-xs text-gray-500 mt-1">Optional - but helps us reach you faster</p>
            </div>

            {error && (
              <div className="p-3 bg-red-900/20 border border-red-500/50 text-red-400 text-sm rounded">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-accent text-black font-semibold hover:bg-accent/90 transition-colors disabled:opacity-50 text-sm"
            >
              {isSubmitting ? 'Saving...' : 'Continue to Store'}
            </button>

            <button
              type="button"
              onClick={() => router.push('/')}
              className="w-full px-4 py-3 bg-gray-800 text-white font-semibold hover:bg-gray-700 transition-colors text-sm"
            >
              Skip for Now
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-white flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl uppercase" style={{ letterSpacing: '0.15em' }}>
            SHDW<span className="text-accent">MEN</span>
          </h1>
          <p className="text-xs uppercase text-gray-500 mt-2" style={{ letterSpacing: '0.3em' }}>
            Wear Your Identity
          </p>
        </div>
        
        <SignUp 
          routing="hash"
          signInUrl="/login"
          fallbackRedirectUrl="/signup"
          unsafeMetadata={{
            phoneVerificationDisabled: true,
          }}
        />

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-center text-gray-600 text-sm mb-4">Already have an account?</p>
          <Link href="/login" className="block text-center px-4 py-2 border border-black text-black hover:bg-black hover:text-white transition-colors text-sm font-semibold">
            Sign In
          </Link>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-gray-500 hover:text-black transition-colors">
            Back to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
