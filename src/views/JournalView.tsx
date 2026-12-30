import { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useJournal } from '../store/JournalContext';
import type { EntryCategory } from '../types';

type CategoryFilter = 'all' | EntryCategory;

export function JournalView() {
  const { state, navigate } = useJournal();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [inlineSearch, setInlineSearch] = useState<string>('');

  const cities = useMemo(
    () => Array.from(new Set(state.experiences.map((e) => e.city))).sort(),
    [state.experiences]
  );

  const filtered = useMemo(() => {
    const q = inlineSearch.trim().toLowerCase();
    return state.experiences.filter((exp) => {
      if (categoryFilter !== 'all' && exp.category !== categoryFilter) return false;
      if (cityFilter !== 'all' && exp.city !== cityFilter) return false;
      if (ratingFilter === '4.5' && exp.rating < 4.5) return false;
      if (ratingFilter === '4.0' && exp.rating < 4.0) return false;
      if (q) {
        const hay = `${exp.placeName} ${exp.title} ${exp.city} ${exp.summaryNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.experiences, categoryFilter, cityFilter, ratingFilter, inlineSearch]);

  const badgeForCategory = (cat: EntryCategory) => {
    if (cat === 'cafe') {
      return { label: 'Café', classes: 'bg-mango-tint text-on-mango-yellow' };
    }
    if (cat === 'stay') {
      return { label: 'Hotel & Stay', classes: 'bg-teal-tint text-teal-deep' };
    }
    return { label: 'Restaurant', classes: 'bg-coral-tint text-coral-deep' };
  };

  return (
    <div className="flex flex-col gap-gutter-md lg:gap-gutter-lg">
      {/* Page Title & View Toggle */}
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md lg:text-headline-lg text-deep-ink">
            Personal Archive
          </h1>
          <p className="font-body text-body-sm lg:text-body-md text-ink-muted">
            {state.experiences.length} saved food, café, and stay memories with dish-by-dish notes.
          </p>
        </div>

        <div className="flex items-center gap-gutter-xs bg-surface p-1 rounded-full border border-surface-border">
          <button
            type="button"
            aria-pressed={viewMode === 'grid'}
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 lg:px-gutter-md py-1.5 lg:py-2 rounded-full font-label text-label-md transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-coral-tint text-coral-deep'
                : 'text-deep-ink hover:bg-surface-warm'
            }`}
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              grid_view
            </span>
            <span className="hidden sm:inline">Grid</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 lg:px-gutter-md py-1.5 lg:py-2 rounded-full font-label text-label-md transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-coral-tint text-coral-deep'
                : 'text-deep-ink hover:bg-surface-warm'
            }`}
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              view_list
            </span>
            <span className="hidden sm:inline">List</span>
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      <label className="relative flex items-center w-full lg:hidden">
        <span
          className="material-symbols-outlined text-ink-muted absolute left-3 pointer-events-none text-title-md"
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="search"
          value={inlineSearch}
          onChange={(e) => setInlineSearch(e.target.value)}
          placeholder="Search dishes, places, or notes..."
          className="w-full rounded-full bg-surface border border-surface-border pl-10 pr-gutter-md py-2 font-body text-body-md text-deep-ink placeholder:text-ink-subtle focus:border-juicy-coral outline-none"
        />
      </label>

      {/* Filter Bar */}
      <section
        aria-label="Journal filters"
        className="bg-surface rounded-md border border-surface-border p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {(
            [
              { id: 'all', label: `All (${state.experiences.length})` },
              { id: 'restaurant', label: 'Restaurants' },
              { id: 'cafe', label: 'Cafés' },
              { id: 'stay', label: 'Hotels & Resorts' },
            ] as Array<{ id: CategoryFilter; label: string }>
          ).map((chip) => {
            const active = categoryFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategoryFilter(chip.id)}
                className={`px-3 lg:px-gutter-md py-1.5 rounded-full font-label text-label-sm lg:text-label-md border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-coral-tint text-coral-deep border-juicy-coral'
                    : 'bg-surface text-deep-ink border-surface-border hover:bg-surface-warm'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-gutter-sm w-full sm:w-auto">
          <select
            aria-label="Filter by city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-full bg-surface-warm border border-surface-border px-gutter-md py-1.5 font-label text-label-sm lg:text-label-md text-deep-ink cursor-pointer"
          >
            <option value="all">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by rating"
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="rounded-full bg-surface-warm border border-surface-border px-gutter-md py-1.5 font-label text-label-sm lg:text-label-md text-deep-ink cursor-pointer"
          >
            <option value="all">Any rating</option>
            <option value="4.5">4.5+ stars</option>
            <option value="4.0">4.0+ stars</option>
          </select>
        </div>
      </section>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-surface rounded-md border border-surface-border p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-4xl text-ink-subtle" aria-hidden="true">
            menu_book
          </span>
          <h2 className="font-headline text-headline-sm text-deep-ink">No matching memories</h2>
          <p className="font-body text-body-md text-ink-muted">
            Try clearing your filters or log a new dining or stay experience.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setCityFilter('all');
              setRatingFilter('all');
              setInlineSearch('');
            }}
            className="mt-2 px-gutter-md py-2 rounded-full bg-coral-tint text-coral-deep font-label text-label-md cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {filtered.map((exp) => {
            const badge = badgeForCategory(exp.category);
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() =>
                  exp.category === 'stay'
                    ? navigate('hotels', { placeId: exp.placeId })
                    : navigate('place-detail', { placeId: exp.placeId })
                }
                className="bg-surface rounded-md border border-surface-border overflow-hidden flex flex-col text-left hover:-translate-y-0.5 hover:border-juicy-coral transition-transform duration-state-change h-full cursor-pointer"
              >
                <SafeImage
                  src={exp.imageUrl}
                  alt={exp.placeName}
                  fallbackIcon={exp.category === 'stay' ? 'hotel' : 'restaurant'}
                  className="w-full h-44 object-cover"
                />
                <div className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between w-full">
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badge.classes}`}>
                        {badge.label}
                      </span>
                      <span className="font-mono text-body-sm text-ink-muted tabular-nums">
                        {exp.dateLabel}
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-sm text-deep-ink">
                      {exp.placeName}
                    </h2>
                    <p className="font-body text-body-sm text-ink-muted">
                      {exp.city} ·{' '}
                      {exp.category === 'stay'
                        ? exp.stayMeta ?? 'Hotel Stay'
                        : `${exp.dishCount} ${exp.dishCount === 1 ? 'dish' : 'dishes'} reviewed`}
                    </p>
                    <p className="font-body text-body-md text-ink-muted mt-1 line-clamp-2">
                      &ldquo;{exp.summaryNote}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-gutter-sm border-t border-surface-border w-full">
                    <span className="font-label text-label-md text-deep-ink tabular-nums">
                      {exp.rating.toFixed(1)} ★ {exp.category === 'stay' ? 'Stay' : 'Personal'}
                    </span>
                    <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                      ₹{exp.totalSpent.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-sm">
          {filtered.map((exp) => {
            const badge = badgeForCategory(exp.category);
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() =>
                  exp.category === 'stay'
                    ? navigate('hotels', { placeId: exp.placeId })
                    : navigate('place-detail', { placeId: exp.placeId })
                }
                className="bg-surface rounded-md border border-surface-border p-gutter-md flex flex-col sm:flex-row sm:items-center gap-gutter-md text-left hover:border-juicy-coral transition-colors cursor-pointer"
              >
                <SafeImage
                  src={exp.imageUrl}
                  alt={exp.placeName}
                  fallbackIcon={exp.category === 'stay' ? 'hotel' : 'restaurant'}
                  className="w-full sm:w-24 h-36 sm:h-24 rounded-stitch object-cover shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badge.classes}`}>
                      {badge.label}
                    </span>
                    <span className="font-mono text-body-sm text-ink-muted tabular-nums">
                      {exp.dateLabel}
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-sm text-deep-ink">{exp.placeName}</h2>
                  <p className="font-body text-body-sm text-ink-muted">
                    {exp.city} · &ldquo;{exp.summaryNote}&rdquo;
                  </p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-surface-border">
                  <span className="font-mono text-title-md text-deep-ink tabular-nums">
                    ₹{exp.totalSpent.toLocaleString('en-IN')}
                  </span>
                  <span className="font-label text-label-md text-coral-deep tabular-nums">
                    {exp.rating.toFixed(1)} ★
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}
    </div>
  );
}
