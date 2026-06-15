'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useMerchantStore } from '@/store';
import { useOrderStore } from '@/store';
import { useRouter } from 'next/navigation';

export default function MerchantFeedback() {
  const { merchant, isLoggedIn } = useMerchantStore();
  const { reviews, deleteReview } = useOrderStore();
  const router = useRouter();
  const [filterRating, setFilterRating] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReview, setSelectedReview] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/merchant/login');
    }
  }, [isLoggedIn, router]);

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRating = filterRating === 'all' || review.rating.toString() === filterRating;
    return matchesSearch && matchesRating;
  });

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-400';
    if (rating >= 3) return 'text-yellow-400';
    return 'text-red-400';
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={star <= rating ? 'text-yellow-400' : 'text-gray-600'}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  if (!merchant) return null;

  return (
    <div className="min-h-screen bg-black px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-accent mb-2">
          Customer Feedback
        </h1>
        <p className="text-gray-400">View and manage product reviews</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded p-4">
          <p className="text-gray-400 text-sm mb-2">Total Reviews</p>
          <p className="text-3xl font-bold text-white">{reviews.length}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded p-4">
          <p className="text-gray-400 text-sm mb-2">Average Rating</p>
          <div className="flex items-center gap-2">
            <p className={`text-3xl font-bold ${getRatingColor(parseFloat(averageRating as any))}`}>
              {averageRating}
            </p>
            <div className="text-lg">{renderStars(Math.round(parseFloat(averageRating as any)))}</div>
          </div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded p-4">
          <p className="text-gray-400 text-sm mb-2">5-Star Reviews</p>
          <p className="text-3xl font-bold text-green-400">
            {reviews.filter((r) => r.rating === 5).length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Search reviews..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
        />
        <select
          value={filterRating}
          onChange={(e) => setFilterRating(e.target.value)}
          className="px-4 py-3 bg-gray-900 border border-gray-800 text-white focus:outline-none focus:border-accent transition-colors"
        >
          <option value="all">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.length > 0 ? (
          filteredReviews.map((review) => (
            <div key={review.id} className="bg-gray-900 border border-gray-800 rounded-lg p-6 hover:border-accent/50 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                <div className="flex-1">
                  <h3 className="text-white font-semibold mb-2">{review.userName}</h3>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-lg">{renderStars(review.rating)}</div>
                    <span className={`text-sm font-semibold ${getRatingColor(review.rating)}`}>
                      {review.rating.toFixed(1)} out of 5
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs mb-3">
                    {new Date(review.createdAt).toLocaleDateString()} • Product ID: {review.productId}
                  </p>
                </div>
                <button
                  onClick={() => deleteReview(review.id)}
                  className="px-3 py-1 text-xs bg-red-900/20 text-red-400 hover:bg-red-900/40 transition-colors rounded whitespace-nowrap"
                >
                  Delete
                </button>
              </div>

              <p className="text-gray-300 text-sm bg-gray-800 p-3 rounded mb-4">
                {review.comment}
              </p>

              <button
                onClick={() => setSelectedReview(selectedReview === review.id ? null : review.id)}
                className="text-accent hover:text-accent/80 text-sm transition-colors"
              >
                {selectedReview === review.id ? '- Hide Reply' : '+ Reply to Review'}
              </button>

              {selectedReview === review.id && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <textarea
                    placeholder="Write a merchant reply to this review..."
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors resize-none"
                    rows={3}
                  />
                  <button className="mt-3 px-4 py-2 bg-accent text-black text-sm font-semibold hover:bg-accent/90 transition-colors">
                    Send Reply
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-10 bg-gray-900/50 border border-gray-800 rounded">
            <p className="text-gray-400">
              {reviews.length === 0 ? 'No reviews yet' : 'No reviews match your filters.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
