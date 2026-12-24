'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from '@clerk/nextjs';
import { API_BASE_URL } from '@/lib/api.config';

interface ReviewModalProps {
  open: boolean;
  loading?: boolean;
  initialValues?: {
    rating?: number;
    title?: string;
    review?: string;
    reviewImages?: string[];
  };
  onClose: () => void;
  onSubmit: (payload: {
    rating: number;
    title: string;
    review: string;
    reviewImages: string[];
  }) => Promise<void> | void;
}

export default function ReviewModal({ open, loading, initialValues, onClose, onSubmit }: ReviewModalProps) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [review, setReview] = useState('');
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [imageError, setImageError] = useState('');
  const [localError, setLocalError] = useState('');
  const [uploading, setUploading] = useState(false);
  const { session } = useSession();
  const hasReviewText = review.trim().length > 0;
  const hasReviewImages = reviewImages.length > 0;

  useEffect(() => {
    if (!open) return;
    setRating(initialValues?.rating || 5);
    setTitle(initialValues?.title || '');
    setReview(initialValues?.review || '');
    setReviewImages(initialValues?.reviewImages || []);
    setLocalError('');
    setImageError('');
    // Reset only when the form opens. The parent rebuilds initialValues on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const charCount = useMemo(() => review.length, [review]);

  if (!open) return null;

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    if (files.length > 4 || reviewImages.length + files.length > 4) {
      setImageError('You can upload up to 4 images.');
      return;
    }

    const clerkToken = await session?.getToken?.().catch(() => null);
    const storedToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const token = clerkToken || storedToken;

    if (!token) {
      setImageError('Unable to authenticate image upload.');
      return;
    }

    setUploading(true);
    setImageError('');
    try {
      const formData = new FormData();
      files.slice(0, 4 - reviewImages.length).forEach((file) => formData.append('images', file));

      const response = await fetch(`${API_BASE_URL}/upload/images`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setImageError(data.error || 'Image upload failed.');
        return;
      }

      const uploaded = Array.isArray(data.images)
        ? data.images.map((item: any) => item.url || item.optimizedUrl).filter((url: string) => typeof url === 'string')
        : [];

      if (uploaded.length === 0) {
        setImageError('No uploaded images were returned.');
        return;
      }

      setReviewImages((prev) => [...prev, ...uploaded].slice(0, 4));
      setImageError('');
    } catch (error) {
      console.error('Review image upload failed:', error);
      setImageError('Image upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    const trimmedReview = review.trim();
    const hasReviewText = trimmedReview.length > 0;
    const hasReviewImages = reviewImages.length > 0;

    if (!rating) {
      setLocalError('Please select a star rating.');
      return;
    }

    if (trimmedReview.length > 1000) {
      setLocalError('Review text should be no more than 1000 characters.');
      return;
    }

    if (hasReviewImages && !hasReviewText) {
      setLocalError('Please add review text before submitting uploaded photos.');
      return;
    }

    await onSubmit({
      rating,
      title: title.trim(),
      review: trimmedReview,
      reviewImages,
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-2 py-3 sm:px-4 sm:py-6 backdrop-blur-sm">
      <div className="w-[95%] max-w-[700px] max-h-[90vh] flex flex-col overflow-hidden rounded-[28px] border border-white/20 bg-white p-4 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Verified review</p>
            <h3 className="mt-2 text-2xl font-semibold text-gray-900">Share your experience</h3>
            <p className="mt-2 text-sm text-gray-500">Only verified buyers can leave reviews after delivery.</p>
          </div>
          <button onClick={onClose} className="rounded-full border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:border-black hover:text-black">
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-5 sm:mt-6 overflow-y-auto px-0 max-h-[59vh]">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Your rating</label>
            <div className="flex flex-wrap items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="text-3xl transition-transform hover:scale-110"
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                >
                  <span className={star <= rating ? 'text-accent' : 'text-gray-300'}>★</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Title (optional)</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What stood out most?"
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Review text</label>
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Share details about fit, quality, delivery, or styling..."
              rows={4}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-black min-h-[120px] sm:min-h-[160px] resize-none"
            />
            <div className="mt-2 flex flex-col gap-1 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
              <span>{charCount}/1000 characters</span>
              <span>Photos are optional.</span>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Upload images (optional)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={uploading}
              className="w-full rounded-2xl border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600"
            />
            {uploading ? <p className="mt-2 text-sm text-gray-500">Uploading photos, please wait…</p> : null}
            {imageError ? <p className="mt-2 text-sm text-red-500">{imageError}</p> : null}
            {reviewImages.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {reviewImages.map((image, index) => (
                  <img key={`${image}-${index}`} src={image} alt={`Preview ${index + 1}`} className="h-14 w-14 rounded-xl object-cover sm:h-16 sm:w-16" />
                ))}
              </div>
            ) : null}
          </div>

          {localError ? <p className="text-sm text-red-500">{localError}</p> : null}
        </div>

        <div className="mt-4 sticky bottom-0 bg-white border-t border-gray-100 pt-4 sm:mt-6">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto rounded-2xl border border-gray-200 px-5 py-4 text-sm font-semibold text-gray-700 transition hover:border-black"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={loading || uploading}
              className="w-full sm:w-auto rounded-2xl bg-black px-5 py-4 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {uploading ? 'Uploading photos…' : loading ? 'Submitting...' : hasReviewText || hasReviewImages ? 'Submit review' : 'Submit rating'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
