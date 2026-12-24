'use client';

import { useState } from 'react';
import HelpfulButton from '@/components/HelpfulButton';
import ReviewImageGallery from '@/components/ReviewImageGallery';
import type { ProductReview } from '@/types';

const FIRST = 4;
const MORE = 10;
const LONG_TEXT = 180;

type Filter = 'all' | 'photos' | 1 | 2 | 3 | 4 | 5;
type Sort = 'newest' | 'helpful' | 'highest' | 'lowest';

const stars = (rating: number) => '★★★★★'.slice(0, rating);
const hasPhotos = (review: ProductReview) => Boolean(review.reviewImages?.length);

function ReviewRow({ review }: { review: ProductReview }) {
  const [expanded, setExpanded] = useState(false);
  const long = (review.comment?.length || 0) > LONG_TEXT;

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-accent" aria-label={`${review.rating} out of 5 stars`}>{stars(review.rating)}</span>
        <span className="text-sm font-semibold text-black">{review.userName || 'Anonymous Customer'}</span>
        {review.isVerifiedPurchase ? <span className="text-xs font-semibold text-green-700">✔ Verified Purchase</span> : null}
        <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString('en-IN')}</span>
      </div>
      {review.title ? <p className="mt-1 text-sm font-semibold text-gray-800">{review.title}</p> : null}
      {review.comment ? (
        <p className="mt-1 text-sm leading-6 text-gray-600 break-words">
          {long && !expanded ? `${review.comment.slice(0, LONG_TEXT).trimEnd()}… ` : `${review.comment} `}
          {long ? (
            <button type="button" onClick={() => setExpanded(!expanded)} className="font-semibold text-black underline">
              {expanded ? 'Less' : 'Read more'}
            </button>
          ) : null}
        </p>
      ) : null}
      {hasPhotos(review) ? <ReviewImageGallery images={review.reviewImages} limit={4} /> : null}
      {(review.replies || []).map((reply) => (
        <p key={reply.id} className="mt-2 rounded-xl bg-gray-50 px-3 py-2 text-sm text-gray-600">
          <span className="font-semibold text-gray-800">SHDWMEN replied: </span>{reply.message}
        </p>
      ))}
      <div className="mt-2">
        <HelpfulButton reviewId={review.id} count={review.helpfulCount} />
      </div>
    </li>
  );
}

export default function ProductReviews({ reviews }: { reviews: ProductReview[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('newest');
  const [visible, setVisible] = useState(FIRST);

  const matching = reviews
    .filter((r) => filter === 'all' || (filter === 'photos' ? hasPhotos(r) : r.rating === filter))
    .sort((a, b) => {
      const newest = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sort === 'helpful') return (b.helpfulCount || 0) - (a.helpfulCount || 0) || newest;
      if (sort === 'highest') return b.rating - a.rating || newest;
      if (sort === 'lowest') return a.rating - b.rating || newest;
      return newest;
    });

  const choose = (next: Filter) => {
    setFilter(next === filter ? 'all' : next);
    setVisible(FIRST);
  };
  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-semibold ${active ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-700 hover:border-black'}`;
  const photoCount = reviews.filter(hasPhotos).length;

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = reviews.filter((r) => r.rating === star).length;
          return (
            <button
              key={star}
              type="button"
              disabled={!count}
              aria-pressed={filter === star}
              aria-label={`Show ${star} star reviews (${count})`}
              onClick={() => choose(star as Filter)}
              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-sm disabled:opacity-40 ${filter === star ? 'bg-white font-semibold shadow-sm' : 'hover:bg-white'}`}
            >
              <span className="w-7 text-left">{star}★</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                <span className="block h-full bg-accent" style={{ width: `${(count / reviews.length) * 100}%` }} />
              </span>
              <span className="w-7 text-right text-gray-500">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => choose('all')} className={chip(filter === 'all')}>All ({reviews.length})</button>
            {photoCount ? (
              <button type="button" onClick={() => choose('photos')} className={chip(filter === 'photos')}>With photos ({photoCount})</button>
            ) : null}
          </div>
          <select
            aria-label="Sort reviews"
            value={sort}
            onChange={(e) => { setSort(e.target.value as Sort); setVisible(FIRST); }}
            className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="helpful">Most helpful</option>
            <option value="highest">Highest rating</option>
            <option value="lowest">Lowest rating</option>
          </select>
        </div>

        <ul className="mt-2 divide-y divide-gray-200">
          {matching.slice(0, visible).map((review) => <ReviewRow key={review.id} review={review} />)}
        </ul>

        {matching.length > FIRST ? (
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4">
            {visible < matching.length ? (
              <button type="button" onClick={() => setVisible(visible + MORE)} className={chip(false)}>
                Show more ({matching.length - visible} left)
              </button>
            ) : null}
            {visible > FIRST ? (
              <button type="button" onClick={() => setVisible(FIRST)} className={chip(false)}>Show less</button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
