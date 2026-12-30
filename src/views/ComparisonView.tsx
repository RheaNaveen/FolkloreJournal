import { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useJournal } from '../store/JournalContext';

export function ComparisonView() {
  const { state, navigate } = useJournal();

  const groups = useMemo(() => {
    const map = new Map<string, typeof state.dishes>();
    state.dishes.forEach((dish) => {
      const key = dish.comparisonGroup;
      if (!key) return;
      const list = map.get(key) ?? [];
      list.push(dish);
      map.set(key, list);
    });
    return Array.from(map.entries()).map(([name, items]) => ({
      name,
      items: [...items].sort((a, b) => b.rating - a.rating),
    }));
  }, [state.dishes]);

  const [selectedGroup, setSelectedGroup] = useState<string>(
    groups[0]?.name ?? 'Chicken Biryani'
  );

  const activeGroup = groups.find((g) => g.name === selectedGroup) ?? groups[0];
  const items = activeGroup?.items ?? [];

  const highestRated = items[0];
  const bestValue = useMemo(() => {
    if (items.length === 0) return undefined;
    return [...items].sort((a, b) => b.rating / Math.max(1, b.price) - a.rating / Math.max(1, a.price))[0];
  }, [items]);

  const mostTriedGroup = useMemo(
    () => [...groups].sort((a, b) => b.items.length - a.items.length)[0],
    [groups]
  );

  return (
    <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* Header & Dish Selector */}
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md lg:text-headline-lg text-deep-ink">
            Compare Your Own Tastings
          </h1>
          <p className="font-body text-body-md text-ink-muted">
            Based strictly on your personal journal entries — no public rankings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          {groups.map((group) => {
            const active = group.name === activeGroup?.name;
            return (
              <button
                key={group.name}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedGroup(group.name)}
                className={`px-gutter-md py-2 rounded-full font-label text-label-md border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-coral-tint text-coral-deep border-juicy-coral'
                    : 'bg-surface border-surface-border text-deep-ink hover:bg-surface-warm'
                }`}
              >
                {group.name} ({group.items.length})
              </button>
            );
          })}
        </div>
      </div>

      {/* Personal Highlights Strip */}
      {highestRated && bestValue && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md">
          <div className="bg-surface rounded-md border border-surface-border p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-coral-deep">Highest-rated version</span>
            <span className="font-title text-title-md text-deep-ink">
              {highestRated.placeName}
            </span>
            <span className="font-body text-body-sm text-ink-muted tabular-nums">
              {highestRated.rating.toFixed(1)} ★ · {highestRated.city}
            </span>
          </div>
          <div className="bg-surface rounded-md border border-surface-border p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-teal-deep">Best value</span>
            <span className="font-title text-title-md text-deep-ink">{bestValue.placeName}</span>
            <span className="font-mono text-body-sm text-ink-muted tabular-nums">
              ₹{bestValue.price} for {bestValue.rating.toFixed(1)} ★
            </span>
          </div>
          <div className="bg-surface rounded-md border border-surface-border p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-ink-muted">Most frequently tried</span>
            <span className="font-title text-title-md text-deep-ink">
              {mostTriedGroup?.name ?? activeGroup.name}
            </span>
            <span className="font-body text-body-sm text-ink-muted">
              {mostTriedGroup?.items.length ?? items.length} restaurants logged
            </span>
          </div>
          <div className="bg-surface rounded-md border border-surface-border p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-berry-deep">Personal favourite</span>
            <span className="font-title text-title-md text-deep-ink">
              {highestRated.placeName}
            </span>
            <span className="font-body text-body-sm text-ink-muted">
              {highestRated.orderAgain === 'Definitely' ? 'Would order again' : 'Logged tasting'}
            </span>
          </div>
        </section>
      )}

      {/* Side-by-Side Comparison Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
        {items.map((dish, idx) => {
          const isWinner = idx === 0;
          const badgeLabel =
            dish.comparisonBadge ?? (isWinner ? 'Personal Favourite' : idx === 1 ? 'Runner-up' : 'Tried once');
          const verdictClass =
            dish.orderAgain === 'Definitely'
              ? 'bg-teal-tint text-teal-deep'
              : dish.orderAgain === 'Maybe'
                ? 'bg-mango-tint text-on-mango-yellow'
                : 'bg-berry-tint text-berry-deep';

          return (
            <button
              key={dish.id}
              type="button"
              onClick={() => navigate('dish-review', { dishId: dish.id, placeId: dish.placeId })}
              className={`bg-surface rounded-md overflow-hidden flex flex-col text-left h-full cursor-pointer transition-transform hover:-translate-y-0.5 ${
                isWinner ? 'border-2 border-juicy-coral' : 'border border-surface-border'
              }`}
            >
              <SafeImage
                src={dish.imageUrl}
                alt={`${dish.name} at ${dish.placeName}`}
                className="w-full h-44 object-cover"
              />
              <div className="p-gutter-lg flex flex-col gap-gutter-md flex-1 justify-between w-full">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        isWinner
                          ? 'bg-coral-tint text-coral-deep'
                          : 'bg-surface-warm text-ink-muted'
                      }`}
                    >
                      {badgeLabel}
                    </span>
                    <span className="font-mono text-mono-md text-deep-ink tabular-nums">
                      ₹{dish.price}
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-sm text-deep-ink">
                    {dish.placeName}
                  </h2>
                  <p className="font-body text-body-sm text-ink-muted">
                    {dish.city} · {dish.dateLabel}
                  </p>
                  <div className="flex items-center gap-1 text-mango-yellow mt-1">
                    <span
                      className="material-symbols-outlined material-fill text-title-md"
                      aria-hidden="true"
                    >
                      star
                    </span>
                    <span className="font-label text-label-md text-deep-ink tabular-nums">
                      {dish.rating.toFixed(1)} / 5
                    </span>
                  </div>
                  <p className="font-body text-body-md text-ink-muted mt-1">
                    &ldquo;{dish.shortQuote}&rdquo;
                  </p>
                </div>
                <div className="pt-gutter-sm border-t border-surface-border flex items-center justify-between w-full">
                  <span className="font-body text-body-sm text-ink-muted">Order again?</span>
                  <span className={`px-3 py-0.5 rounded-full font-label text-label-sm ${verdictClass}`}>
                    {dish.orderAgain}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
