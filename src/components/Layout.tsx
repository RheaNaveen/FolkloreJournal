import React from 'react';
import { useJournal } from '../store/JournalContext';
import type { AppView } from '../types';
import { ForkloreMark } from './ForkloreLogo';
import { SafeImage } from './SafeImage';

interface NavItem {
  id: AppView;
  label: string;
  icon: string;
}

const SIDEBAR_NAV: NavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'journal', label: 'My Journal', icon: 'menu_book' },
  { id: 'add', label: 'Add Experience', icon: 'add_circle' },
  { id: 'search', label: 'Explore My Memories', icon: 'travel_explore' },
  { id: 'compare', label: 'Dish Comparisons', icon: 'compare_arrows' },
  { id: 'wishlist', label: 'Wishlist', icon: 'bookmark' },
  { id: 'favourites', label: 'Favourites', icon: 'star' },
  { id: 'hotels', label: 'Hotels & Stays', icon: 'hotel' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const VIEW_LABELS: Record<AppView, string> = {
  home: 'Home',
  journal: 'My Journal',
  add: 'Add Experience',
  search: 'Explore My Memories',
  compare: 'Dish Comparisons',
  wishlist: 'Wishlist & Favourites',
  favourites: 'Wishlist & Favourites',
  hotels: 'Hotels & Stays',
  settings: 'Settings & Account',
  'place-detail': 'My Journal',
  'dish-review': 'My Journal',
};

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    state,
    activeView,
    selectedPlaceId,
    globalSearchQuery,
    setGlobalSearchQuery,
    navigate,
    signOut,
    toasts,
    dismissToast,
  } = useJournal();

  const selectedPlace = state.places.find((p) => p.id === selectedPlaceId);

  const isNavActive = (itemId: AppView) => {
    if (activeView === itemId) return true;
    if (itemId === 'journal' && (activeView === 'place-detail' || activeView === 'dish-review')) {
      return true;
    }
    return false;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('search', { searchQuery: globalSearchQuery });
  };

  const showMobileBrandHeader =
    activeView !== 'place-detail' && activeView !== 'dish-review' && activeView !== 'add';

  return (
    <div className="bg-vanilla-cream text-deep-ink font-body min-h-screen flex">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-surface border-r border-surface-border min-h-screen sticky top-0 h-screen flex-col justify-between p-gutter-lg overflow-y-auto">
        <div className="flex flex-col gap-gutter-xl">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex flex-col gap-gutter-xs text-left cursor-pointer"
          >
            <div className="flex items-center gap-gutter-sm">
              <ForkloreMark className="w-7 h-7 text-juicy-coral shrink-0" />
              <span className="font-display text-headline-md text-deep-ink tracking-tight">
                Forklore
              </span>
            </div>
            <p className="font-body text-body-sm text-ink-muted">Every bite has a story.</p>
          </button>

          <nav aria-label="Primary navigation" className="flex flex-col gap-gutter-xs">
            {SIDEBAR_NAV.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-stitch font-label text-label-lg transition-colors duration-state-change text-left cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-coral-tint text-coral-deep'
                      : 'text-deep-ink hover:bg-surface-warm'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-lg shrink-0 ${
                      active ? 'material-fill text-coral-deep' : 'text-ink-muted'
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-surface-border flex items-center gap-gutter-sm text-ink-muted">
          <span
            className="material-symbols-outlined text-body-lg text-fresh-teal shrink-0"
            aria-hidden="true"
          >
            lock
          </span>
          <span className="font-body text-body-sm">Private journal by default</span>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Header */}
        <header className="hidden lg:flex px-gutter-xl py-gutter-lg border-b border-surface-border bg-vanilla-cream items-center justify-between gap-gutter-md">
          {activeView === 'place-detail' ? (
            <>
              <button
                type="button"
                onClick={() => navigate('journal')}
                className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-deep-ink hover:text-coral-deep cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  arrow_back
                </span>
                Back to My Journal
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate('add', {
                    prefill: selectedPlace
                      ? {
                          mode: selectedPlace.category === 'stay' ? 'stay' : 'dining',
                          placeName: selectedPlace.name,
                          city: selectedPlace.city,
                          address: selectedPlace.address,
                        }
                      : { mode: 'dining' },
                  })
                }
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-md hover:bg-juicy-coral hover:text-on-juicy-coral transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  add_circle
                </span>
                Log Another Visit
              </button>
            </>
          ) : activeView === 'dish-review' ? (
            <>
              <button
                type="button"
                onClick={() => navigate(selectedPlace ? 'place-detail' : 'journal')}
                className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-deep-ink hover:text-coral-deep cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  arrow_back
                </span>
                Back to {selectedPlace?.name ?? 'My Journal'}
              </button>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-surface-border font-label text-label-sm text-ink-muted">
                <span
                  className="material-symbols-outlined text-body-md text-fresh-teal"
                  aria-hidden="true"
                >
                  lock
                </span>
                Private entry
              </span>
            </>
          ) : activeView === 'settings' ? (
            <>
              <span className="font-label text-label-md text-ink-muted">
                {VIEW_LABELS[activeView]}
              </span>
              {state.profile.isSignedIn ? (
                <button
                  type="button"
                  onClick={signOut}
                  className="px-gutter-md py-2 rounded-full bg-surface border border-surface-border font-label text-label-md text-error hover:bg-coral-tint transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              ) : (
                <span className="font-label text-label-sm text-ink-muted">Signed out preview</span>
              )}
            </>
          ) : activeView === 'hotels' ? (
            <>
              <span className="font-label text-label-md text-ink-muted">
                {VIEW_LABELS[activeView]}
              </span>
              <div className="flex items-center gap-gutter-md min-w-0">
                <button
                  type="button"
                  onClick={() => navigate('add', { prefill: { mode: 'stay' } })}
                  className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-teal-deep text-on-teal-deep font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    add_circle
                  </span>
                  Log a Stay
                </button>
                <button
                  type="button"
                  onClick={() => navigate('settings')}
                  aria-label="Open profile and settings"
                  className="shrink-0 cursor-pointer rounded-full"
                >
                  <SafeImage
                    src={state.profile.avatarUrl}
                    alt={state.profile.name}
                    fallbackIcon="person"
                    className="w-10 h-10 rounded-full object-cover border border-surface-border"
                  />
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="font-label text-label-md text-ink-muted">
                  {VIEW_LABELS[activeView]}
                </span>
              </div>
              <div className="flex items-center gap-gutter-md min-w-0">
                {activeView !== 'search' && (
                  <form onSubmit={handleSearchSubmit} className="relative flex items-center w-80 min-w-0">
                    <span
                      className="material-symbols-outlined text-ink-muted absolute left-3 pointer-events-none text-title-md"
                      aria-hidden="true"
                    >
                      search
                    </span>
                    <input
                      type="search"
                      value={globalSearchQuery}
                      onChange={(e) => setGlobalSearchQuery(e.target.value)}
                      onFocus={() => {
                        if (activeView !== 'home' && activeView !== 'journal') return;
                      }}
                      placeholder={
                        activeView === 'wishlist' || activeView === 'favourites'
                          ? 'Search saved places or dishes...'
                          : 'Search dishes, places, or notes...'
                      }
                      className="w-full rounded-full bg-surface border border-surface-border pl-10 pr-gutter-md py-2 font-body text-body-md text-deep-ink placeholder:text-ink-subtle focus:border-juicy-coral focus:ring-1 focus:ring-juicy-coral outline-none"
                    />
                  </form>
                )}
                <button
                  type="button"
                  onClick={() => navigate('settings')}
                  className="flex items-center gap-gutter-sm pl-gutter-sm text-left cursor-pointer shrink-0"
                >
                  <SafeImage
                    src={state.profile.avatarUrl}
                    alt={state.profile.name}
                    fallbackIcon="person"
                    className="w-10 h-10 rounded-full object-cover border border-surface-border"
                  />
                  <div className="hidden lg:flex flex-col">
                    <span className="font-label text-label-md text-deep-ink whitespace-nowrap">
                      {state.profile.name}
                    </span>
                    <span className="font-body text-body-sm text-ink-muted whitespace-nowrap">
                      {state.profile.city.split(',')[0]}
                    </span>
                  </div>
                </button>
              </div>
            </>
          )}
        </header>

        {/* Mobile Compact Header */}
        <header className="lg:hidden sticky top-0 z-20 bg-surface border-b border-surface-border px-page-margin-mobile py-3 flex items-center justify-between gap-gutter-sm">
          {showMobileBrandHeader ? (
            <>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="flex items-center gap-gutter-sm text-left cursor-pointer min-w-0"
              >
                <ForkloreMark className="w-6 h-6 text-juicy-coral shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="font-display text-headline-sm text-deep-ink leading-none">
                    Forklore
                  </span>
                  <span className="font-body text-label-sm text-ink-muted truncate">
                    Every bite has a story.
                  </span>
                </div>
              </button>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('search')}
                  aria-label="Search memories"
                  className="w-9 h-9 rounded-full bg-surface-warm flex items-center justify-center text-deep-ink cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    search
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('settings')}
                  aria-label="Profile"
                  className="shrink-0 cursor-pointer rounded-full"
                >
                  <SafeImage
                    src={state.profile.avatarUrl}
                    alt={state.profile.name}
                    fallbackIcon="person"
                    className="w-9 h-9 rounded-full object-cover border border-surface-border"
                  />
                </button>
              </div>
            </>
          ) : activeView === 'add' ? (
            <>
              <div className="flex items-center gap-gutter-sm min-w-0">
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  aria-label="Back to Home"
                  className="w-9 h-9 rounded-full bg-surface-warm flex items-center justify-center text-deep-ink shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
                <div className="flex items-center gap-1.5 min-w-0">
                  <ForkloreMark className="w-5 h-5 text-juicy-coral shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="font-display text-title-md text-deep-ink leading-none">
                      Forklore
                    </span>
                    <span className="font-body text-label-sm text-ink-muted truncate">
                      Every bite has a story.
                    </span>
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-warm border border-surface-border font-label text-label-sm text-ink-muted shrink-0">
                <span
                  className="material-symbols-outlined text-body-md text-fresh-teal"
                  aria-hidden="true"
                >
                  lock
                </span>
                Private
              </span>
            </>
          ) : activeView === 'place-detail' ? (
            <>
              <button
                type="button"
                onClick={() => navigate('journal')}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-deep-ink cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
                My Journal
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate('add', {
                    prefill: selectedPlace
                      ? {
                          mode: selectedPlace.category === 'stay' ? 'stay' : 'dining',
                          placeName: selectedPlace.name,
                          city: selectedPlace.city,
                          address: selectedPlace.address,
                        }
                      : { mode: 'dining' },
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-sm cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  add_circle
                </span>
                Log Visit
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate(selectedPlace ? 'place-detail' : 'journal')}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-deep-ink min-w-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  arrow_back
                </span>
                <span className="truncate">{selectedPlace?.name ?? 'My Journal'}</span>
              </button>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-warm border border-surface-border font-label text-label-sm text-ink-muted shrink-0">
                <span
                  className="material-symbols-outlined text-body-md text-fresh-teal"
                  aria-hidden="true"
                >
                  lock
                </span>
                Private entry
              </span>
            </>
          )}
        </header>

        {/* Page Body */}
        <main className="flex-1 px-page-margin-mobile py-gutter-lg pb-24 lg:pb-gutter-xl lg:p-gutter-xl max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-surface border-t border-surface-border px-gutter-sm py-2 flex items-center justify-around"
      >
        <button
          type="button"
          onClick={() => navigate('home')}
          className={`flex flex-col items-center gap-0.5 cursor-pointer ${
            activeView === 'home' ? 'text-coral-deep' : 'text-ink-muted'
          }`}
        >
          <span
            className={`material-symbols-outlined text-title-lg ${
              activeView === 'home' ? 'material-fill' : ''
            }`}
            aria-hidden="true"
          >
            home
          </span>
          <span className="font-label text-label-sm">Home</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('journal')}
          className={`flex flex-col items-center gap-0.5 cursor-pointer ${
            activeView === 'journal' || activeView === 'place-detail' || activeView === 'dish-review'
              ? 'text-coral-deep'
              : 'text-ink-muted'
          }`}
        >
          <span
            className={`material-symbols-outlined text-title-lg ${
              activeView === 'journal' || activeView === 'place-detail' || activeView === 'dish-review'
                ? 'material-fill'
                : ''
            }`}
            aria-hidden="true"
          >
            menu_book
          </span>
          <span className="font-label text-label-sm">Journal</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('add', { prefill: { mode: 'dining' } })}
          className="flex flex-col items-center gap-0.5 text-coral-deep cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-headline-md material-fill"
            aria-hidden="true"
          >
            add_circle
          </span>
          <span className="font-label text-label-sm">Add</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('wishlist')}
          className={`flex flex-col items-center gap-0.5 cursor-pointer ${
            activeView === 'wishlist' || activeView === 'favourites'
              ? 'text-coral-deep'
              : 'text-ink-muted'
          }`}
        >
          <span
            className={`material-symbols-outlined text-title-lg ${
              activeView === 'wishlist' || activeView === 'favourites' ? 'material-fill' : ''
            }`}
            aria-hidden="true"
          >
            bookmark
          </span>
          <span className="font-label text-label-sm">Wishlist</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('settings')}
          className={`flex flex-col items-center gap-0.5 cursor-pointer ${
            activeView === 'settings' ? 'text-coral-deep' : 'text-ink-muted'
          }`}
        >
          <span
            className={`material-symbols-outlined text-title-lg ${
              activeView === 'settings' ? 'material-fill' : ''
            }`}
            aria-hidden="true"
          >
            person
          </span>
          <span className="font-label text-label-sm">Profile</span>
        </button>
      </nav>

      {/* Toasts */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-md border shadow-sm font-label text-label-md ${
                toast.tone === 'coral'
                  ? 'bg-coral-tint border-juicy-coral text-coral-deep'
                  : toast.tone === 'berry'
                    ? 'bg-berry-tint border-berry-pink text-berry-deep'
                    : 'bg-teal-tint border-fresh-teal text-teal-deep'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                {toast.tone === 'coral' ? 'favorite' : 'check_circle'}
              </span>
              <span className="flex-1">{toast.text}</span>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => dismissToast(toast.id)}
                className="opacity-70 hover:opacity-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
