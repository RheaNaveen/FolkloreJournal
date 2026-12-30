import { useEffect, useState } from 'react';
import { ForkloreMark } from '../components/ForkloreLogo';
import { SafeImage } from '../components/SafeImage';
import { useJournal } from '../store/JournalContext';
import type { OrderAgainVerdict } from '../types';
import { downloadDishReviewCard } from '../utils/shareCard';

const ALL_TAGS = [
  'Must try',
  'Perfectly cooked',
  'Worth the price',
  'Great portion',
  'Too spicy',
  'Overpriced',
];

function ratingDescription(rating: number): string {
  if (rating >= 4.8) return 'Absolutely loved it';
  if (rating >= 4.0) return 'Really good';
  if (rating >= 3.0) return 'Average';
  if (rating >= 2.0) return "Didn't like it";
  return 'Terrible';
}

export function DishReviewView() {
  const { state, selectedDishId, saveDishReview, toggleDishFavourite, showToast } = useJournal();
  const dish = state.dishes.find((d) => d.id === selectedDishId) ?? state.dishes[0];

  const [rating, setRating] = useState(dish.rating);
  const [notes, setNotes] = useState(dish.notes);
  const [tags, setTags] = useState<string[]>(dish.tags);
  const [orderAgain, setOrderAgain] = useState<OrderAgainVerdict>(dish.orderAgain);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setRating(dish.rating);
    setNotes(dish.notes);
    setTags(dish.tags);
    setOrderAgain(dish.orderAgain);
  }, [dish]);

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = () => {
    saveDishReview(dish.id, { rating, notes, tags, orderAgain });
  };

  const shareText = `${dish.name} at ${dish.placeName}, ${dish.city} — ${rating.toFixed(
    1
  )} ★ (₹${dish.price}) · "${notes.split('.')[0].trim()}." — Logged on Forklore`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Review snippet copied to clipboard.', 'teal');
    } catch {
      showToast('Could not copy automatically. Please select and copy.', 'berry');
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadDishReviewCard({
        ...dish,
        rating,
        notes,
        shortQuote: notes.split('.')[0].trim() + (notes.includes('.') ? '.' : ''),
        tags,
        orderAgain,
      });
      showToast('Shareable dish card downloaded as PNG.', 'teal');
    } catch {
      showToast('Could not generate the card image.', 'berry');
    } finally {
      setDownloading(false);
    }
  };

  const verdictLabel =
    orderAgain === 'Definitely'
      ? 'Definitely again'
      : orderAgain === 'Maybe'
        ? 'Maybe again'
        : 'Never again';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
      {/* Left: Individual Dish Review Diary */}
      <section className="lg:col-span-7 bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div className="min-w-0">
            <span className="font-label text-label-sm lg:text-label-md text-coral-deep">
              Dish Review · {dish.dateLabel}
            </span>
            <h1 className="font-headline text-headline-md lg:text-headline-lg text-deep-ink mt-0.5 lg:mt-1">
              {dish.name}
            </h1>
            <p className="font-body text-body-sm lg:text-body-md text-ink-muted">
              {dish.placeName} · {dish.city}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={dish.isFavourite ? 'Remove from favourites' : 'Add to favourites'}
                onClick={() => toggleDishFavourite(dish.id)}
                className="text-berry-pink cursor-pointer"
              >
                <span
                  className={`material-symbols-outlined text-title-lg ${
                    dish.isFavourite ? 'material-fill text-berry-pink' : 'text-ink-muted'
                  }`}
                  aria-hidden="true"
                >
                  favorite
                </span>
              </button>
              <span className="font-mono text-title-lg lg:text-headline-sm text-deep-ink tabular-nums">
                ₹{dish.price}
              </span>
            </div>
            <p className="font-body text-label-sm lg:text-body-sm text-ink-muted">
              Qty: {dish.qty}
            </p>
          </div>
        </div>

        <SafeImage
          src={dish.imageUrl}
          alt={dish.name}
          className="w-full h-48 lg:h-64 object-cover rounded-stitch"
        />

        {/* 1 to 5 Star Rating Guide */}
        <div className="flex flex-col gap-gutter-xs lg:gap-gutter-sm bg-surface-warm p-gutter-sm lg:p-gutter-md rounded-stitch">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-label text-label-md text-deep-ink">Your Personal Rating</span>
            <span className="font-label text-label-sm lg:text-label-md text-on-mango-yellow bg-mango-tint px-2.5 lg:px-3 py-0.5 rounded-full tabular-nums">
              {rating.toFixed(1)} — {ratingDescription(rating)}
            </span>
          </div>
          <div className="flex items-center gap-gutter-xs" role="group" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= Math.round(rating);
              return (
                <button
                  key={star}
                  type="button"
                  aria-label={`Rate ${star} out of 5`}
                  onClick={() => setRating(star)}
                  className="cursor-pointer hover:scale-110 transition-transform"
                >
                  <span
                    className={`material-symbols-outlined text-headline-sm lg:text-headline-md ${
                      active ? 'material-fill text-mango-yellow' : 'text-surface-border'
                    }`}
                    aria-hidden="true"
                  >
                    star
                  </span>
                </button>
              );
            })}
          </div>
          <p className="font-body text-label-sm lg:text-body-sm text-ink-muted">
            1 Terrible · 2 Didn&apos;t like it · 3 Average · 4 Really good · 5 Absolutely loved it
          </p>
        </div>

        {/* Personal Notes */}
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-deep-ink">Personal Notes</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-stitch bg-vanilla-cream border border-surface-border p-gutter-sm lg:p-gutter-md font-body text-body-md text-deep-ink focus:border-juicy-coral outline-none"
          />
        </label>

        {/* Tasting Tags */}
        <div className="flex flex-col gap-gutter-xs lg:gap-gutter-sm">
          <span className="font-label text-label-md text-deep-ink">Tasting Tags</span>
          <div className="flex flex-wrap gap-1.5 lg:gap-gutter-sm">
            {ALL_TAGS.map((tag) => {
              const active = tags.includes(tag);
              const isCoral = tag === 'Must try';
              const isNegative = tag === 'Too spicy' || tag === 'Overpriced';
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 lg:py-1.5 rounded-full font-label text-label-sm lg:text-label-md border transition-colors cursor-pointer ${
                    active
                      ? isCoral
                        ? 'bg-coral-tint text-coral-deep border-juicy-coral'
                        : isNegative
                          ? 'bg-berry-tint text-berry-deep border-berry-pink'
                          : 'bg-teal-tint text-teal-deep border-fresh-teal'
                      : 'bg-surface border-surface-border text-ink-muted hover:bg-surface-warm'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Would you order this again? */}
        <div className="flex flex-col gap-gutter-xs lg:gap-gutter-sm">
          <span className="font-label text-label-md text-deep-ink">
            Would you order this again?
          </span>
          <div className="grid grid-cols-3 gap-1.5 lg:gap-gutter-sm">
            {(['Definitely', 'Maybe', 'Never again'] as const).map((opt) => {
              const active = orderAgain === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setOrderAgain(opt)}
                  className={`py-2 lg:py-2.5 rounded-full font-label text-label-sm lg:text-label-md border transition-colors cursor-pointer ${
                    active
                      ? opt === 'Never again'
                        ? 'bg-berry-deep text-on-berry-deep border-berry-deep'
                        : opt === 'Maybe'
                          ? 'bg-mango-yellow text-on-mango-yellow border-mango-yellow'
                          : 'bg-teal-deep text-on-teal-deep border-teal-deep'
                      : 'bg-surface border-surface-border text-deep-ink hover:bg-surface-warm'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-gutter-md pt-gutter-sm border-t border-surface-border">
          <button
            type="button"
            onClick={handleSave}
            className="w-full sm:w-auto px-gutter-lg py-3 sm:py-2.5 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-lg hover:bg-juicy-coral hover:text-on-juicy-coral transition-colors cursor-pointer"
          >
            Save Dish Review
          </button>
        </div>
      </section>

      {/* Right: Shareable Individual Review Card */}
      <aside className="lg:col-span-5 flex flex-col gap-gutter-md">
        <div className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-deep-ink">
              Share This Single Review
            </h2>
            <p className="font-body text-body-sm text-ink-muted">
              Only this dish card is shared. Your private journal stays hidden.
            </p>
          </div>

          {!state.privacy.allowSingleReviewShare && (
            <div className="rounded-stitch bg-mango-tint text-on-mango-yellow p-gutter-sm font-body text-body-sm">
              Single-review sharing is currently turned off in Settings.
            </div>
          )}

          {/* Shareable Card Preview */}
          <div className="rounded-lg bg-vanilla-cream border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm lg:gap-gutter-md">
            <SafeImage
              src={dish.imageUrl}
              alt={dish.name}
              className="w-full h-40 lg:h-44 object-cover rounded-stitch"
            />
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-mango-tint text-on-mango-yellow font-label text-label-sm tabular-nums">
                  {rating.toFixed(1)} ★ · {verdictLabel}
                </span>
                <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                  ₹{dish.price}
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-deep-ink">{dish.name}</h3>
              <p className="font-body text-body-sm text-ink-muted">
                {dish.placeName} · {dish.city}
              </p>
              <p className="font-body text-body-sm lg:text-body-md text-deep-ink mt-1">
                &ldquo;{notes.split('.')[0].trim()}
                {notes.includes('.') ? '.' : ''}&rdquo;
              </p>
            </div>
            <div className="pt-gutter-sm border-t border-surface-border flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ForkloreMark className="w-4 h-4 lg:w-5 lg:h-5 text-juicy-coral" />
                <span className="font-display text-title-md text-deep-ink">Forklore</span>
              </div>
              <span className="font-body text-label-sm text-ink-muted">
                Every bite has a story.
              </span>
            </div>
          </div>

          {/* Share Controls */}
          <div className="grid grid-cols-3 gap-gutter-xs lg:gap-gutter-sm">
            <button
              type="button"
              disabled={!state.privacy.allowSingleReviewShare}
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center gap-1 py-2.5 px-2 lg:px-3 rounded-full bg-surface border border-surface-border font-label text-label-sm lg:text-label-md text-deep-ink hover:bg-surface-warm cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-body-md lg:text-body-lg" aria-hidden="true">
                content_copy
              </span>
              Copy link
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!state.privacy.allowSingleReviewShare}
              className={`inline-flex items-center justify-center gap-1 py-2.5 px-2 lg:px-3 rounded-full bg-teal-deep text-on-teal-deep font-label text-label-sm lg:text-label-md hover:opacity-90 ${
                !state.privacy.allowSingleReviewShare ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              <span className="material-symbols-outlined text-body-md lg:text-body-lg" aria-hidden="true">
                share
              </span>
              WhatsApp
            </a>
            <button
              type="button"
              disabled={downloading || !state.privacy.allowSingleReviewShare}
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-1 py-2.5 px-2 lg:px-3 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-sm lg:text-label-md hover:bg-juicy-coral hover:text-on-juicy-coral transition-colors cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-body-md lg:text-body-lg" aria-hidden="true">
                download
              </span>
              {downloading ? 'Saving...' : 'Download'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
