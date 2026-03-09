import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { fetch, useApiQuery } from '@/lib/api';
import { Book } from '@/lib/types/book';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { useServerStore } from '@/lib/store';
import { Icon } from '@/components/ui/icon';
import { BookOpenIcon } from 'lucide-react-native';

export default function BookScreen() {
  const { id, local } = useLocalSearchParams<{ id: string; local?: string }>();
  const [isExpanded, setIsExpanded] = useState(false);
  const server = useServerStore((state) =>
    state.selectedServer ? state.availableServers[state.selectedServer] : null
  );

  // Fetch book details
  const { data: book, isLoading, error } = useApiQuery({
    queryKey: ['book', id],
    queryFn: async () => {
      const response = await fetch(`/api/v1/books/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch book');
      }
      const json = await response.json();
      return Book.parse(json);
    },
    enabled: !!id,
  });

  if (!id) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text>Book not found</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !book) {
    return (
      <View className="flex-1 items-center justify-center px-4">
        <Text className="text-destructive">{error instanceof Error ? error.message : 'Failed to load book'}</Text>
      </View>
    );
  }

  const credentials = `${server?.email}:${server?.password}`;
  const encoded = btoa(credentials);
  const synopsis = book.metadata.summary?.trim();
  const truncatedSynopsis = synopsis && synopsis.length > 300 ? synopsis.substring(0, 300) + '...' : synopsis;

  return (
    <View className="flex-1">
      <Stack.Screen 
        options={{ 
            title: book.metadata.title,
        }} />
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <View className="px-4 py-4">
          {/* Header - Thumbnail and Info */}
          <View className="flex-row gap-4 mb-6">
            {/* Thumbnail - Left */}
            <View className="w-2/5">
                <Image
                    source={{
                        uri: `${server?.baseUrl}/api/v1/books/${book.id}/thumbnail`,
                        headers: { Authorization: `Basic ${encoded}` },
                    }}
                    placeholder={require('@/assets/images/icon.png')}
                    className="aspect-[0.7] w-full rounded-md bg-neutral-500"
                    placeholderContentFit="contain"
                />
            </View>

            {/* Title, Author, Release Date, and Read Button - Right */}
            <View className="flex-1 gap-3">
              <Text className="text-xl font-bold pr-2">{book.metadata.title}</Text>

              {/* Authors */}
              {book.metadata.authors && book.metadata.authors.length > 0 && (
                <View>
                  <Text className="text-sm text-muted-foreground">
                    {book.metadata.authors.map((author) => author.name).join(', ')}
                  </Text>
                </View>
              )}

              {/* Release Date */}
              {book.metadata.releaseDate && (
                <Text className="text-xs text-muted-foreground">
                  {new Date(book.metadata.releaseDate).toLocaleDateString()}
                </Text>
              )}

              {/* Read Button */}
              <Link href={`/book/${id}/read?local=${local ?? 'false'}`} asChild>
                <Button className="mt-auto self-start">
                    <Icon as={BookOpenIcon} className="text-black" size={20} />
                  <Text>Read</Text>
                </Button>
              </Link>
            </View>
          </View>

          {/* Synopsis/Description */}
          {synopsis && (
            <View className="mb-6">
              <Text className="text-sm font-semibold mb-2">Description</Text>
              <Text className="text-sm leading-5 text-muted-foreground">
                {isExpanded ? synopsis : truncatedSynopsis}
              </Text>
              {synopsis.length > 300 && (
                <Button
                  variant="link"
                  onPress={() => setIsExpanded(!isExpanded)}
                  className="self-start mt-2">
                  <Text className="text-primary">{isExpanded ? 'Show Less' : 'Show More'}</Text>
                </Button>
              )}
            </View>
          )}

          {/* Metadata */}
          <View>
            <Text className="text-sm font-semibold mb-3">Information</Text>
            <View className="gap-2">
              {book.size && (
                <View className="flex-row gap-2">
                  <Text className="text-xs text-muted-foreground flex-shrink-0 w-20">Size:</Text>
                  <Text className="text-xs text-foreground">{book.size}</Text>
                </View>
              )}

              {book.media?.mediaType && (
                <View className="flex-row gap-2">
                  <Text className="text-xs text-muted-foreground flex-shrink-0 w-20">Format:</Text>
                  <Text className="text-xs text-foreground">{book.media.mediaType}</Text>
                </View>
              )}

              {book.metadata.isbn && (
                <View className="flex-row gap-2">
                  <Text className="text-xs text-muted-foreground flex-shrink-0 w-20">ISBN:</Text>
                  <Text className="text-xs text-foreground">{book.metadata.isbn}</Text>
                </View>
              )}

              {book.metadata.tags && book.metadata.tags.length > 0 && (
                <View className="flex-row gap-2">
                  <Text className="text-xs text-muted-foreground flex-shrink-0 w-20">Tags:</Text>
                  <Text className="text-xs text-foreground flex-wrap">{book.metadata.tags.join(', ')}</Text>
                </View>
              )}

              {book.media?.pagesCount && (
                <View className="flex-row gap-2">
                  <Text className="text-xs text-muted-foreground flex-shrink-0 w-20">Pages:</Text>
                  <Text className="text-xs text-foreground">{book.media.pagesCount}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
