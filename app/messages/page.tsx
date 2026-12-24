'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth, RedirectToSignIn } from '@clerk/nextjs';
import { API_BASE_URL } from '@/lib/api.config';
import { useStore } from '@/store';

type Thread = {
  id: string;
  subject: string;
  message: string;
  status: 'open' | 'replied' | 'closed';
  replies: Array<{ id: string; sender: 'merchant' | 'user'; message: string }>;
};

export default function MessagesPage() {
  const { isLoaded, userId, getToken } = useAuth();
  const { showToast } = useStore();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const call = useCallback(async (path: string, body?: unknown) => {
    const token = await getToken();
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Something went wrong');
    return data;
  }, [getToken]);

  const load = useCallback(async () => setThreads(await call('/messages')), [call]);

  useEffect(() => {
    if (userId) load().catch((error) => showToast(error.message, 'error'));
  }, [userId, load, showToast]);

  // Arriving from an order fills in which order this is about.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const order = params.get('order');
    if (!order) return;
    const label = params.get('topic') === 'return' ? 'Return request' : 'Help with order';
    setSubject(`${label} #${order.slice(0, 8).toUpperCase()}`);
    setMessage(`Order ID: ${order}\n`);
  }, []);

  if (!isLoaded) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!userId) return <RedirectToSignIn />;

  const send = async (path: string, body: unknown, done: () => void) => {
    setBusy(true);
    try {
      await call(path, body);
      done();
      await load();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to send', 'error');
    } finally {
      setBusy(false);
    }
  };

  const field = 'w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black';

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      <h1 className="font-display text-4xl uppercase">Messages</h1>

      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          send('/messages', { subject, message }, () => {
            setSubject('');
            setMessage('');
          });
        }}
      >
        <input className={field} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" maxLength={200} required />
        <textarea className={field} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" rows={4} maxLength={2000} required />
        <button type="submit" className="btn btn-primary" disabled={busy}>Send message</button>
      </form>

      {threads.map((thread) => (
        <div key={thread.id} className="rounded-3xl border border-gray-200 p-5 space-y-3">
          <div className="flex justify-between gap-3">
            <h2 className="font-semibold">{thread.subject}</h2>
            <span className="text-xs uppercase text-gray-500">{thread.status}</span>
          </div>
          <p className="text-sm text-gray-600">{thread.message}</p>
          {thread.replies.map((reply) => (
            <p key={reply.id} className="rounded-2xl bg-gray-50 p-3 text-sm">
              <span className="font-semibold">{reply.sender === 'merchant' ? 'SHDWMEN' : 'You'}: </span>{reply.message}
            </p>
          ))}
          {thread.status !== 'closed' && (
            <div className="flex gap-2">
              <input
                className={field}
                value={replies[thread.id] || ''}
                onChange={(e) => setReplies((current) => ({ ...current, [thread.id]: e.target.value }))}
                placeholder="Reply"
                maxLength={2000}
              />
              <button
                type="button"
                className="btn btn-outline-dark"
                disabled={busy || !replies[thread.id]?.trim()}
                onClick={() => send(`/messages/${thread.id}/reply`, { message: replies[thread.id] }, () => setReplies((current) => ({ ...current, [thread.id]: '' })))}
              >
                Send
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
