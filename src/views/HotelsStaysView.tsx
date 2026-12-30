import { SafeImage } from '../components/SafeImage';
import { useJournal } from '../store/JournalContext';

export function HotelsStaysView() {
  const { state, selectedPlaceId, navigate } = useJournal();

  const stays = state.places.filter((p) => p.category === 'stay');
  const featuredStay = stays.find((s) => s.id === selectedPlaceId) ?? stays[0];

  if (!featuredStay) {
    return (
      <div className="bg-surface rounded-md border border-surface-border p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
        <span className="material-symbols-outlined text-4xl text-fresh-teal" aria-hidden="true">
          hotel
        </span>
        <h1 className="font-headline text-headline-sm text-deep-ink">No stays logged yet</h1>
        <p className="font-body text-body-md text-ink-muted max-w-md">
          Save weekend retreats, boutique hotels, and memorable breakfasts in your private stay
          journal.
        </p>
        <button
          type="button"
          onClick={() => navigate('add', { prefill: { mode: 'stay' } })}
          className="px-gutter-lg py-2.5 rounded-full bg-teal-deep text-on-teal-deep font-label text-label-lg cursor-pointer"
        >
          Log Your First Stay
        </button>
      </div>
    );
  }

  const ratings = featuredStay.stayRatings ?? {
    room: featuredStay.overallRating,
    cleanliness: featuredStay.overallRating,
    staff: featuredStay.overallRating,
    food: featuredStay.overallRating,
    amenities: featuredStay.overallRating,
    location: featuredStay.overallRating,
  };

  const otherStays = stays.filter((s) => s.id !== featuredStay.id);

  return (
    <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* Featured Stay Journal Entry */}
      <section className="bg-surface rounded-md border border-surface-border overflow-hidden">
        <SafeImage
          src={featuredStay.imageUrl}
          alt={featuredStay.name}
          fallbackIcon="hotel"
          className="w-full h-56 lg:h-64 object-cover"
        />
        <div className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-start justify-between gap-gutter-md">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-2.5 py-0.5 rounded-full bg-teal-tint text-teal-deep font-label text-label-sm">
                  {featuredStay.subtitleTag || 'Resort Stay'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-mango-tint text-on-mango-yellow font-label text-label-sm tabular-nums">
                  {featuredStay.overallRating.toFixed(1)} ★ Overall
                </span>
              </div>
              <h1 className="font-headline text-headline-md lg:text-headline-lg text-deep-ink mt-1">
                {featuredStay.name}
              </h1>
              <p className="font-body text-body-md text-ink-muted">
                {featuredStay.address}
                {featuredStay.roomType ? ` · ${featuredStay.roomType}` : ''}
              </p>
            </div>

            <div className="flex flex-col sm:items-end">
              <span className="font-label text-label-sm text-ink-muted">Total Stay Spending</span>
              <span className="font-mono text-headline-md text-deep-ink tabular-nums">
                ₹{featuredStay.totalSpent.toLocaleString('en-IN')}
              </span>
              <span className="font-body text-body-sm text-ink-muted">
                {featuredStay.checkInOut ?? featuredStay.lastDateLabel}
              </span>
            </div>
          </div>

          {/* Category-Specific Stay Ratings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md bg-surface-warm p-gutter-md lg:p-gutter-lg rounded-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-deep-ink">Room experience</span>
              <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                {ratings.room.toFixed(1)} ★
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-deep-ink">Cleanliness</span>
              <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                {ratings.cleanliness.toFixed(1)} ★
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-deep-ink">Staff &amp; service</span>
              <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                {ratings.staff.toFixed(1)} ★
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-deep-ink">Food &amp; breakfast</span>
              <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                {ratings.food.toFixed(1)} ★
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-deep-ink">Amenities</span>
              <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                {ratings.amenities.toFixed(1)} ★
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-deep-ink">Location</span>
              <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                {ratings.location.toFixed(1)} ★
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-surface-border">
            <p className="font-body text-body-md text-deep-ink max-w-2xl">
              &ldquo;{featuredStay.stayQuote || featuredStay.notes}&rdquo;
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-body text-body-sm text-ink-muted">Would stay again?</span>
              <span
                className={`px-3 py-1 rounded-full font-label text-label-md ${
                  featuredStay.wouldStayAgain === 'Never again'
                    ? 'bg-berry-deep text-on-berry-deep'
                    : featuredStay.wouldStayAgain === 'Maybe'
                      ? 'bg-mango-yellow text-on-mango-yellow'
                      : 'bg-teal-deep text-on-teal-deep'
                }`}
              >
                {featuredStay.wouldStayAgain ?? 'Definitely'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Other Logged Stays */}
      {otherStays.length > 0 && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-deep-ink">More Saved Stays</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {otherStays.map((stay) => (
              <button
                key={stay.id}
                type="button"
                onClick={() => navigate('hotels', { placeId: stay.id })}
                className="bg-surface rounded-md border border-surface-border overflow-hidden text-left hover:border-fresh-teal transition-colors cursor-pointer"
              >
                <SafeImage
                  src={stay.imageUrl}
                  alt={stay.name}
                  fallbackIcon="hotel"
                  className="w-full h-36 object-cover"
                />
                <div className="p-gutter-md flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-teal-deep tabular-nums">
                      {stay.overallRating.toFixed(1)} ★ Stay
                    </span>
                    <span className="font-mono text-body-sm text-deep-ink tabular-nums">
                      ₹{stay.totalSpent.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-deep-ink">{stay.name}</h3>
                  <p className="font-body text-body-sm text-ink-muted">{stay.city}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
