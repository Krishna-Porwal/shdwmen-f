'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { merchantApiCall } from '@/lib/api.config';

type Thread = { id: string; subject: string; message: string; status: string; userName: string };

/** Customer messages waiting for an answer, shown on the dashboard. */
export default function CustomerMessages() {
  const [waiting, setWaiting] = useState<Thread[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () =>
      merchantApiCall('/messages/merchant')
        .then((threads: any) => {
          setWaiting((threads as Thread[]).filter((t) => t.status === 'open'));
          setError('');
        })
        .catch(() => setError('Could not load customer messages.'));
    load();
    const timer = window.setInterval(load, 30000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mb-10 rounded-lg border border-gray-800 bg-gray-900 p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Customer messages{waiting?.length ? ` (${waiting.length} waiting)` : ''}</h2>
        <Link href="/merchant/messages" className="text-sm text-accent hover:underline">Open messages →</Link>
      </div>
      {error ? (
        <p className="text-sm text-red-400">{error}</p>
      ) : !waiting ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : waiting.length === 0 ? (
        <p className="text-sm text-gray-400">No messages waiting for a reply.</p>
      ) : (
        waiting.slice(0, 3).map((thread) => (
          <Link key={thread.id} href="/merchant/messages" className="block border-t border-gray-800 py-3 hover:bg-gray-800/40">
            <p className="font-medium text-white">{thread.subject}</p>
            <p className="truncate text-sm text-gray-400">{thread.userName}: {thread.message}</p>
          </Link>
        ))
      )}
    </div>
  );
}
