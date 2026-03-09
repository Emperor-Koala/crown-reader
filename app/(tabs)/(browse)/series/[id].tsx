import { BookCard } from '@/components/book-card';
import { Text } from '@/components/ui/text';
import { fetch, useApiInfiniteQuery, useApiQuery } from '@/lib/api';
import { Book } from '@/lib/types/book';
import { Library } from '@/lib/types/library';
import { paginatedResponse } from '@/lib/types/paginatedResponse';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaFrame } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Series } from '@/lib/types/series';
import { Spinner } from '@/components/ui/spinner';

const PaginatedBookList = paginatedResponse(Book);

export default function SeriesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // Fetch series information
  const { data: series } = useApiQuery({
    queryKey: ['series', id],
    queryFn: async () => {
      const response = await fetch(`/api/v1/series/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch series');
      }
      const json = await response.json();
      return Series.parse(json);
    },
    enabled: !!id,
  });

  // Fetch books in the series
  const {
    data: booksData,
    isLoading: booksLoading,
    error: booksError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useApiInfiniteQuery({
    queryKey: ['books', 'series', id],
    queryFn: async ({ pageParam }) => {
      const response = await fetch(
        `/api/v1/books/list?page=${pageParam}&size=25&sort=series,metadata.numberSort,asc`,
        {
          method: 'POST',
          body: JSON.stringify({
            condition: {
              seriesId: {
                operator: 'is',
                value: id,
              },
            },
          }),
        }
      );
      if (!response.ok) {
        throw new Error('Failed to fetch books');
      }
      const json = await response.json();
      return PaginatedBookList.parse(json);
    },
    getNextPageParam: (lastPage) => {
      return lastPage.last ? undefined : lastPage.number + 1;
    },
    initialPageParam: 0,
    enabled: !!id,
  });
  
  // Calculate responsive column count based on screen width
  const { width } = useSafeAreaFrame();
  const numColumns = width < 400 ? 2 : width < 800 ? 3 : 4;

  // Flatten all pages into a single list
  const allBooks = booksData?.pages.flatMap((page) => page.content) || [];

  return (
    <View className="flex-1">
      <Stack.Screen options={{ 
        title: series?.name || "",
        headerTitle: series?.name ?? (() => (<Spinner />))
      }} />
      <FlashList
        data={allBooks}
        numColumns={numColumns}
        className="w-full"
        contentContainerClassName="px-4 py-3"
        renderItem={({item}) => (
          <View className="p-2">
            <BookCard 
              className="w-full"
              book={item} 
            />
          </View>
        )}
        keyExtractor={(item) => item.id}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          booksLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" />
            </View>
          ) : booksError ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-destructive">Failed to load books</Text>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-muted-foreground">No books found</Text>
            </View>
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="items-center py-4">
              <ActivityIndicator size="small" />
            </View>
          ) : null
        }
      />
    </View>
  );
}
