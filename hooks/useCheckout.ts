import { useCallback } from 'react';
import { useSession } from '@clerk/nextjs';
import { useStore } from '@/store';
import { API_BASE_URL } from '@/lib/api.config';

interface CheckoutError {
  field?: string;
  message: string;
}

export function useCheckout() {
  const { session } = useSession();
  const { clearCart, showToast } = useStore();

  const createRazorpayOrder = useCallback(
    async (amount: number, items: any[], shippingAddress: any) => {
      const token = await session?.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${API_BASE_URL}/payments/razorpay/create-order`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: amount * 100,
            items,
            shipping_address: shippingAddress,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to create payment order');
      }

      return await response.json();
    },
    [session]
  );

  const verifyRazorpayPayment = useCallback(
    async (razorpayData: any, items: any[], shippingAddress: any) => {
      const token = await session?.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${API_BASE_URL}/payments/razorpay/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            razorpay_order_id: razorpayData.razorpay_order_id,
            razorpay_payment_id: razorpayData.razorpay_payment_id,
            razorpay_signature: razorpayData.razorpay_signature,
            items,
            shipping_address: shippingAddress,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || 'Payment verification failed');
      }

      return await response.json();
    },
    [session]
  );

  const createCODOrder = useCallback(
    async (items: any[], shippingAddress: any) => {
      const token = await session?.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${API_BASE_URL}/orders`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            items,
            shipping_address: shippingAddress,
            paymentMethod: 'COD',
            paymentStatus: 'PENDING',
            paymentId: null,
            razorpayOrderId: null,
            razorpaySignature: null,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to place order');
      }

      return await response.json();
    },
    [session]
  );

  return {
    createRazorpayOrder,
    verifyRazorpayPayment,
    createCODOrder,
  };
}
