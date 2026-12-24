'use client';

import { useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_BASE_URL } from '@/lib/api.config';
import { useStore } from '@/store';

export default function HelpfulButton({ reviewId, count = 0 }: { reviewId: string; count?: number }) {
  const { getToken, isSignedIn } = useAuth();
  const { showToast } = useStore();
  const [votes, setVotes] = useState(count);
  const [voted, setVoted] = useState(false);

  const toggle = async () => {
    if (!isSignedIn) return showToast('Sign in to mark reviews as helpful', 'info');
    try {
      const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}/helpful`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${await getToken()}` },
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setVotes(data.helpfulCount);
      setVoted(data.voted);
    } catch {
      showToast('Could not save your vote', 'error');
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={voted}
      className={`rounded-full border px-3 py-2 text-sm font-semibold transition hover:border-black hover:text-black ${voted ? 'border-black bg-black/5 text-black' : 'border-gray-200 bg-white text-gray-700'}`}
    >
      Helpful{votes > 0 ? ` (${votes})` : ''}
    </button>
  );
}
