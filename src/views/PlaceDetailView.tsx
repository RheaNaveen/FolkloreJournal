import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useJournal } from '../store/JournalContext';

export function PlaceDetailView() {
  const { state, selectedPlaceId, navigate, togglePlaceFavourite, updatePlaceNotes } =
    useJournal();

  const place = state.places.find((p) => p.id === selectedPlaceId) ?? state.places[0];
  const placeDishes = state.dishes.filter((d) => d.placeId === place.id);

  const [editingNotes, setEditingNotes] = useState(false);
  const [draftNotes, setDraftNotes] = useState(place.notes);

  const handleSaveNotes = () => {
    updatePlaceNotes(place.id, draftNotes);
    setEditingNotes(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* Place Hero Banner */}
      <section className="bg-surface rounded-md border border-surface-border overflow-hidden">
        <SafeImage
          src={place.imageUrl}
          alt={place.name}
          fallbackIcon={place.category === 'stay' ? 'hotel' : 'restaurant'}
          className="w-full h-48 lg:h-64 object-cover"
        />
        <div className="p-gutter-md lg:p-gutter-xl flex flex-wrap items-start justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                  place.category === 'cafe'
                    ? 'bg-mango-tint text-on-mango-yellow'
                    : place.category === 'stay'
                      ? 'bg-teal-tint text-teal-deep'
                      : 'bg-coral-tint text-coral-deep'
                }`}
              >
                {place.subtitleTag}
              </span>
              <span className="font-label text-label-sm text-teal-deep">
                {place.visitCount} {place.visitCount === 1 ? 'Visit' : 'Visits'} Logged
              </span>
              <button
                type="button"
                onClick={() => togglePlaceFavourite(place.id)}
                className="inline-flex items-center gap-1 font-label text-label-sm text-berry-deep hover:underline cursor-pointer"
              >
                <span
                  className={`material-symbols-outlined text-body-lg ${
                    place.isFavourite ? 'material-fill text-berry-pink' : 'text-ink-muted'
                  }`}
                  aria-hidden="true"
                >
                  favorite
                </span>
                {place.isFavourite ? 'Favourited' : 'Favourite'}
              </button>
            </div>
            <h1 className="font-headline text-headline-md lg:text-headline-lg text-deep-ink">
              {place.name}
            </h1>
            <p className="font-body text-body-sm lg:text-body-md text-ink-muted flex items-center gap-1.5">
              <span
                className="material-symbols-outlined text-body-lg text-fresh-teal shrink-0"
                aria-hidden="true"
              >
                location_on
              </span>
              <span>{place.address}</span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm lg:gap-gutter-md bg-surface-warm p-gutter-sm lg:p-gutter-md rounded-md w-full sm:w-auto">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-ink-muted">Rating</span>
              <span className="font-display text-title-md lg:text-headline-sm text-deep-ink tabular-nums">
                {place.overallRating.toFixed(1)} ★
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-ink-muted">Visits</span>
              <span className="font-display text-title-md lg:text-headline-sm text-deep-ink tabular-nums">
                {place.visitCount}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-ink-muted">Spent</span>
              <span className="font-mono text-title-md lg:text-headline-sm text-deep-ink tabular-nums">
                ₹{place.totalSpent.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Dishes Tried + Notes & Visit History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl">
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-deep-ink">
              All Dishes Tried Here
            </h2>
            <button
              type="button"
              onClick={() =>
                navigate('add', {
                  prefill: {
                    mode: place.category === 'stay' ? 'stay' : 'dining',
                    placeName: place.name,
                    city: place.city,
                    address: place.address,
                  },
                })
              }
              className="font-label text-label-md text-coral-deep hover:underline cursor-pointer"
            >
              + Add dish
            </button>
          </div>

          {placeDishes.length === 0 ? (
            <div className="bg-surface rounded-md border border-surface-border p-gutter-lg text-ink-muted font-body text-body-md">
              No individual dishes logged for this place yet. Tap &ldquo;Log Another Visit&rdquo;
              to add dishes or scan a receipt.
            </div>
          ) : (
            placeDishes.map((dish) => {
              const isDisliked = dish.rating <= 2.5 || dish.orderAgain === 'Never again';
              const tagLabel = isDisliked
                ? `Disliked${dish.tags[0] ? ` · ${dish.tags[0]}` : ''}`
                : dish.isFavourite
                  ? 'Favourite Dish'
                  : dish.tags[0] ?? 'Worth the price';
              return (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() =>
                    navigate('dish-review', { dishId: dish.id, placeId: place.id })
                  }
                  className="bg-surface rounded-md border border-surface-border p-gutter-sm lg:p-gutter-md flex items-center gap-gutter-sm lg:gap-gutter-md text-left hover:border-juicy-coral transition-colors cursor-pointer"
                >
                  <SafeImage
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-16 h-16 lg:w-20 lg:h-20 rounded-stitch object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-title-md text-deep-ink truncate">
                        {dish.name}
                      </h3>
                      <span className="font-mono text-mono-md text-deep-ink tabular-nums shrink-0">
                        ₹{dish.price}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-ink-muted">
                      Tried {dish.dateLabel} · {dish.rating.toFixed(1)} ★ ·{' '}
                      {dish.orderAgain === 'Definitely'
                        ? 'Definitely again'
                        : dish.orderAgain === 'Maybe'
                          ? 'Maybe'
                          : 'Never again'}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        isDisliked
                          ? 'bg-berry-tint text-berry-deep'
                          : dish.isFavourite
                            ? 'bg-coral-tint text-coral-deep'
                            : 'bg-teal-tint text-teal-deep'
                      }`}
                    >
                      {tagLabel}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </section>

        <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-deep-ink">
                Personal Place Notes
              </h2>
              {!editingNotes && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftNotes(place.notes);
                    setEditingNotes(true);
                  }}
                  className="font-label text-label-sm text-coral-deep hover:underline cursor-pointer"
                >
                  Edit
                </button>
              )}
            </div>
            {editingNotes ? (
              <div className="flex flex-col gap-gutter-sm">
                <textarea
                  rows={4}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  className="w-full rounded-stitch bg-vanilla-cream border border-surface-border p-gutter-sm font-body text-body-md text-deep-ink outline-none focus:border-juicy-coral"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingNotes(false)}
                    className="px-gutter-md py-1.5 rounded-full bg-surface border border-surface-border font-label text-label-sm text-deep-ink cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="px-gutter-md py-1.5 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-sm cursor-pointer"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            ) : (
              <p className="font-body text-body-md text-ink-muted">&ldquo;{place.notes}&rdquo;</p>
            )}
          </section>

          <section className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-deep-ink">
              Visit &amp; Spending History
            </h2>
            <div className="flex flex-col">
              {place.visits.map((visit, idx) => (
                <div
                  key={visit.id}
                  className={`flex items-center justify-between py-2 ${
                    idx < place.visits.length - 1 ? 'border-b border-surface-border' : ''
                  }`}
                >
                  <div>
                    <p className="font-label text-label-md text-deep-ink">{visit.dateLabel}</p>
                    <p className="font-body text-body-sm text-ink-muted">{visit.context}</p>
                  </div>
                  <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                    ₹{visit.spent.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
