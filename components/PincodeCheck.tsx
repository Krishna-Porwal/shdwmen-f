'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { describeDelivery, savedPincode, savePincode, useDeliveryQuote, type DeliveryItem } from '@/lib/delivery';

interface Props {
  items: DeliveryItem[];
  /** Told the current fee, or null while it is unknown. */
  onFee?: (fee: number | null) => void;
}

export default function PincodeCheck({ items, onFee }: Props) {
  const [input, setInput] = useState('');
  const [pincode, setPincode] = useState('');
  const { quote, loading, error } = useDeliveryQuote(pincode, items);

  useEffect(() => {
    const saved = savedPincode();
    setInput(saved);
    setPincode(saved);
  }, []);

  const fee = quote?.serviceable ? quote.fee : null;
  useEffect(() => onFee?.(fee), [fee, onFee]);

  const check = (event: FormEvent) => {
    event.preventDefault();
    setPincode(input);
    if (/^[1-9][0-9]{5}$/.test(input)) savePincode(input);
  };

  return (
    <div className="rounded-2xl border border-gray-200 p-4">
      <form onSubmit={check} className="flex gap-2">
        <input
          inputMode="numeric"
          maxLength={6}
          aria-label="Delivery PIN code"
          placeholder="Enter PIN code"
          value={input}
          onChange={(e) => setInput(e.target.value.replace(/\D/g, ''))}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
        />
        <button type="submit" className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={input.length !== 6}>
          Check
        </button>
      </form>
      <p role="status" className={`mt-2 text-sm ${error || quote?.serviceable === false ? 'text-red-600' : 'text-gray-600'}`}>
        {loading ? 'Checking…' : error || (quote ? describeDelivery(quote) : 'See the delivery date and charge for your area.')}
      </p>
    </div>
  );
}
