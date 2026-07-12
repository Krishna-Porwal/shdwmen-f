'use client';

import type { Order } from '@/types';

const timeline: Array<{ key: Order['status']; label: string; shortLabel: string }> = [
  { key: 'pending', label: 'Pending', shortLabel: 'Pending' },
  { key: 'confirmed', label: 'Confirmed', shortLabel: 'Confirmed' },
  { key: 'packed', label: 'Packed', shortLabel: 'Packed' },
  { key: 'dispatched', label: 'Dispatched', shortLabel: 'Dispatched' },
  { key: 'out_for_delivery', label: 'Out for delivery', shortLabel: 'Out for delivery' },
  { key: 'delivered', label: 'Delivered', shortLabel: 'Delivered' },
];

function normalize(status: Order['status']) {
  if (status === 'returned' || status === 'refunded') return 'delivered';
  return status;
}

export default function OrderTrackingTimeline({ order }: { order: Order }) {
  const currentIndex = timeline.findIndex((step) => step.key === normalize(order.status));

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-5">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-gray-400">Tracking timeline</p>
          <h3 className="text-lg sm:text-xl font-semibold text-black mt-1">Amazon-style progress</h3>
        </div>
        <div className="text-sm text-gray-500">
          Estimated delivery: {order.estimated_delivery_date ? new Date(order.estimated_delivery_date).toLocaleDateString() : 'To be updated'}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {timeline.map((step, index) => {
          const completed = currentIndex > index;
          const active = currentIndex === index;

          return (
            <div key={step.key} className="flex flex-col items-center text-center gap-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${completed || active ? 'border-black bg-black text-white' : 'border-gray-300 bg-white text-gray-300'}`}>
                {completed ? '✓' : index + 1}
              </div>
              <div>
                <p className={`text-sm font-semibold ${completed || active ? 'text-black' : 'text-gray-400'}`}>{step.shortLabel}</p>
                <p className="text-xs text-gray-400 mt-1">{active ? 'In progress' : completed ? 'Completed' : 'Waiting'}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
        <p className="font-medium text-black mb-1">Current status: {order.status.replace(/_/g, ' ')}</p>
        {order.refund_status ? (
          <p>Refund status: {order.refund_status}. Refund will be credited within 7–14 business days.</p>
        ) : (
          <p>Your shipment is being tracked through the latest order updates.</p>
        )}
      </div>
    </div>
  );
}