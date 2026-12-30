import { useMemo } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useJournal } from '../store/JournalContext';

const QUICK_RECALL = ['cheesecake', 'too sweet', 'Chennai', 'Never again'];

export function SearchView() {
  const { state, globalSearchQuery, setGlobalSearchQuery, navigate } = useJournal();

  const q = globalSearchQuery.trim().toLowerCase();

  const results = useMemo(() => {
    const dishes = state.dishes.filter((d) => {
      if (!q) return true;
      const hay = `${d.name} ${d.placeName} ${d.city} ${d.notes} ${d.shortQuote} ${d.tags.join(
        ' '
      )} ${d.orderAgain}`.toLowerCase();
      return hay.includes(q);
    });

    const places = state.places.filter((p) => {
      if (!q) return true;
      const hay = `${p.name} ${p.city} ${p.address} ${p.notes} ${p.subtitleTag}`.toLowerCase();
      return hay.includes(q);
    });

    const experiences = state.experiences.filter((e) => {
      if (!q) return true;
      const hay = `${e.title} ${e.placeName} ${e.city} ${e.summaryNote} ${e.dateLabel}`.toLowerCase();
      return hay.includes(q);
    });

    const wishlist = state.wishlist.filter((w) => {
      if (!q) return true;
      const hay = `${w.name} ${w.placeOrLocation} ${w.city} ${w.notes} ${w.priority}`.toLowerCase();
      return hay.includes(q);
    });

    return { dishes, places, experiences, wishlist };
  }, [state, q]);

  return (
    <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* Memory Search Bar */}
      <section className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
        <h1 className="font-headline text-headline-md lg:text-headline-lg text-deep-ink">
          Find Any Flavour Memory
        </h1>
        <label className="relative flex items-center">
          <span
            className="material-symbols-outlined text-coral-deep absolute left-4 pointer-events-none text-title-lg"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            placeholder="Search dishes, places, cities, notes, or tags..."
            className="w-full rounded-full bg-vanilla-cream border border-surface-border pl-12 pr-gutter-lg py-3 font-body text-body-md lg:text-body-lg text-deep-ink focus:border-juicy-coral focus:ring-1 focus:ring-juicy-coral outline-none"
          />
        </label>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-ink-muted">Quick recall:</span>
          {QUICK_RECALL.map((term) => {
            const active = globalSearchQuery.toLowerCase() === term.toLowerCase();
            return (
              <button
                key={term}
                type="button"
                onClick={() => setGlobalSearchQuery(term)}
                className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-coral-tint text-coral-deep'
                    : 'bg-surface-warm text-deep-ink hover:bg-coral-tint hover:text-coral-deep'
                }`}
              >
                {term}
              </button>
            );
          })}
          {globalSearchQuery && (
            <button
              type="button"
              onClick={() => setGlobalSearchQuery('')}
              className="px-3 py-1 rounded-full bg-surface border border-surface-border text-ink-muted font-label text-label-sm hover:text-deep-ink cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </section>

      {/* Grouped Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg lg:gap-gutter-xl">
        {/* Dishes */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-deep-ink">
            Dishes ({results.dishes.length})
          </h2>
          {results.dishes.length === 0 ? (
            <div className="bg-surface rounded-md border border-surface-border p-gutter-md text-ink-muted font-body text-body-sm">
              No dishes matched &ldquo;{globalSearchQuery}&rdquo;.
            </div>
          ) : (
            results.dishes.map((dish) => (
              <button
                key={dish.id}
                type="button"
                onClick={() =>
                  navigate('dish-review', { dishId: dish.id, placeId: dish.placeId })
                }
                className="bg-surface rounded-md border border-surface-border p-gutter-md flex items-center gap-gutter-md text-left hover:border-juicy-coral transition-colors cursor-pointer"
              >
                <SafeImage
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="w-20 h-20 rounded-stitch object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-title text-title-md text-deep-ink truncate">{dish.name}</h3>
                  <p className="font-body text-body-sm text-ink-muted">
                    {dish.placeName} · {dish.city} · ₹{dish.price}
                  </p>
                  <p className="font-body text-body-sm text-ink-muted mt-1 line-clamp-2">
                    {dish.rating.toFixed(1)} ★ · &ldquo;{dish.shortQuote}&rdquo;
                  </p>
                </div>
              </button>
            ))
          )}
        </section>

        {/* Places, Past Experiences & Wishlist */}
        <div className="flex flex-col gap-gutter-lg">
          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-deep-ink">
              Places ({results.places.length})
            </h2>
            {results.places.length === 0 ? (
              <div className="bg-surface rounded-md border border-surface-border p-gutter-md text-ink-muted font-body text-body-sm">
                No places matched &ldquo;{globalSearchQuery}&rdquo;.
              </div>
            ) : (
              results.places.slice(0, 4).map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() =>
                    place.category === 'stay'
                      ? navigate('hotels', { placeId: place.id })
                      : navigate('place-detail', { placeId: place.id })
                  }
                  className="bg-surface rounded-md border border-surface-border p-gutter-md flex items-center justify-between gap-gutter-sm text-left hover:border-juicy-coral transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-deep-ink truncate">
                      {place.name}
                    </h3>
                    <p className="font-body text-body-sm text-ink-muted truncate">
                      {place.city} · {place.visitCount}{' '}
                      {place.visitCount === 1 ? 'visit' : 'visits'} ·{' '}
                      {place.overallRating.toFixed(1)} ★
                    </p>
                  </div>
                  <span className="font-label text-label-md text-coral-deep shrink-0">
                    View place
                  </span>
                </button>
              ))
            )}
          </section>

          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-deep-ink">
              Past Experiences ({results.experiences.length})
            </h2>
            {results.experiences.length === 0 ? (
              <div className="bg-surface rounded-md border border-surface-border p-gutter-md text-ink-muted font-body text-body-sm">
                No past experiences matched &ldquo;{globalSearchQuery}&rdquo;.
              </div>
            ) : (
              results.experiences.slice(0, 3).map((exp) => (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() =>
                    exp.category === 'stay'
                      ? navigate('hotels', { placeId: exp.placeId })
                      : navigate('place-detail', { placeId: exp.placeId })
                  }
                  className="bg-surface rounded-md border border-surface-border p-gutter-md text-left hover:border-juicy-coral transition-colors cursor-pointer"
                >
                  <span className="font-mono text-body-sm text-ink-muted">{exp.dateLabel}</span>
                  <h3 className="font-title text-title-md text-deep-ink">{exp.title}</h3>
                  <p className="font-body text-body-sm text-ink-muted">
                    &ldquo;{exp.summaryNote}&rdquo;
                  </p>
                </button>
              ))
            )}
          </section>

          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-deep-ink">
              Wishlist ({results.wishlist.length})
            </h2>
            {results.wishlist.length === 0 ? (
              <div className="bg-surface rounded-md border border-surface-border p-gutter-md text-ink-muted font-body text-body-sm">
                No wishlist items matched &ldquo;{globalSearchQuery}&rdquo;.
              </div>
            ) : (
              results.wishlist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate('wishlist')}
                  className="bg-berry-tint rounded-md border border-surface-border p-gutter-md flex items-center justify-between gap-gutter-sm text-left hover:border-berry-pink transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-deep-ink truncate">
                      {item.name}
                    </h3>
                    <p className="font-body text-body-sm text-ink-muted truncate">
                      {item.placeOrLocation} · {item.priority}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-surface text-berry-deep font-label text-label-sm shrink-0">
                    Saved
                  </span>
                </button>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
