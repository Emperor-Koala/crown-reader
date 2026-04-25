import { Text } from "@/components/ui/text";
import { useFocusEffect, useNavigation } from "expo-router";
import { FlatList, View } from 'react-native';
import { BookCard } from "@/components/book-card";
import { Spinner } from "@/components/ui/spinner";
import { useQuery } from "@tanstack/react-query";
import { Directory, File, Paths } from "expo-file-system";
import { Book } from "@/lib/types/book";
import { useSafeAreaFrame } from "react-native-safe-area-context";
import { FlashList } from "@shopify/flash-list";

export default function DownloadsScreen() {
  const navigation = useNavigation('/');

  useFocusEffect(() => {
    navigation.setOptions({ headerTitle: 'Downloads' });
  });

  const {
    data: books,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['savedBooks'],
    queryFn: async () => {
      const documentsDir = new Directory(Paths.document);
      return await Promise.all(
        documentsDir
          .list()
          .filter((f): f is File => f instanceof File && f.uri.endsWith('.json'))
          .map(async (f) => Book.parse(JSON.parse(await f.text())))
      );
    },
  });

  // Calculate responsive column count based on screen width
  const { width } = useSafeAreaFrame();
  const numColumns = width < 400 ? 2 : width < 800 ? 3 : 4;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <Spinner />
      </View>
    );
  }

  if (error) {
    console.error(error);
    return (
      <View className="flex-1 items-center justify-center px-4">
        <Text className="text-center text-lg">Error loading downloaded books</Text>
        <Text className="mt-2 text-center text-sm text-neutral-500">
          {error instanceof Error ? error.message : 'An unknown error occurred'}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <FlashList
        data={books}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        className="w-full"
        contentContainerClassName="px-4 py-3"
        ListEmptyComponent={
          !isLoading && (
            <View className="flex-1 items-center justify-center px-4 py-12">
              <Text className="text-lg">No downloaded books</Text>
              <Text className="mt-2 text-center text-sm text-neutral-500">
                Download books from the library to read them offline.
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View className="p-2">
            <BookCard className="w-full" book={item} offline />
          </View>
        )}
      />
    </View>
  );
}
