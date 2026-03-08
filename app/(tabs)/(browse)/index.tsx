import { BrowseAllLibraries } from '@/components/browse-all-libraries';
import { RecentlyAddedBooks } from '@/components/recently-added-books';
import { RecentlyAddedSeries } from '@/components/recently-added-series';
import { RecentlyUpdatedSeries } from '@/components/recently-updated-series';
import { ScrollView, View } from 'react-native';

export default function BrowseScreen() {
  return (
      <ScrollView className="flex-1">
        <RecentlyAddedBooks />
        <RecentlyAddedSeries />
        <RecentlyUpdatedSeries />
        <BrowseAllLibraries />
      </ScrollView>
  );
}
