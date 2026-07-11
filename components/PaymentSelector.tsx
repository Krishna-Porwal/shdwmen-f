'use client';

import { useState } from 'react';

export type PaymentMethodType = 'razorpay' | 'cod';

interface PaymentSelectorProps {
  selected: PaymentMethodType;
  onChange: (method: PaymentMethodType) => void;
}

export function PaymentSelector({ selected, onChange }: PaymentSelectorProps) {
  const methods: { id: PaymentMethodType; label: string; description: string; icon: string }[] = [
    {
      id: 'razorpay',
      label: 'Razorpay',
      description: 'Credit/Debit Card, UPI, Netbanking',
      icon: '💳',
    },
    {
      id: 'cod',
      label: 'Cash on Delivery',
      description: 'Pay when you receive your order',
      icon: '🚚',
    },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-bold mb-4">Select Payment Method</h3>
      {methods.map((method) => (
        <div
          key={method.id}
          onClick={() => onChange(method.id)}
          className={`p-4 border-2 rounded-lg cursor-pointer transition ${
            selected === method.id
              ? 'border-black bg-black/5'
              : 'border-gray-200 hover:border-gray-400'
          }`}
        >
          <div className="flex items-start gap-3">
            <input
              type="radio"
              name="payment"
              value={method.id}
              checked={selected === method.id}
              onChange={() => onChange(method.id)}
              className="mt-1 w-4 h-4 cursor-pointer"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">{method.icon}</span>
                <label className="font-semibold cursor-pointer">{method.label}</label>
              </div>
              <p className="text-sm text-gray-600 mt-1">{method.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
