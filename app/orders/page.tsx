'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useUser, RedirectToSignIn, useSession } from '@clerk/nextjs';
import { useStore } from '@/store';
import OrderStatusFlow from '@/components/OrderStatusFlow';
import OrderTrackingTimeline from '@/components/OrderTrackingTimeline';
import CancelOrderModal from '@/components/CancelOrderModal';
import { API_BASE_URL } from '@/lib/api.config';
import ReviewModal from '@/components/ReviewModal';
import ReviewImageGallery from '@/components/ReviewImageGallery';
import type { Order, OrderItem } from '@/types';

function OrdersContent({ userId }: { userId: string }) {
  const { showToast } = useStore();
  const { session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpenFor, setModalOpenFor] = useState<string | null>(null);
  const [pendingCancelOrderId, setPendingCancelOrderId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | Order['status']>('all');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [activeReviewItem, setActiveReviewItem] = useState<{ orderId: string; item: OrderItem } | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const getAuthToken = async () => {
    const clerkToken = await session?.getToken?.().catch(() => null);
    const storedToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    return clerkToken || storedToken;
  };

  const readErrorMessage = async (response: Response, fallbackMessage: string) => {
    try {
      const payload = await response.json();
      return payload?.error || payload?.message || payload?.details || fallbackMessage;
    } catch {
      return fallbackMessage;
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = await getAuthToken();
        if (!token) return;

        const response = await fetch(
          `${API_BASE_URL}/orders`,
          {
            method: 'GET',
            mode: 'cors',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(await readErrorMessage(response, 'Failed to fetch orders'));
        }
        const data = await response.json();
        setOrders(data);
      } catch (error) {
        console.error('Fetch orders error:', error);
        showToast('Failed to load orders', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [session, showToast]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        !searchTerm ||
        JSON.stringify(order).toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, filterStatus]);

  const canCancel = (status: Order['status']) => ['pending', 'confirmed', 'packed'].includes(status);

  const openReviewModal = (orderId: string, item: OrderItem) => {
    setActiveReviewItem({ orderId, item });
    setReviewModalOpen(true);
  };

  const closeReviewModal = () => {
    setReviewModalOpen(false);
    setActiveReviewItem(null);
  };

  const submitReview = async ({ rating, title, review, reviewImages }: { rating: number; title: string; review: string; reviewImages: string[] }) => {
    if (!activeReviewItem) return;
    if (!activeReviewItem.item.id || !activeReviewItem.item.product_id) {
      showToast('Unable to submit review. Missing product or order item reference.', 'error');
      return;
    }

    try {
      setSubmittingReview(true);
      const token = await getAuthToken();
      if (!token) throw new Error('Authentication required');

      const orderItemId = String(activeReviewItem.item.id);
      const productId = String(activeReviewItem.item.product_id);
      const imagesToSend = reviewImages.filter((img) => typeof img === 'string');

      const response = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderItemId,
          productId,
          rating,
          title,
          review,
          review_images: imagesToSend.length > 0 ? imagesToSend : undefined,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.details || payload.error || payload.message || 'Failed to submit review');

      const isRatingOnly = !review && imagesToSend.length === 0;
      showToast(isRatingOnly ? 'Thank you! Your rating has been submitted.' : 'Review submitted successfully', 'success');
      if (typeof window !== 'undefined') {
        const reviewMeta = {
          productId: activeReviewItem.item.product_id,
          averageRating: payload.averageRating || 0,
          totalReviews: payload.totalReviews || 0,
        };
        window.localStorage.setItem(`review-metadata:${activeReviewItem.item.product_id}`, JSON.stringify(reviewMeta));
        window.dispatchEvent(new CustomEvent('reviews:updated', { detail: reviewMeta }));
      }
      closeReviewModal();

      const refreshed = await fetch(`${API_BASE_URL}/orders`, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (refreshed.ok) {
        const updatedOrders = await refreshed.json();
        setOrders(updatedOrders);
      }
    } catch (error) {
      console.error('Review submit error:', error);
      showToast(error instanceof Error ? error.message : 'Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full pt-[72px] min-h-screen bg-white flex items-center justify-center">
        <p className="text-xl text-gray-600">Loading orders...</p>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="w-full pt-[72px] min-h-screen bg-white">
        <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-10">
          <h1 className="font-display text-4xl uppercase mb-8" style={{ letterSpacing: '0.04em' }}>
            My Orders
          </h1>
          <div className="text-center py-20">
            <p className="text-xl text-gray-600 mb-4">You haven't placed any orders yet</p>
            <p className="text-gray-500">Shop now and track your deliveries here.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pt-[72px] min-h-screen bg-white">
      <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-10">
        <div className="mb-10">
          <h1 className="font-display text-4xl uppercase mb-3" style={{ letterSpacing: '0.04em' }}>
            My Orders
          </h1>
          <p className="text-gray-500">Track orders, request cancellations, and review delivery status.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_220px] mb-8">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search orders, products, payment method, or status"
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="packed">Packed</option>
            <option value="dispatched">Dispatched</option>
            <option value="out_for_delivery">Out for delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="returned">Returned</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <div className="space-y-8">
          {filteredOrders.map((order) => {
            const deliveryDate = order.estimated_delivery_date || order.createdAt || order.created_at || '';

            return (
              <div key={order.id} className="bg-gray-50 border border-gray-200 rounded-3xl p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-gray-400">Order ID</p>
                    <h2 className="text-xl font-semibold break-all">{order.id}</h2>
                    <p className="text-sm text-gray-500 mt-1">Seller: {order.seller_name || 'SHDWMEN'}</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-right w-full lg:w-auto">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[0.18em]">Placed</p>
                      <p className="font-semibold">{new Date(order.createdAt || order.created_at || '').toLocaleDateString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[0.18em]">Delivery</p>
                      <p className="font-semibold">{deliveryDate ? new Date(deliveryDate).toLocaleDateString('en-IN') : 'Pending'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[0.18em]">Payment</p>
                      <p className="font-semibold uppercase">{order.payment_method || 'cod'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[0.18em]">Total</p>
                      <p className="font-semibold">₹{(order.totalAmount || order.total_amount || 0).toLocaleString('en-IN')}</p>
                      {Number((order as any).shipping_fee) > 0 && (
                        <p className="text-xs text-gray-500">includes ₹{Number((order as any).shipping_fee).toLocaleString('en-IN')} delivery</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-4 text-sm font-semibold">
                  <a href={`/messages?order=${order.id}`} className="underline">Need help with this order?</a>
                  {order.status === 'delivered' &&
                    Date.now() - new Date((order as any).delivered_at || 0).getTime() <= 7 * 86400000 && (
                      <a href={`/messages?order=${order.id}&topic=return`} className="underline">Request a return</a>
                    )}
                </div>

                <div className="space-y-4 mb-6">
                  {(order.items || []).map((item, idx) => (
                    <div key={`${order.id}-${item.product_id}-${item.id || item.quantity}-${idx}`} className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-gray-200 bg-white p-4">
                      <Link href={`/product/${item.product_id}`} aria-label={`View ${item.product_name || 'product'}`} className="block w-full sm:w-24 h-32 sm:h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        {item.product_image ? (
                          <img src={item.product_image} alt={item.product_name || 'Product'} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No image</div>
                        )}
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h3 className="font-semibold text-black">{item.product_name || `Product ${item.product_id}`}</h3>
                            <p className="text-sm text-gray-500">Seller: {order.seller_name || 'SHDWMEN'}</p>
                            <p className="text-sm text-gray-500">Size: {item.size || 'One size'}{item.color ? ` | Color: ${item.color}` : ''}</p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="text-sm text-gray-500">Qty {item.quantity}</p>
                            <p className="font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                          </div>
                        </div>

                        {order.status === 'delivered' ? (
                          <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                            {item.reviewed ? (
                              <div className="space-y-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                  <div>
                                    <p className="text-sm font-semibold text-gray-800">Your review is live</p>
                                    <p className="text-sm text-gray-500">{item.review_title || 'Thanks for sharing your feedback.'}</p>
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => openReviewModal(order.id, item)}
                                      className="rounded-full border border-black px-4 py-2 text-sm font-semibold text-black transition hover:bg-black hover:text-white"
                                    >
                                      Edit review
                                    </button>
                                  </div>
                                </div>
                                {Array.isArray(item.review_images) && item.review_images.length > 0 ? (
                                  <div>
                                    <ReviewImageGallery images={item.review_images} limit={6} />
                                  </div>
                                ) : null}
                              </div>
                            ) : (
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                  <div className="flex items-center gap-1 text-accent">
                                    {Array.from({ length: 5 }).map((_, starIndex) => (
                                      <span key={starIndex}>★</span>
                                    ))}
                                  </div>
                                  <p className="mt-1 text-sm font-semibold text-gray-800">Rate this product</p>
                                  <p className="text-sm text-gray-500">Share your honest feedback after delivery.</p>
                                </div>
                                <button
                                  onClick={() => openReviewModal(order.id, item)}
                                  className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800"
                                >
                                  Write Review
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="mt-4 rounded-2xl border border-dashed border-gray-200 bg-white/70 p-4 text-sm text-gray-500">
                            You can review this product after delivery.
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <OrderTrackingTimeline order={order} />

                <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-gray-600">
                    <p>Refund status: {order.refund_status || 'not applicable'}</p>
                    {order.refund_status && (
                      <p className="mt-1">Refund will be credited within 7–14 business days.</p>
                    )}
                  </div>

                  {canCancel(order.status) ? (
                    <>
                      <button
                        onClick={() => {
                          setPendingCancelOrderId(order.id);
                          setModalOpenFor(order.id);
                        }}
                        className="px-5 py-3 bg-red-600 text-white rounded-2xl text-sm font-semibold hover:bg-red-700 transition-colors"
                      >
                        Cancel Order
                      </button>
                      <CancelOrderModal
                        isOpen={modalOpenFor === order.id}
                        onClose={() => {
                          setModalOpenFor(null);
                          setPendingCancelOrderId(null);
                        }}
                        onConfirm={async (reasonType, reasonText) => {
                          try {
                            const token = await getAuthToken();
                            if (!token || !pendingCancelOrderId) return;

                            const confirmMsg = `Are you sure you want to cancel this order?\nOnline payment refunds may take 7-14 business days. COD orders will be cancelled immediately.`;
                            if (!window.confirm(confirmMsg)) return;

                            const response = await fetch(`${API_BASE_URL}/orders/${pendingCancelOrderId}/cancel`, {
                              method: 'POST',
                              mode: 'cors',
                              headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`,
                              },
                              body: JSON.stringify({ cancelReason: reasonText || reasonType, cancelReasonType: reasonType }),
                            });

                            if (!response.ok) throw new Error('Failed to cancel order');
                            showToast('Order cancelled successfully', 'success');

                            const listResponse = await fetch(`${API_BASE_URL}/orders`, {
                              method: 'GET',
                              mode: 'cors',
                              headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`,
                              },
                            });
                            const updatedOrders = await listResponse.json();
                            setOrders(updatedOrders);
                          } catch (err) {
                            console.error('Cancel error', err);
                            showToast('Failed to cancel order', 'error');
                          } finally {
                            setModalOpenFor(null);
                            setPendingCancelOrderId(null);
                          }
                        }}
                      />
                    </>
                  ) : (
                    <button disabled className="px-5 py-3 bg-gray-200 text-gray-400 rounded-2xl text-sm font-semibold cursor-not-allowed">
                      Cancellation unavailable
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {filteredOrders.length === 0 && (
            <div className="rounded-3xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
              No orders match your filters.
            </div>
          )}
        </div>
      </div>

      <div className="pb-10 text-center">
        <a href="/messages" className="text-sm font-semibold underline">Need help with an order? Message us</a>
      </div>

      <ReviewModal
        open={reviewModalOpen}
        loading={submittingReview}
        initialValues={activeReviewItem?.item ? {
          rating: activeReviewItem.item.review_rating || 5,
          title: activeReviewItem.item.review_title || '',
          review: activeReviewItem.item.review_comment || '',
          reviewImages: activeReviewItem.item.review_images || [],
        } : undefined}
        onClose={closeReviewModal}
        onSubmit={submitReview}
      />
    </div>
  );
}

export default function OrdersPage() {
  const { user, isLoaded } = useUser();

  if (!isLoaded)
    return (
      <div className="w-full pt-[72px] min-h-screen bg-white flex items-center justify-center">
        <p className="text-xl text-gray-600">Loading orders...</p>
      </div>
    );
  if (!user) return <RedirectToSignIn />;

  return <OrdersContent userId={user.id} />;
}
