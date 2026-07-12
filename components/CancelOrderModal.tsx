import React, { useState } from 'react';

export type CancelOption =
  | 'Ordered by mistake'
  | 'Found a better price'
  | 'Delivery taking too long'
  | 'Changed my mind'
  | 'Wrong size selected'
  | 'Wrong address entered'
  | 'Need to change payment method'
  | 'Other';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reasonType: CancelOption, reasonText?: string) => void;
}

export default function CancelOrderModal({ isOpen, onClose, onConfirm }: Props) {
  const [selected, setSelected] = useState<CancelOption>('Ordered by mistake');
  const [otherText, setOtherText] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
        <h3 className="text-lg font-semibold mb-4">Why are you cancelling this order?</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto mb-4">
          {([
            'Ordered by mistake',
            'Found a better price',
            'Delivery taking too long',
            'Changed my mind',
            'Wrong size selected',
            'Wrong address entered',
            'Need to change payment method',
            'Other',
          ] as CancelOption[]).map((opt) => (
            <label key={opt} className="flex items-center gap-3 p-2 border rounded-md cursor-pointer">
              <input type="radio" name="cancel_reason" checked={selected === opt} onChange={() => setSelected(opt)} />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </div>

        {selected === 'Other' && (
          <textarea value={otherText} onChange={(e) => setOtherText(e.target.value)} placeholder="Please tell us the reason." className="w-full border rounded-md p-2 mb-4" />
        )}

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button>
          <button
            onClick={() => {
              onConfirm(selected, selected === 'Other' ? otherText : undefined);
            }}
            className="px-4 py-2 rounded bg-red-600 text-white"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
