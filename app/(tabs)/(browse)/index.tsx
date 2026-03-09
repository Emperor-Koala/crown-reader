import { BrowseAllLibraries } from '@/components/browse-all-libraries';
import { RecentlyAddedBooks } from '@/components/recently-added-books';
import { RecentlyAddedSeries } from '@/components/recently-added-series';
import { RecentlyUpdatedSeries } from '@/components/recently-updated-series';
import { useFocusEffect, useNavigation } from 'expo-router';
import { ScrollView, View } from 'react-native';

export default function BrowseScreen() {
  const navigation = useNavigation("/");
  useFocusEffect(() => {
    navigation.setOptions({ headerTitle: "Browse" });
  });

  return (
    <ScrollView className="flex-1" contentContainerClassName="py-4">
      <RecentlyAddedBooks />
      <RecentlyAddedSeries />
      <RecentlyUpdatedSeries />
      <BrowseAllLibraries />
    </ScrollView>
  );
}
