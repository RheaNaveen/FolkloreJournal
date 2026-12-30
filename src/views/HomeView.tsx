import { SafeImage } from '../components/SafeImage';
import { useJournal } from '../store/JournalContext';

export function HomeView() {
  const { state, stats, navigate } = useJournal();

  const recentDishes = state.dishes.slice(0, 3);
  const favouriteDishes = state.dishes.filter((d) => d.isFavourite).slice(0, 2);
  const wishlistPreview = state.wishlist.slice(0, 2);
  const stayMemory =
    state.experiences.find((e) => e.isMemoryHighlight) ??
    state.experiences.find((e) => e.category === 'stay');

  return (
    <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* Welcome Hero */}
      <section className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-gutter-md lg:gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs max-w-xl">
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-deep-ink text-balance">
            Your little world of flavours.
          </h1>
          <p className="font-body text-body-md lg:text-body-lg text-ink-muted text-pretty">
            A private scrapbook of every memorable plate, quiet café corner, and weekend stay worth
            remembering.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('add', { prefill: { mode: 'dining' } })}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-lg hover:bg-juicy-coral hover:text-on-juicy-coral transition-colors duration-state-change cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            add_circle
          </span>
          <span>Add an Experience</span>
        </button>
      </section>

      {/* Summary Cards */}
      <section aria-label="Journal summary" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md">
        <button
          type="button"
          onClick={() => navigate('journal')}
          className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs text-left hover:border-juicy-coral transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-sm lg:text-label-md text-ink-muted">
              Places visited
            </span>
            <span
              className="hidden sm:inline-block material-symbols-outlined text-fresh-teal text-title-lg"
              aria-hidden="true"
            >
              location_on
            </span>
          </div>
          <span className="font-display text-headline-md lg:text-headline-lg text-deep-ink tabular-nums">
            {stats.placesVisited}
          </span>
          <span className="hidden sm:inline font-body text-body-sm text-ink-muted">
            Across {stats.citiesCount} {stats.citiesCount === 1 ? 'city' : 'cities'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('compare')}
          className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs text-left hover:border-juicy-coral transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-sm lg:text-label-md text-ink-muted">
              Dishes tried
            </span>
            <span
              className="hidden sm:inline-block material-symbols-outlined text-juicy-coral text-title-lg"
              aria-hidden="true"
            >
              restaurant
            </span>
          </div>
          <span className="font-display text-headline-md lg:text-headline-lg text-deep-ink tabular-nums">
            {stats.dishesTried}
          </span>
          <span className="hidden sm:inline font-body text-body-sm text-ink-muted">
            {stats.wouldOrderAgainPct}% would order again
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('journal')}
          className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs text-left hover:border-juicy-coral transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-sm lg:text-label-md text-ink-muted">
              Experiences saved
            </span>
            <span
              className="hidden sm:inline-block material-symbols-outlined text-berry-pink text-title-lg"
              aria-hidden="true"
            >
              menu_book
            </span>
          </div>
          <span className="font-display text-headline-md lg:text-headline-lg text-deep-ink tabular-nums">
            {stats.experiencesSaved}
          </span>
          <span className="hidden sm:inline font-body text-body-sm text-ink-muted">
            {stats.diningCount} dining · {stats.stayCount} {stats.stayCount === 1 ? 'stay' : 'stays'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('favourites')}
          className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs text-left hover:border-juicy-coral transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-sm lg:text-label-md text-ink-muted">
              Average rating
            </span>
            <span
              className="hidden sm:inline-block material-symbols-outlined material-fill text-mango-yellow text-title-lg"
              aria-hidden="true"
            >
              star
            </span>
          </div>
          <span className="font-display text-headline-md lg:text-headline-lg text-deep-ink tabular-nums">
            {stats.averageRating}
            <span className="sm:hidden text-mango-yellow ml-1">★</span>
          </span>
          <span className="hidden sm:inline font-body text-body-sm text-ink-muted">
            Personal taste score
          </span>
        </button>
      </section>

      {/* Recently Savoured */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-deep-ink">
            Recently Savoured
          </h2>
          <button
            type="button"
            onClick={() => navigate('journal')}
            className="font-label text-label-md lg:text-label-lg text-coral-deep hover:underline cursor-pointer"
          >
            View all in journal
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {recentDishes.map((dish) => (
            <button
              key={dish.id}
              type="button"
              onClick={() =>
                navigate('dish-review', { dishId: dish.id, placeId: dish.placeId })
              }
              className="bg-surface rounded-md border border-surface-border overflow-hidden flex flex-col text-left hover:-translate-y-0.5 hover:border-juicy-coral transition-transform duration-state-change h-full cursor-pointer"
            >
              <SafeImage
                src={dish.imageUrl}
                alt={dish.name}
                className="w-full h-44 lg:h-48 object-cover"
              />
              <div className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between w-full">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-mango-tint text-on-mango-yellow font-label text-label-sm">
                      <span
                        className="material-symbols-outlined material-fill text-body-sm"
                        aria-hidden="true"
                      >
                        star
                      </span>
                      {dish.rating.toFixed(1)}
                    </span>
                    <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                      ₹{dish.price}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md lg:text-title-lg text-deep-ink">
                    {dish.name}
                  </h3>
                  <p className="font-body text-body-sm text-ink-muted">
                    {dish.placeName} · {dish.city}
                  </p>
                </div>
                <p className="font-body text-body-md text-ink-muted line-clamp-2">
                  &ldquo;{dish.shortQuote}&rdquo;
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Editorial Split: All-Time Favourites + Monthly Food Journal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        <section className="lg:col-span-2 bg-surface rounded-md border border-surface-border p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-deep-ink">
              Your All-Time Favourites
            </h2>
            <button
              type="button"
              onClick={() => navigate('favourites')}
              className="font-label text-label-md text-berry-deep hover:underline cursor-pointer"
            >
              See all {stats.favouritesCount}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {favouriteDishes.map((dish) => (
              <button
                key={dish.id}
                type="button"
                onClick={() =>
                  navigate('dish-review', { dishId: dish.id, placeId: dish.placeId })
                }
                className="flex items-center gap-gutter-md p-gutter-sm rounded-stitch bg-surface-warm text-left hover:bg-coral-tint transition-colors cursor-pointer"
              >
                <SafeImage
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="w-16 h-16 rounded-stitch object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-deep-ink truncate">{dish.name}</h3>
                  <p className="font-body text-body-sm text-ink-muted truncate">
                    {dish.placeName} · ₹{dish.price}
                  </p>
                  <span className="font-label text-label-sm text-coral-deep">
                    {dish.rating.toFixed(1)} ★ · {dish.tags[0] ?? 'Favourite'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-surface rounded-md border border-surface-border p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-md text-teal-deep">December Notebook</span>
            <h2 className="font-headline text-headline-sm text-deep-ink mt-1">Monthly Journal</h2>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between py-2 border-b border-surface-border">
              <span className="font-body text-body-md text-ink-muted">Meals logged</span>
              <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                {stats.monthlyEntries} entries
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-surface-border">
              <span className="font-body text-body-md text-ink-muted">Total spent</span>
              <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                ₹{stats.monthlySpent.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="font-body text-body-md text-ink-muted">Top city</span>
              <span className="font-label text-label-md text-deep-ink">{stats.topCity}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Split: Places on Your Wishlist + Memories Worth Keeping */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <section className="bg-surface rounded-md border border-surface-border p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-deep-ink">
              Places on Your Wishlist
            </h2>
            <button
              type="button"
              onClick={() => navigate('wishlist')}
              className="font-label text-label-md text-berry-deep hover:underline cursor-pointer"
            >
              Manage wishlist
            </button>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            {wishlistPreview.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate('wishlist')}
                className={`flex items-center justify-between gap-gutter-sm p-gutter-md rounded-stitch text-left cursor-pointer hover:opacity-95 transition-opacity ${
                  idx === 0 ? 'bg-berry-tint' : 'bg-surface-warm'
                }`}
              >
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-deep-ink truncate">{item.name}</h3>
                  <p className="font-body text-body-sm text-ink-muted truncate">
                    {item.placeOrLocation} · {item.plannedLabel}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full bg-surface font-label text-label-sm shrink-0 ${
                    idx === 0 ? 'text-berry-deep' : 'text-deep-ink'
                  }`}
                >
                  {item.priority}
                </span>
              </button>
            ))}
          </div>
        </section>

        {stayMemory && (
          <section className="bg-surface rounded-md border border-surface-border p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-deep-ink">
                Memories Worth Keeping
              </h2>
              <span className="font-label text-label-sm text-ink-muted">
                {stayMemory.memoryLabel ?? stayMemory.dateLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('hotels', { placeId: stayMemory.placeId })}
              className="flex flex-col sm:flex-row gap-gutter-md sm:items-center text-left group cursor-pointer"
            >
              <SafeImage
                src={stayMemory.imageUrl}
                alt={stayMemory.placeName}
                fallbackIcon="hotel"
                className="w-full sm:w-28 h-36 sm:h-24 rounded-stitch object-cover shrink-0"
              />
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-teal-deep">
                  Hotel &amp; Stay · {stayMemory.dateLabel}
                </span>
                <h3 className="font-title text-title-md text-deep-ink group-hover:text-coral-deep transition-colors">
                  {stayMemory.title}
                </h3>
                <p className="font-body text-body-sm text-ink-muted">
                  &ldquo;{stayMemory.summaryNote}&rdquo;
                </p>
              </div>
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
