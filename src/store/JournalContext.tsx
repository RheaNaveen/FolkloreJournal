import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_SEED_STATE } from '../data/seedData';
import type {
  AddExperiencePrefill,
  AppView,
  DishEntry,
  EntryCategory,
  ExperienceEntry,
  ForkloreState,
  OrderAgainVerdict,
  PlaceEntry,
  PrivacySettings,
  UserProfile,
  WishlistItem,
} from '../types';

const STORAGE_KEY = 'forklore_journal_state_v1';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'teal' | 'coral' | 'berry';
}

interface NewExperiencePayload {
  mode: 'dining' | 'stay';
  placeName: string;
  city: string;
  address: string;
  dateLabel: string;
  taxes: number;
  category: EntryCategory;
  notes: string;
  imageUrl?: string;
  // Dining items
  items: Array<{
    name: string;
    qty: number;
    price: number;
    rating?: number;
    notes?: string;
    tags?: string[];
    orderAgain?: OrderAgainVerdict;
  }>;
  // Stay details
  roomType?: string;
  nights?: number;
  totalStayCost?: number;
  stayRatings?: {
    room: number;
    cleanliness: number;
    staff: number;
    food: number;
    amenities: number;
    location: number;
  };
  wouldStayAgain?: OrderAgainVerdict;
  wishlistIdToRemove?: string;
}

interface JournalContextValue {
  state: ForkloreState;
  activeView: AppView;
  selectedPlaceId: string;
  selectedDishId: string;
  globalSearchQuery: string;
  addPrefill: AddExperiencePrefill | null;
  toasts: ToastMessage[];
  navigate: (view: AppView, opts?: { placeId?: string; dishId?: string; searchQuery?: string; prefill?: AddExperiencePrefill | null }) => void;
  setGlobalSearchQuery: (q: string) => void;
  clearAddPrefill: () => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  // Mutations
  saveDishReview: (dishId: string, updates: Partial<Pick<DishEntry, 'rating' | 'notes' | 'shortQuote' | 'tags' | 'orderAgain' | 'isFavourite'>>) => void;
  toggleDishFavourite: (dishId: string) => void;
  togglePlaceFavourite: (placeId: string) => void;
  updatePlaceNotes: (placeId: string, notes: string) => void;
  addExperience: (payload: NewExperiencePayload) => { experienceId: string; placeId: string; firstDishId?: string };
  addWishlistItem: (item: Omit<WishlistItem, 'id'>) => void;
  removeWishlistItem: (id: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updatePrivacy: (updates: Partial<PrivacySettings>) => void;
  signOut: () => void;
  signIn: (email?: string, name?: string) => void;
  exportArchive: () => void;
  resetDemoData: () => void;
  // Derived metrics
  stats: {
    placesVisited: number;
    citiesCount: number;
    dishesTried: number;
    wouldOrderAgainPct: number;
    experiencesSaved: number;
    diningCount: number;
    stayCount: number;
    averageRating: string;
    favouritesCount: number;
    monthlyEntries: number;
    monthlySpent: number;
    topCity: string;
  };
}

const JournalContext = createContext<JournalContextValue | null>(null);

function loadState(): ForkloreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED_STATE;
    const parsed = JSON.parse(raw) as Partial<ForkloreState>;
    if (!parsed || !Array.isArray(parsed.places) || !Array.isArray(parsed.dishes)) {
      return INITIAL_SEED_STATE;
    }
    return {
      places: parsed.places,
      experiences: Array.isArray(parsed.experiences) ? parsed.experiences : INITIAL_SEED_STATE.experiences,
      dishes: parsed.dishes,
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : INITIAL_SEED_STATE.wishlist,
      profile: parsed.profile ?? INITIAL_SEED_STATE.profile,
      privacy: parsed.privacy ?? INITIAL_SEED_STATE.privacy,
    };
  } catch {
    return INITIAL_SEED_STATE;
  }
}

function makeIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatReadableDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function detectComparisonGroup(dishName: string): string | undefined {
  const lower = dishName.toLowerCase();
  if (lower.includes('biryani')) return 'Chicken Biryani';
  if (lower.includes('dosa')) return 'Masala Dosa';
  if (lower.includes('cheesecake')) return 'Cheesecake';
  return undefined;
}

export function JournalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ForkloreState>(loadState);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('place-amethyst');
  const [selectedDishId, setSelectedDishId] = useState<string>('dish-biryani-nawabs');
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('cheesecake');
  const [addPrefill, setAddPrefill] = useState<AddExperiencePrefill | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues in restricted browsers
    }
  }, [state]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'teal') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback(
    (
      view: AppView,
      opts?: { placeId?: string; dishId?: string; searchQuery?: string; prefill?: AddExperiencePrefill | null }
    ) => {
      if (opts?.placeId) setSelectedPlaceId(opts.placeId);
      if (opts?.dishId) setSelectedDishId(opts.dishId);
      if (typeof opts?.searchQuery === 'string') setGlobalSearchQuery(opts.searchQuery);
      if (opts && 'prefill' in opts) {
        setAddPrefill(opts.prefill ?? null);
      }
      setActiveView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const clearAddPrefill = useCallback(() => {
    setAddPrefill(null);
  }, []);

  const saveDishReview = useCallback(
    (
      dishId: string,
      updates: Partial<Pick<DishEntry, 'rating' | 'notes' | 'shortQuote' | 'tags' | 'orderAgain' | 'isFavourite'>>
    ) => {
      setState((prev) => ({
        ...prev,
        dishes: prev.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          const nextNotes = updates.notes ?? dish.notes;
          const nextQuote =
            updates.shortQuote ??
            (updates.notes ? updates.notes.split('.')[0].trim() + (updates.notes.includes('.') ? '.' : '') : dish.shortQuote);
          return {
            ...dish,
            ...updates,
            notes: nextNotes,
            shortQuote: nextQuote.slice(0, 120),
          };
        }),
      }));
      showToast('Dish review saved to your private journal.', 'teal');
    },
    [showToast]
  );

  const toggleDishFavourite = useCallback(
    (dishId: string) => {
      let nextState = false;
      setState((prev) => ({
        ...prev,
        dishes: prev.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          nextState = !dish.isFavourite;
          return { ...dish, isFavourite: nextState };
        }),
      }));
      showToast(nextState ? 'Added to your favourites.' : 'Removed from favourites.', nextState ? 'coral' : 'teal');
    },
    [showToast]
  );

  const togglePlaceFavourite = useCallback(
    (placeId: string) => {
      let nextState = false;
      setState((prev) => ({
        ...prev,
        places: prev.places.map((place) => {
          if (place.id !== placeId) return place;
          nextState = !place.isFavourite;
          return { ...place, isFavourite: nextState };
        }),
      }));
      showToast(nextState ? 'Place saved to favourites.' : 'Place removed from favourites.', nextState ? 'coral' : 'teal');
    },
    [showToast]
  );

  const updatePlaceNotes = useCallback(
    (placeId: string, notes: string) => {
      setState((prev) => ({
        ...prev,
        places: prev.places.map((p) => (p.id === placeId ? { ...p, notes } : p)),
      }));
      showToast('Place notes updated.', 'teal');
    },
    [showToast]
  );

  const addExperience = useCallback(
    (payload: NewExperiencePayload) => {
      const now = new Date();
      const dateIso = makeIsoDate();
      const dateLabel = payload.dateLabel.trim() || formatReadableDate(now);
      const expId = `exp-${Date.now()}`;

      const existingPlace = state.places.find(
        (p) => p.name.toLowerCase() === payload.placeName.trim().toLowerCase()
      );
      const placeId = existingPlace?.id ?? `place-${Date.now()}`;

      const cleanItems = payload.items.filter((i) => i.name.trim().length > 0);
      const subtotal = cleanItems.reduce((sum, i) => sum + i.qty * i.price, 0);
      const totalSpent =
        payload.mode === 'stay'
          ? Math.max(0, payload.totalStayCost ?? 0)
          : subtotal + Math.max(0, payload.taxes);

      const avgStayRating = payload.stayRatings
        ? Number(
            (
              (payload.stayRatings.room +
                payload.stayRatings.cleanliness +
                payload.stayRatings.staff +
                payload.stayRatings.food +
                payload.stayRatings.amenities +
                payload.stayRatings.location) /
              6
            ).toFixed(1)
          )
        : 4.5;

      const avgDishRating =
        cleanItems.length > 0
          ? Number(
              (
                cleanItems.reduce((sum, i) => sum + (i.rating ?? 4.5), 0) /
                cleanItems.length
              ).toFixed(1)
            )
          : 4.5;

      const entryRating = payload.mode === 'stay' ? avgStayRating : avgDishRating;
      const defaultImg =
        payload.imageUrl ||
        (payload.mode === 'stay'
          ? INITIAL_SEED_STATE.places[4].imageUrl
          : INITIAL_SEED_STATE.dishes[0].imageUrl);

      const newDishes: DishEntry[] =
        payload.mode === 'stay'
          ? []
          : cleanItems.map((item, idx) => ({
              id: `dish-${Date.now()}-${idx}`,
              experienceId: expId,
              placeId,
              placeName: payload.placeName.trim(),
              city: payload.city.trim() || 'Bengaluru',
              name: item.name.trim(),
              comparisonGroup: detectComparisonGroup(item.name),
              category:
                item.name.toLowerCase().includes('cake') ||
                item.name.toLowerCase().includes('brownie') ||
                item.name.toLowerCase().includes('ice cream') ||
                item.name.toLowerCase().includes('dessert')
                  ? 'dessert'
                  : 'dish',
              qty: Math.max(1, item.qty),
              price: Math.max(0, item.price),
              rating: item.rating ?? 4.5,
              dateLabel,
              dateIso,
              notes: item.notes?.trim() || payload.notes.trim() || 'Logged from receipt scan.',
              shortQuote:
                item.notes?.trim() ||
                payload.notes.trim() ||
                `Tried at ${payload.placeName.trim()} for ₹${item.price}.`,
              tags: item.tags?.length ? item.tags : ['Worth the price'],
              orderAgain: item.orderAgain ?? 'Definitely',
              isFavourite: (item.rating ?? 4.5) >= 4.7,
              imageUrl: defaultImg,
            }));

      const newExperience: ExperienceEntry = {
        id: expId,
        placeId,
        placeName: payload.placeName.trim(),
        category: payload.mode === 'stay' ? 'stay' : payload.category,
        city: payload.city.trim() || 'Bengaluru',
        dateLabel,
        dateIso,
        title: payload.placeName.trim(),
        summaryNote:
          payload.notes.trim() ||
          (payload.mode === 'stay'
            ? `${payload.nights ?? 1} night stay in ${payload.roomType || 'Standard Room'}.`
            : newDishes.length > 0
              ? `${newDishes[0].name} (₹${newDishes[0].price}) and ${Math.max(0, newDishes.length - 1)} more item${newDishes.length - 1 === 1 ? '' : 's'}.`
              : 'Saved dining memory.'),
        dishCount: newDishes.length,
        totalSpent,
        taxes: Math.max(0, payload.taxes),
        rating: entryRating,
        imageUrl: defaultImg,
        stayMeta:
          payload.mode === 'stay'
            ? `${payload.nights ?? 1} night${(payload.nights ?? 1) === 1 ? '' : 's'} · ${payload.roomType || 'Deluxe Room'}`
            : undefined,
      };

      const visitRecord = {
        id: `visit-${Date.now()}`,
        dateLabel,
        context:
          payload.mode === 'stay'
            ? `${payload.roomType || 'Stay'} · ${payload.nights ?? 1} night${(payload.nights ?? 1) === 1 ? '' : 's'}`
            : `Logged visit · ${newDishes.length} dish${newDishes.length === 1 ? '' : 'es'}`,
        dishCount: newDishes.length,
        spent: totalSpent,
      };

      setState((prev) => {
        const nextPlaces: PlaceEntry[] = existingPlace
          ? prev.places.map((p) =>
              p.id === existingPlace.id
                ? {
                    ...p,
                    visitCount: p.visitCount + 1,
                    totalSpent: p.totalSpent + totalSpent,
                    lastDateLabel: dateLabel,
                    lastDateIso: dateIso,
                    overallRating: Number(((p.overallRating + entryRating) / 2).toFixed(1)),
                    visits: [visitRecord, ...p.visits],
                    notes: payload.notes.trim() ? payload.notes.trim() : p.notes,
                  }
                : p
            )
          : [
              {
                id: placeId,
                name: payload.placeName.trim(),
                subtitleTag:
                  payload.mode === 'stay'
                    ? 'Resort Stay'
                    : payload.category === 'cafe'
                      ? 'Café'
                      : 'Restaurant',
                category: payload.mode === 'stay' ? 'stay' : payload.category,
                city: payload.city.trim() || 'Bengaluru',
                address: payload.address.trim() || payload.city.trim() || 'Bengaluru',
                imageUrl: defaultImg,
                notes: payload.notes.trim() || 'Newly added place in your journal.',
                overallRating: entryRating,
                visitCount: 1,
                totalSpent,
                lastDateLabel: dateLabel,
                lastDateIso: dateIso,
                isFavourite: entryRating >= 4.7,
                visits: [visitRecord],
                roomType: payload.roomType,
                nights: payload.nights,
                checkInOut:
                  payload.mode === 'stay'
                    ? `${dateLabel} (${payload.nights ?? 1} night${(payload.nights ?? 1) === 1 ? '' : 's'})`
                    : undefined,
                stayRatings: payload.stayRatings,
                wouldStayAgain: payload.wouldStayAgain,
                stayQuote: payload.mode === 'stay' ? payload.notes.trim() : undefined,
              },
              ...prev.places,
            ];

        return {
          ...prev,
          places: nextPlaces,
          experiences: [newExperience, ...prev.experiences],
          dishes: [...newDishes, ...prev.dishes],
          wishlist: payload.wishlistIdToRemove
            ? prev.wishlist.filter((w) => w.id !== payload.wishlistIdToRemove)
            : prev.wishlist,
        };
      });

      showToast(
        payload.mode === 'stay'
          ? `Saved stay at ${payload.placeName.trim()}.`
          : `Saved ${newDishes.length} dish${newDishes.length === 1 ? '' : 'es'} from ${payload.placeName.trim()}.`,
        'teal'
      );

      return { experienceId: expId, placeId, firstDishId: newDishes[0]?.id };
    },
    [state.places, showToast]
  );

  const addWishlistItem = useCallback(
    (item: Omit<WishlistItem, 'id'>) => {
      const next: WishlistItem = { ...item, id: `wish-${Date.now()}` };
      setState((prev) => ({ ...prev, wishlist: [next, ...prev.wishlist] }));
      showToast(`Added "${item.name}" to your wishlist.`, 'coral');
    },
    [showToast]
  );

  const removeWishlistItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        wishlist: prev.wishlist.filter((w) => w.id !== id),
      }));
      showToast('Removed from wishlist.', 'teal');
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setState((prev) => ({ ...prev, profile: { ...prev.profile, ...updates } }));
      showToast('Profile updated.', 'teal');
    },
    [showToast]
  );

  const updatePrivacy = useCallback(
    (updates: Partial<PrivacySettings>) => {
      setState((prev) => ({ ...prev, privacy: { ...prev.privacy, ...updates } }));
      showToast('Privacy preference saved.', 'teal');
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, isSignedIn: false } }));
    showToast('Signed out of your journal preview.', 'teal');
  }, [showToast]);

  const signIn = useCallback(
    (email?: string, name?: string) => {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          isSignedIn: true,
          email: email?.trim() || prev.profile.email,
          name: name?.trim() || prev.profile.name,
        },
      }));
      showToast('Welcome back to Forklore.', 'teal');
    },
    [showToast]
  );

  const exportArchive = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forklore-journal-${makeIsoDate()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Journal archive downloaded as JSON.', 'teal');
  }, [state, showToast]);

  const resetDemoData = useCallback(() => {
    setState(INITIAL_SEED_STATE);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Sample journal restored.', 'teal');
  }, [showToast]);

  const stats = useMemo(() => {
    const uniqueCities = new Set(state.places.map((p) => p.city));
    const diningCount = state.experiences.filter((e) => e.category !== 'stay').length;
    const stayCount = state.experiences.filter((e) => e.category === 'stay').length;
    const againCount = state.dishes.filter((d) => d.orderAgain === 'Definitely').length;
    const wouldOrderAgainPct =
      state.dishes.length > 0 ? Math.round((againCount / state.dishes.length) * 100) : 0;
    const ratingSum = state.dishes.reduce((sum, d) => sum + d.rating, 0);
    const averageRating =
      state.dishes.length > 0 ? (ratingSum / state.dishes.length).toFixed(1) : '0.0';
    const favouritesCount =
      state.dishes.filter((d) => d.isFavourite).length +
      state.places.filter((p) => p.isFavourite).length;
    const decExperiences = state.experiences.filter((e) => e.dateLabel.includes('Dec'));
    const cityTotals = state.places.reduce<Record<string, number>>((acc, p) => {
      acc[p.city] = (acc[p.city] ?? 0) + p.visitCount;
      return acc;
    }, {});
    const topCity =
      Object.entries(cityTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Bengaluru';

    return {
      placesVisited: state.places.length,
      citiesCount: uniqueCities.size,
      dishesTried: state.dishes.length,
      wouldOrderAgainPct,
      experiencesSaved: state.experiences.length,
      diningCount,
      stayCount,
      averageRating,
      favouritesCount,
      monthlyEntries: decExperiences.length,
      monthlySpent: decExperiences.reduce((s, e) => s + e.totalSpent, 0),
      topCity,
    };
  }, [state]);

  return (
    <JournalContext.Provider
      value={{
        state,
        activeView,
        selectedPlaceId,
        selectedDishId,
        globalSearchQuery,
        addPrefill,
        toasts,
        navigate,
        setGlobalSearchQuery,
        clearAddPrefill,
        showToast,
        dismissToast,
        saveDishReview,
        toggleDishFavourite,
        togglePlaceFavourite,
        updatePlaceNotes,
        addExperience,
        addWishlistItem,
        removeWishlistItem,
        updateProfile,
        updatePrivacy,
        signOut,
        signIn,
        exportArchive,
        resetDemoData,
        stats,
      }}
    >
      {children}
    </JournalContext.Provider>
  );
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) {
    throw new Error('useJournal must be used within a JournalProvider');
  }
  return ctx;
}
