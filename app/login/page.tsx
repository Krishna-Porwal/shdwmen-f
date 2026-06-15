'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useStore();
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      showToast('Logged in successfully!', 'success');
      router.push('/');
    } else {
      showToast('Please fill in all fields', 'error');
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password && password.length >= 8) {
      showToast('Account created successfully!', 'success');
      router.push('/');
    } else {
      showToast('Password must be at least 8 characters', 'error');
    }
  };

  return (
    <div className="w-full pt-[72px]">
      <div className="grid grid-cols-2 min-h-screen md:grid-cols-1">
        {/* VISUAL */}
        <div className="bg-black flex flex-col items-center justify-center relative overflow-hidden md:hidden">
          <div className="relative z-10 text-center">
            <div className="font-display text-6xl uppercase text-white" style={{ letterSpacing: '0.15em' }}>
              SHDW<span className="text-accent">MEN</span>
            </div>
            <p className="text-xs uppercase text-gray-400 mt-2" style={{ letterSpacing: '0.3em' }}>
              Wear Your Identity
            </p>
          </div>
        </div>

        {/* FORM */}
        <div className="flex items-center justify-center py-12 px-6">
          <div className="w-full max-w-sm">
            <h1 className="font-display text-3xl uppercase mb-2" style={{ letterSpacing: '0.04em' }}>
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-sm text-gray-600 mb-8">
              {isSignup
                ? 'Join thousands of SHDWMEN members'
                : 'Sign in to your SHDWMEN account'}
            </p>

            {/* SOCIAL */}
            <div className="flex gap-3 mb-6">
              <button className="flex-1 flex items-center justify-center gap-2.5 py-3 border border-gray-200 rounded-base text-sm font-bold hover:border-black hover:bg-gray-100 transition-all">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Google
              </button>
              <button className="flex-1 flex items-center justify-center gap-2.5 py-3 border border-gray-200 rounded-base text-sm font-bold hover:border-black hover:bg-gray-100 transition-all">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                Apple
              </button>
            </div>

            {/* DIVIDER */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-0.5 bg-gray-200"></div>
              <span className="text-xs font-bold uppercase text-gray-400" style={{ letterSpacing: '0.1em' }}>
                or
              </span>
              <div className="flex-1 h-0.5 bg-gray-200"></div>
            </div>

            {/* FORM */}
            <form
              onSubmit={isSignup ? handleSignup : handleLogin}
              className="space-y-4"
            >
              {isSignup && (
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="First Name"
                    className="px-4 py-3 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
                  />
                  <input
                    type="text"
                    placeholder="Last Name"
                    className="px-4 py-3 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
                  />
                </div>
              )}
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
              />
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isSignup ? 'Min. 8 characters' : '••••••••'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {!isSignup && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="text-xs text-accent font-normal hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
              <button
                type="submit"
                className="btn btn-primary w-full justify-center py-3"
              >
                {isSignup ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            {/* SWITCH */}
            <p className="text-sm text-gray-600 text-center mt-6">
              {isSignup ? "Already have an account? " : "Don't have an account? "}
              <button
                onClick={() => setIsSignup(!isSignup)}
                className="text-accent font-bold cursor-pointer hover:underline"
              >
                {isSignup ? 'Sign in' : 'Create one'}
              </button>
            </p>
            {isSignup && (
              <p className="text-xs text-gray-400 text-center mt-4 leading-relaxed">
                By creating an account, you agree to our{' '}
                <a href="#" className="text-accent hover:underline">
                  Terms
                </a>{' '}
                and{' '}
                <a href="#" className="text-accent hover:underline">
                  Privacy Policy
                </a>
                .
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
