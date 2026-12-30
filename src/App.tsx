/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Layout } from './components/Layout';
import { JournalProvider, useJournal } from './store/JournalContext';
import { AddExperienceView } from './views/AddExperienceView';
import { ComparisonView } from './views/ComparisonView';
import { DishReviewView } from './views/DishReviewView';
import { HomeView } from './views/HomeView';
import { HotelsStaysView } from './views/HotelsStaysView';
import { JournalView } from './views/JournalView';
import { PlaceDetailView } from './views/PlaceDetailView';
import { SearchView } from './views/SearchView';
import { SettingsAuthView } from './views/SettingsAuthView';
import { WishlistFavouritesView } from './views/WishlistFavouritesView';

function ForkloreRouter() {
  const { activeView } = useJournal();

  switch (activeView) {
    case 'home':
      return <HomeView />;
    case 'journal':
      return <JournalView />;
    case 'add':
      return <AddExperienceView />;
    case 'search':
      return <SearchView />;
    case 'compare':
      return <ComparisonView />;
    case 'wishlist':
      return <WishlistFavouritesView initialFocus="wishlist" />;
    case 'favourites':
      return <WishlistFavouritesView initialFocus="favourites" />;
    case 'hotels':
      return <HotelsStaysView />;
    case 'settings':
      return <SettingsAuthView />;
    case 'place-detail':
      return <PlaceDetailView />;
    case 'dish-review':
      return <DishReviewView />;
    default:
      return <HomeView />;
  }
}

export default function App() {
  return (
    <JournalProvider>
      <Layout>
        <ForkloreRouter />
      </Layout>
    </JournalProvider>
  );
}
