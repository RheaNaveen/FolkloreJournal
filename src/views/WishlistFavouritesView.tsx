import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { IMAGES } from '../data/seedData';
import { useJournal } from '../store/JournalContext';
import type { EntryCategory } from '../types';

type FavTab = 'dishes' | 'restaurants' | 'desserts' | 'stays';

export function WishlistFavouritesView({ initialFocus }: { initialFocus: 'wishlist' | 'favourites' }) {
  const {
    state,
    navigate,
    addWishlistItem,
    removeWishlistItem,
    toggleDishFavourite,
    togglePlaceFavourite,
  } = useJournal();

  const [favTab, setFavTab] = useState<FavTab>('dishes');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add wishlist form
  const [newKind, setNewKind] = useState<'place' | 'dish'>('place');
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newCity, setNewCity] = useState('Bengaluru');
  const [newPriority, setNewPriority] = useState<'Must Visit' | 'Must Try' | 'Someday'>(
    'Must Visit'
  );
  const [newNotes, setNewNotes] = useState('');

  const placesToVisit = state.wishlist.filter((w) => w.kind === 'place');
  const dishesToTry = state.wishlist.filter((w) => w.kind === 'dish');

  const favDishes = state.dishes.filter((d) => d.isFavourite && d.category === 'dish');
  const favDesserts = state.dishes.filter((d) => d.isFavourite && d.category === 'dessert');
  const favRestaurants = state.places.filter(
    (p) => p.isFavourite && (p.category === 'restaurant' || p.category === 'cafe')
  );
  const favStays = state.places.filter((p) => p.isFavourite && p.category === 'stay');

  const handleAddWishlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const category: EntryCategory =
      newKind === 'place' && newName.toLowerCase().includes('villa') ? 'stay' : 'restaurant';
    addWishlistItem({
      kind: newKind,
      name: newName.trim(),
      placeOrLocation: newLocation.trim() || newCity.trim(),
      city: newCity.trim() || 'Bengaluru',
      priority: newPriority,
      plannedLabel: 'Saved to try next',
      notes: newNotes.trim() || 'Added to your Forklore wishlist.',
      imageUrl: newKind === 'place' ? IMAGES.stayResort : IMAGES.dishMomos,
      category,
    });
    setNewName('');
    setNewLocation('');
    setNewNotes('');
    setShowAddModal(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md lg:text-headline-lg text-deep-ink">
            {initialFocus === 'favourites'
              ? 'Your Personal Favourites'
              : 'Wishlist & Personal Favourites'}
          </h1>
          <p className="font-body text-body-md text-ink-muted">
            Places and dishes you want to try next, alongside your all-time loved entries.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-berry-deep text-on-berry-deep font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            add_circle
          </span>
          Add to Wishlist
        </button>
      </div>

      {/* Wishlist Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg lg:gap-gutter-xl">
        {/* Places to Visit */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-deep-ink">Places to Visit</h2>
          {placesToVisit.length === 0 ? (
            <div className="bg-surface rounded-md border border-surface-border p-gutter-lg text-ink-muted font-body text-body-sm">
              No places saved yet. Add your next café or coastal getaway.
            </div>
          ) : (
            placesToVisit.map((item) => (
              <article
                key={item.id}
                className="bg-surface rounded-md border border-surface-border overflow-hidden flex flex-col"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.name}
                  fallbackIcon="hotel"
                  className="w-full h-40 object-cover"
                />
                <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-berry-tint text-berry-deep font-label text-label-sm">
                      {item.priority}
                    </span>
                    <span className="font-mono text-body-sm text-ink-muted">
                      {item.plannedLabel}
                    </span>
                  </div>
                  <h3 className="font-title text-title-lg text-deep-ink">{item.name}</h3>
                  <p className="font-body text-body-sm text-ink-muted">{item.placeOrLocation}</p>
                  <p className="font-body text-body-md text-ink-muted">&ldquo;{item.notes}&rdquo;</p>
                  <div className="pt-gutter-sm border-t border-surface-border flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => removeWishlistItem(item.id)}
                      className="font-label text-label-sm text-ink-muted hover:text-error cursor-pointer"
                    >
                      Remove
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('add', {
                          prefill: {
                            mode: item.category === 'stay' ? 'stay' : 'dining',
                            placeName: item.name,
                            city: item.city,
                            address: item.placeOrLocation,
                            wishlistId: item.id,
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full bg-teal-tint text-teal-deep font-label text-label-md hover:opacity-90 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        check_circle
                      </span>
                      Mark as Tried &amp; Log
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Dishes to Try */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-deep-ink">Dishes to Try</h2>
          {dishesToTry.length === 0 ? (
            <div className="bg-surface rounded-md border border-surface-border p-gutter-lg text-ink-muted font-body text-body-sm">
              No dishes on your try-next list yet.
            </div>
          ) : (
            dishesToTry.map((item) => (
              <article
                key={item.id}
                className="bg-surface rounded-md border border-surface-border p-gutter-md flex items-center gap-gutter-md"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-stitch object-cover shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        item.priority === 'Someday'
                          ? 'bg-surface-warm text-ink-muted'
                          : 'bg-coral-tint text-coral-deep'
                      }`}
                    >
                      {item.priority}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('add', {
                          prefill: {
                            mode: 'dining',
                            placeName: item.placeOrLocation.split('·')[0].trim(),
                            city: item.city,
                            dishName: item.name,
                            wishlistId: item.id,
                          },
                        })
                      }
                      className="font-label text-label-sm sm:text-label-md text-teal-deep hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Mark as Tried
                    </button>
                  </div>
                  <h3 className="font-title text-title-md text-deep-ink truncate">{item.name}</h3>
                  <p className="font-body text-body-sm text-ink-muted truncate">
                    {item.placeOrLocation}
                  </p>
                  <p className="font-body text-body-sm text-ink-muted line-clamp-2">
                    &ldquo;{item.notes}&rdquo;
                  </p>
                </div>
              </article>
            ))
          )}
        </section>
      </div>

      {/* All-Time Favourites */}
      <section className="flex flex-col gap-gutter-md pt-gutter-md border-t border-surface-border">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-md text-deep-ink">All-Time Favourites</h2>
          <div className="flex flex-wrap gap-gutter-sm">
            {(
              [
                { id: 'dishes', label: `Dishes (${favDishes.length})` },
                { id: 'restaurants', label: `Restaurants (${favRestaurants.length})` },
                { id: 'desserts', label: `Desserts (${favDesserts.length})` },
                { id: 'stays', label: `Hotels & Resorts (${favStays.length})` },
              ] as Array<{ id: FavTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={favTab === tab.id}
                onClick={() => setFavTab(tab.id)}
                className={`px-3 py-1.5 rounded-full font-label text-label-md border transition-colors cursor-pointer whitespace-nowrap ${
                  favTab === tab.id
                    ? 'bg-berry-tint text-berry-deep border-berry-pink'
                    : 'bg-surface border-surface-border text-deep-ink hover:bg-surface-warm'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {(favTab === 'dishes' || favTab === 'desserts') && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg">
            {(favTab === 'dishes' ? favDishes : favDesserts).map((dish) => (
              <article
                key={dish.id}
                className="bg-surface rounded-md border border-surface-border overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() =>
                    navigate('dish-review', { dishId: dish.id, placeId: dish.placeId })
                  }
                  className="text-left cursor-pointer"
                >
                  <SafeImage
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-full h-40 object-cover"
                  />
                </button>
                <div className="p-gutter-md flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-coral-deep tabular-nums">
                      {dish.rating.toFixed(1)} ★ Favourite{' '}
                      {dish.category === 'dessert' ? 'Dessert' : 'Dish'}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${dish.name} from favourites`}
                      onClick={() => toggleDishFavourite(dish.id)}
                      className="text-berry-pink cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined material-fill text-title-md"
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                    </button>
                  </div>
                  <h3 className="font-title text-title-md text-deep-ink">{dish.name}</h3>
                  <p className="font-body text-body-sm text-ink-muted tabular-nums">
                    {dish.placeName} · ₹{dish.price}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        {(favTab === 'restaurants' || favTab === 'stays') && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg">
            {(favTab === 'restaurants' ? favRestaurants : favStays).map((place) => (
              <article
                key={place.id}
                className="bg-surface rounded-md border border-surface-border overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() =>
                    place.category === 'stay'
                      ? navigate('hotels', { placeId: place.id })
                      : navigate('place-detail', { placeId: place.id })
                  }
                  className="text-left cursor-pointer"
                >
                  <SafeImage
                    src={place.imageUrl}
                    alt={place.name}
                    fallbackIcon={place.category === 'stay' ? 'hotel' : 'restaurant'}
                    className="w-full h-40 object-cover"
                  />
                </button>
                <div className="p-gutter-md flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-coral-deep tabular-nums">
                      {place.overallRating.toFixed(1)} ★ {place.subtitleTag}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${place.name} from favourites`}
                      onClick={() => togglePlaceFavourite(place.id)}
                      className="text-berry-pink cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined material-fill text-title-md"
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                    </button>
                  </div>
                  <h3 className="font-title text-title-md text-deep-ink">{place.name}</h3>
                  <p className="font-body text-body-sm text-ink-muted">
                    {place.city} · {place.visitCount} {place.visitCount === 1 ? 'visit' : 'visits'}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Add to Wishlist Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add to wishlist"
          className="fixed inset-0 z-50 bg-deep-ink/40 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddWishlist}
            className="bg-surface rounded-lg border border-surface-border p-gutter-lg w-full max-w-md flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-deep-ink">Add to Wishlist</h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAddModal(false)}
                className="text-ink-muted hover:text-deep-ink cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-surface-warm p-1 rounded-full">
              <button
                type="button"
                onClick={() => {
                  setNewKind('place');
                  setNewPriority('Must Visit');
                }}
                className={`py-1.5 rounded-full font-label text-label-md cursor-pointer ${
                  newKind === 'place' ? 'bg-surface text-berry-deep' : 'text-ink-muted'
                }`}
              >
                Place / Stay
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewKind('dish');
                  setNewPriority('Must Try');
                }}
                className={`py-1.5 rounded-full font-label text-label-md cursor-pointer ${
                  newKind === 'dish' ? 'bg-surface text-coral-deep' : 'text-ink-muted'
                }`}
              >
                Dish to Try
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">Name</span>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={newKind === 'place' ? 'e.g. Subko Coffee Roasters' : 'e.g. Truffle Ramen'}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
              />
            </label>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-ink-muted">City</span>
                <input
                  type="text"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-ink-muted">Priority</span>
                <select
                  value={newPriority}
                  onChange={(e) =>
                    setNewPriority(e.target.value as 'Must Visit' | 'Must Try' | 'Someday')
                  }
                  className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
                >
                  <option value="Must Visit">Must Visit</option>
                  <option value="Must Try">Must Try</option>
                  <option value="Someday">Someday</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">
                {newKind === 'place' ? 'Neighbourhood / Address' : 'Restaurant / Spot'}
              </span>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="Where to find it"
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">Personal Note</span>
              <textarea
                rows={2}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Who recommended it, or what to order..."
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-gutter-md py-2 rounded-full bg-surface border border-surface-border font-label text-label-md text-deep-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-lg py-2 rounded-full bg-berry-deep text-on-berry-deep font-label text-label-md cursor-pointer"
              >
                Save Item
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
