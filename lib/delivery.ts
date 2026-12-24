/** Asks the backend what delivery to a PIN code costs and how long it takes. */
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api.config';

export interface DeliveryQuote {
  serviceable: boolean;
  fee: number;
  free: boolean;
  days: number | null;
  date: string | null;
  estimated: boolean;
}

export type DeliveryItem = { product_id: string | number; quantity: number };

const PIN_KEY = 'shdwmen_pincode';
export const savedPincode = () => (typeof window === 'undefined' ? '' : localStorage.getItem(PIN_KEY) || '');
export const savePincode = (pincode: string) => localStorage.setItem(PIN_KEY, pincode);

export function useDeliveryQuote(pincode: string, items: DeliveryItem[], cod = false) {
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const wanted = /^[1-9][0-9]{5}$/.test(pincode) && items.length > 0;
  const body = JSON.stringify({ pincode, items, cod });

  useEffect(() => {
    setQuote(null);
    setError('');
    if (!wanted) return;
    let current = true;
    setLoading(true);
    fetch(`${API_BASE_URL}/shipping/quote`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Could not check delivery');
        if (current) setQuote(data);
      })
      .catch((err) => current && setError(err.message || 'Could not check delivery'))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
      setLoading(false);
    };
  }, [body, wanted, attempt]);

  return { quote, loading, error, refresh: () => setAttempt((n) => n + 1) };
}

export function describeDelivery(quote: DeliveryQuote) {
  if (!quote.serviceable) return 'Sorry, we cannot deliver to this PIN code yet.';
  const charge = quote.fee === 0 ? 'Free delivery' : `Delivery ₹${quote.fee.toLocaleString('en-IN')}`;
  if (!quote.date || !quote.days) return `${charge}. Delivery date will be confirmed after you order.`;
  const date = new Date(quote.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  return `${charge} · arrives by ${date} (about ${quote.days} day${quote.days === 1 ? '' : 's'})`;
}
