export type AppView =
  | 'home'
  | 'journal'
  | 'add'
  | 'search'
  | 'compare'
  | 'wishlist'
  | 'favourites'
  | 'hotels'
  | 'settings'
  | 'place-detail'
  | 'dish-review';

export type EntryCategory = 'restaurant' | 'cafe' | 'stay';

export type OrderAgainVerdict = 'Definitely' | 'Maybe' | 'Never again';

export type TastingTag =
  | 'Must try'
  | 'Perfectly cooked'
  | 'Worth the price'
  | 'Great portion'
  | 'Too spicy'
  | 'Overpriced'
  | 'Too sweet'
  | 'Disliked';

export interface DishEntry {
  id: string;
  experienceId: string;
  placeId: string;
  placeName: string;
  city: string;
  name: string;
  comparisonGroup?: string;
  category: 'dish' | 'dessert' | 'drink';
  qty: number;
  price: number;
  rating: number;
  dateLabel: string;
  dateIso: string;
  notes: string;
  shortQuote: string;
  tags: string[];
  orderAgain: OrderAgainVerdict;
  isFavourite: boolean;
  imageUrl: string;
  comparisonBadge?: string;
}

export interface VisitRecord {
  id: string;
  dateLabel: string;
  context: string;
  dishCount: number;
  spent: number;
}

export interface StayRatings {
  room: number;
  cleanliness: number;
  staff: number;
  food: number;
  amenities: number;
  location: number;
}

export interface PlaceEntry {
  id: string;
  name: string;
  subtitleTag: string;
  category: EntryCategory;
  city: string;
  address: string;
  imageUrl: string;
  notes: string;
  overallRating: number;
  visitCount: number;
  totalSpent: number;
  lastDateLabel: string;
  lastDateIso: string;
  isFavourite: boolean;
  visits: VisitRecord[];
  // Stay-specific optional metadata
  roomType?: string;
  checkInOut?: string;
  nights?: number;
  stayRatings?: StayRatings;
  wouldStayAgain?: OrderAgainVerdict;
  stayQuote?: string;
}

export interface ExperienceEntry {
  id: string;
  placeId: string;
  placeName: string;
  category: EntryCategory;
  city: string;
  dateLabel: string;
  dateIso: string;
  title: string;
  summaryNote: string;
  dishCount: number;
  totalSpent: number;
  taxes: number;
  rating: number;
  imageUrl: string;
  isMemoryHighlight?: boolean;
  memoryLabel?: string;
  stayMeta?: string;
}

export interface WishlistItem {
  id: string;
  kind: 'place' | 'dish';
  name: string;
  placeOrLocation: string;
  city: string;
  priority: 'Must Visit' | 'Must Try' | 'Someday';
  plannedLabel: string;
  notes: string;
  imageUrl: string;
  category: EntryCategory;
}

export interface UserProfile {
  name: string;
  email: string;
  city: string;
  avatarUrl: string;
  isSignedIn: boolean;
}

export interface PrivacySettings {
  defaultPrivate: boolean;
  allowSingleReviewShare: boolean;
  monthlyMemoryDigest: boolean;
}

export interface AddExperiencePrefill {
  mode: 'dining' | 'stay';
  placeName?: string;
  city?: string;
  address?: string;
  dishName?: string;
  wishlistId?: string;
}

export interface ForkloreState {
  places: PlaceEntry[];
  experiences: ExperienceEntry[];
  dishes: DishEntry[];
  wishlist: WishlistItem[];
  profile: UserProfile;
  privacy: PrivacySettings;
}
