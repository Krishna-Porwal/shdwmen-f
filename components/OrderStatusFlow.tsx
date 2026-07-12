import React from 'react';

export type OrderStatus = 'pending' | 'confirmed' | 'packed' | 'dispatched' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned' | 'refunded';

interface OrderStatusFlowProps {
  status: OrderStatus;
  onStatusChange?: (newStatus: OrderStatus) => void;
  showActions?: boolean;
}

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: string }> = {
  pending: { label: 'Pending', color: 'bg-yellow-500', icon: '⏱️' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-500', icon: '✓' },
  packed: { label: 'Packed', color: 'bg-indigo-500', icon: '📦' },
  dispatched: { label: 'Dispatched', color: 'bg-purple-500', icon: '🚚' },
  out_for_delivery: { label: 'Out for delivery', color: 'bg-fuchsia-500', icon: '🛵' },
  delivered: { label: 'Delivered', color: 'bg-green-500', icon: '✓✓' },
  cancelled: { label: 'Cancelled', color: 'bg-red-500', icon: '✕' },
  returned: { label: 'Returned', color: 'bg-orange-500', icon: '↩' },
  refunded: { label: 'Refunded', color: 'bg-emerald-600', icon: '₹' },
};

const statusFlow: Record<OrderStatus, { nextStatus?: OrderStatus; canCancel: boolean }> = {
  pending: { nextStatus: 'confirmed', canCancel: true },
  confirmed: { nextStatus: 'packed', canCancel: true },
  packed: { nextStatus: 'dispatched', canCancel: true },
  dispatched: { nextStatus: 'out_for_delivery', canCancel: false },
  out_for_delivery: { nextStatus: 'delivered', canCancel: false },
  delivered: { nextStatus: undefined, canCancel: false },
  cancelled: { nextStatus: undefined, canCancel: false },
  returned: { nextStatus: 'refunded', canCancel: false },
  refunded: { nextStatus: undefined, canCancel: false },
};

export default function OrderStatusFlow({
  status,
  onStatusChange,
  showActions = true,
}: OrderStatusFlowProps) {
  const statuses: OrderStatus[] = ['pending', 'confirmed', 'packed', 'dispatched', 'out_for_delivery', 'delivered'];
  const currentIndex = statuses.indexOf(status);

  const handleStatusChange = (newStatus: OrderStatus) => {
    if (onStatusChange) {
      onStatusChange(newStatus);
    }
  };

  const handleCancel = () => {
    if (statusFlow[status]?.canCancel) {
      handleStatusChange('cancelled');
    }
  };

  return (
    <div className="w-full">
      {/* Status Timeline */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {statuses.map((s, index) => {
            const isActive = status === s;
            const isCompleted = currentIndex > index;
            const isCancelled = status === 'cancelled';

            return (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white transition-all ${
                      isCancelled
                        ? 'bg-red-500'
                        : isActive
                          ? statusConfig[s].color
                          : isCompleted
                            ? 'bg-green-500'
                            : 'bg-gray-300'
                    }`}
                  >
                    {isCancelled ? '✕' : statusConfig[s].icon}
                  </div>
                  <p className="text-xs font-bold mt-2 text-center">{statusConfig[s].label}</p>
                </div>

                {index < statuses.length - 1 && (
                  <div className="flex-1 h-1 mx-2">
                    <div
                      className={`h-full transition-all ${
                        isCancelled
                          ? 'bg-red-300'
                          : isCompleted
                            ? 'bg-green-500'
                            : 'bg-gray-300'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <div className="mb-4">
          <p className="text-sm text-gray-600">Current Status</p>
          <p className="text-2xl font-bold text-black">{statusConfig[status].label}</p>
        </div>

        {status === 'cancelled' && (
          <p className="text-sm text-red-600 font-semibold">This order has been cancelled.</p>
        )}

        {status === 'pending' && (
          <p className="text-sm text-gray-600">
            Your order has been placed and is waiting for merchant confirmation.
          </p>
        )}

        {status === 'confirmed' && (
          <p className="text-sm text-gray-600">
            Your order is confirmed and being prepared for dispatch.
          </p>
        )}

        {status === 'packed' && (
          <p className="text-sm text-gray-600">
            Your order has been packed and is ready for handoff.
          </p>
        )}

        {status === 'dispatched' && (
          <p className="text-sm text-gray-600">
            Your order is on the road and heading toward the destination.
          </p>
        )}

        {status === 'out_for_delivery' && (
          <p className="text-sm text-gray-600">
            Your order is out for delivery and should arrive soon.
          </p>
        )}

        {status === 'delivered' && (
          <p className="text-sm text-gray-600">
            Order delivered successfully! Please verify the package and leave feedback.
          </p>
        )}

        {status === 'returned' && (
          <p className="text-sm text-gray-600">
            The order was returned. Refund processing will be shown below if applicable.
          </p>
        )}

        {status === 'refunded' && (
          <p className="text-sm text-gray-600">
            Refund completed successfully.
          </p>
        )}
      </div>

      {showActions && (
        <div className="flex flex-col gap-3 sm:flex-row">
          {statusFlow[status]?.nextStatus && (
            <button
              onClick={() => handleStatusChange(statusFlow[status].nextStatus!)}
              className="flex-1 px-4 py-2 bg-black text-white rounded-lg font-bold text-sm hover:bg-gray-800 transition-colors"
            >
              Mark as {statusConfig[statusFlow[status].nextStatus!].label}
            </button>
          )}

          {statusFlow[status]?.canCancel && (
            <button
              onClick={handleCancel}
              className="flex-1 px-4 py-2 bg-red-100 text-red-600 rounded-lg font-bold text-sm hover:bg-red-200 transition-colors border border-red-200"
            >
              Cancel Order
            </button>
          )}
        </div>
      )}
    </div>
  );
}
