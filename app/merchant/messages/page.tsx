'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { API_BASE_URL } from '@/lib/api.config';
import type { MerchantMessage } from '@/types';
import { useRouter } from 'next/navigation';

export default function MerchantMessages() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const [messages, setMessages] = useState<MerchantMessage[]>([]);
  const [error, setError] = useState('');
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant-login');
    }
  }, [isLoggedIn, router]);

  const call = async (path: string, method = 'GET', body?: unknown) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('merchant_token')}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Request failed');
    return data;
  };

  const run = async (action?: () => Promise<unknown>) => {
    try {
      await action?.();
      setMessages(await call('/messages/merchant'));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    }
  };

  useEffect(() => {
    if (isLoggedIn) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const filteredMessages = messages.filter((msg) => {
    const matchesSearch = `${msg.userName} ${msg.subject} ${msg.message}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || msg.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleReply = (messageId: string) => {
    if (!replyText.trim()) return;
    run(async () => {
      await call(`/messages/${messageId}/reply`, 'POST', { message: replyText });
      setReplyText('');
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-900/30 text-blue-400';
      case 'replied':
        return 'bg-green-900/30 text-green-400';
      case 'closed':
        return 'bg-gray-900/30 text-gray-400';
      default:
        return 'bg-gray-900/30 text-gray-400';
    }
  };

  if (!merchant) return null;

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
          Messages
        </h1>
        <p className="text-gray-400">Communicate with your customers</p>
      </div>

      {error && <p className="mb-4 text-red-400">{error}</p>}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
          <p className="text-gray-400 text-sm mb-2">Total Messages</p>
          <p className="text-3xl font-bold text-white">{messages.length}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
          <p className="text-gray-400 text-sm mb-2">Open</p>
          <p className="text-3xl font-bold text-blue-400">
            {messages.filter((m) => m.status === 'open').length}
          </p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
          <p className="text-gray-400 text-sm mb-2">Replied</p>
          <p className="text-3xl font-bold text-green-400">
            {messages.filter((m) => m.status === 'replied').length}
          </p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded p-4 text-center">
          <p className="text-gray-400 text-sm mb-2">Closed</p>
          <p className="text-3xl font-bold text-gray-400">
            {messages.filter((m) => m.status === 'closed').length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Search messages..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-3 bg-gray-900 border border-gray-800 text-white focus:outline-none focus:border-accent transition-colors"
        >
          <option value="all">All Messages</option>
          <option value="open">Open</option>
          <option value="replied">Replied</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {filteredMessages.length > 0 ? (
          filteredMessages.map((message) => (
            <div key={message.id} className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
              <div
                onClick={() => {
                  setSelectedMessage(selectedMessage === message.id ? null : message.id);
                  setReplyText(''); // a draft must not follow to another customer
                }}
                className="p-6 hover:bg-gray-800/50 transition-colors cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-white font-semibold truncate">{message.subject}</h3>
                      <span className={`inline-block px-3 py-1 rounded text-xs font-semibold whitespace-nowrap ${getStatusColor(message.status)}`}>
                        {message.status}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-2 truncate">{message.message}</p>
                    <p className="text-gray-500 text-xs">
                      From: <strong>{message.userName}</strong> • {message.userEmail}
                      {message.productName && ` • Product: ${message.productName}`}
                    </p>
                  </div>
                  <span className="text-gray-500 text-xs whitespace-nowrap">
                    {new Date(message.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Message Details */}
              {selectedMessage === message.id && (
                <div className="border-t border-gray-800 p-6 bg-gray-950/50">
                  <div className="mb-6">
                    <h4 className="text-accent font-semibold mb-2">Customer Message:</h4>
                    <div className="bg-gray-800 p-4 rounded mb-4">
                      <p className="text-gray-300 text-sm">{message.message}</p>
                    </div>

                    {/* Conversation Thread */}
                    {message.replies.length > 0 && (
                      <div className="space-y-3 mb-6">
                        {message.replies.map((reply) => (
                          <div key={reply.id} className={`p-4 rounded ${reply.sender === 'merchant' ? 'bg-accent/10 border-l-2 border-accent' : 'bg-gray-700/30'}`}>
                            <p className="text-xs text-gray-400 mb-2">
                              {reply.sender === 'merchant' ? 'Your Reply' : 'Customer Reply'} • {new Date(reply.createdAt).toLocaleString()}
                            </p>
                            <p className="text-gray-300 text-sm">{reply.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Reply Form */}
                  {message.status !== 'closed' && (
                    <div className="border-t border-gray-800 pt-6">
                      <h4 className="text-accent font-semibold mb-3">Send Reply:</h4>
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your response to the customer..."
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors resize-none mb-3"
                        rows={4}
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleReply(message.id)}
                          disabled={!replyText.trim()}
                          className="px-6 py-2 bg-accent text-black font-semibold hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Send Reply
                        </button>
                        <button
                          onClick={() => {
                            run(() => call(`/messages/${message.id}/close`, 'PATCH'));
                            setSelectedMessage(null);
                          }}
                          className="px-6 py-2 border border-gray-700 text-gray-300 hover:border-accent hover:text-accent transition-colors"
                        >
                          Close Ticket
                        </button>
                      </div>
                    </div>
                  )}

                  {message.status === 'closed' && (
                    <div className="mt-6 p-4 bg-gray-800/50 border border-gray-700 rounded text-center text-gray-400 text-sm">
                      This conversation is closed
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-10 bg-gray-900/50 border border-gray-800 rounded">
            <p className="text-gray-400">
              {messages.length === 0 ? 'No messages yet' : 'No messages match your search.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
