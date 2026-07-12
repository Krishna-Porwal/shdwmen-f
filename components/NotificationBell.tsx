'use client';

import { useEffect, useMemo, useState } from 'react';
import type { AppNotification } from '@/types';
import { API_BASE_URL } from '@/lib/api.config';

type Props = {
  token: string | null;
  label?: string;
};

export default function NotificationBell({ token, label = 'Notifications' }: Props) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!token) return;

    const loadNotifications = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/notifications`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) return;

        const data = await response.json();
        setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
        setUnreadCount(Number(data.unreadCount || 0));
      } catch {
        // ignore notification fetch failures
      }
    };

    loadNotifications();
    const interval = window.setInterval(loadNotifications, 30000);
    return () => window.clearInterval(interval);
  }, [token]);

  const latestNotifications = useMemo(() => notifications.slice(0, 6), [notifications]);

  const markRead = async (notificationId?: string) => {
    if (!token || !notificationId) return;

    try {
      await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotifications((current) => current.map((notification) =>
        notification.id === notificationId ? { ...notification, is_read: true } : notification
      ));
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    if (!token) return;

    try {
      await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotifications((current) => current.map((notification) => ({ ...notification, is_read: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  if (!token) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:border-black transition-colors bg-white"
        aria-label={label}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-current fill-none stroke-[1.8] text-black">
          <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 0 0-5-5.91V4a1 1 0 1 0-2 0v1.09A6 6 0 0 0 6 11v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
          <path d="M9 17a3 3 0 0 0 6 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-accent text-black text-[0.65rem] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-[min(92vw,24rem)] rounded-3xl border border-gray-200 bg-white shadow-2xl overflow-hidden z-[2000]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div>
              <p className="text-sm font-semibold text-black">Notifications</p>
              <p className="text-xs text-gray-500">Recent order updates and alerts</p>
            </div>
            {unreadCount > 0 && (
              <button type="button" onClick={markAllRead} className="text-xs font-semibold text-accent hover:underline">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[26rem] overflow-y-auto">
            {latestNotifications.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-gray-500">No notifications yet.</div>
            ) : (
              latestNotifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => markRead(notification.id)}
                  className={`w-full text-left px-4 py-4 border-b border-gray-50 transition-colors hover:bg-gray-50 ${notification.is_read ? 'bg-white' : 'bg-accent/5'}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 h-2.5 w-2.5 rounded-full ${notification.is_read ? 'bg-gray-300' : 'bg-accent'}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-black">{notification.title}</p>
                        <span className="text-[0.7rem] text-gray-400 whitespace-nowrap">
                          {new Date(notification.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 leading-5">{notification.message}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}