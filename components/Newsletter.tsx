'use client';

import { useState, type FormEvent } from 'react';
import { API_BASE_URL } from '@/lib/api.config';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const subscribe = async (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    setNotice(null);
    try {
      const response = await fetch(`${API_BASE_URL}/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not subscribe');
      setNotice({ ok: true, text: 'You are on the list. Watch your inbox for the next drop.' });
      setEmail('');
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : 'Could not subscribe' });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <form onSubmit={subscribe} className="flex gap-3 max-w-md mx-auto flex-wrap">
        <input
          type="email"
          aria-label="Email address"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 min-w-52 px-5 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
          required
        />
        <button type="submit" className="btn btn-primary" disabled={sending}>
          {sending ? 'Subscribing…' : 'Subscribe'}
        </button>
      </form>
      {notice && (
        <p role="status" className={`mt-4 text-sm ${notice.ok ? 'text-green-700' : 'text-red-600'}`}>
          {notice.text}
        </p>
      )}
    </>
  );
}
