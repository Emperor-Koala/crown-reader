import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { fetch, useApiQuery } from '@/lib/api';
import { Book } from '@/lib/types/book';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { useServerStore } from '@/lib/store';
import { Icon } from '@/components/ui/icon';
import { BookOpenIcon, DownloadIcon, Trash2Icon } from 'lucide-react-native';
import { Spinner } from '@/components/ui/spinner';
import { File, Paths } from 'expo-file-system';
import { useMutation } from '@tanstack/react-query';

export default function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string; }>();
  const [isExpanded, setIsExpanded] = useState(false);
  const server = useServerStore((state) => (state.selectedServer ? state.availableServers[state.selectedServer] : null));

  // Fetch book details
  const { data: book, isLoading, error } = useApiQuery({
    queryKey: ['book', id],
    queryFn: async () => {
      const response = await fetch(`/api/v1/books/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch book');
      }
      const json = await response.json();
      const book = Book.parse(json);
      return book
    },
    enabled: !!id,
  });

  const manifestFile = useMemo(() => new File(Paths.document, `${id}.json`), []);
  const coverFile = useMemo(() => new File(Paths.document, `${id}.jpg`), []);
  const bookFile = useMemo(() => !!book ? new File(Paths.document, `${id}${Paths.extname(book.url)}`) : null, [book]);

  const download = useMutation({
    mutationFn: async () => {
      if (!book) throw new Error('Book data not yet loaded');

      await remove.mutateAsync();

      manifestFile.create();
      manifestFile.write(JSON.stringify(book));

      const response = await fetch(`/api/v1/books/${book.id}/file`);
      bookFile?.create();
      bookFile?.write(await response.bytes());

      const coverResponse = await fetch(`/api/v1/books/${book.id}/thumbnail`);
      coverFile.create();
      coverFile.write(await coverResponse.bytes());
    },
    onSuccess: (_, __, ___, { client }) => {
      client.refetchQueries({
        exact: true,
        queryKey: ['savedBooks'],
      });
    },
    onError: () => {
      // TODO alert failed
    }
  });

  const remove = useMutation({
    mutationFn: async () => {
      if (manifestFile.exists) manifestFile.delete();
      if (bookFile?.exists) bookFile?.delete();
      if (coverFile.exists) coverFile.delete();
    },
    onSuccess: (_, __, ___, { client }) => {
      client.refetchQueries({
        exact: true,
        queryKey: ['savedBooks'],
      });
    },
    onError: () => {
      // TODO alert failed
    },
  });

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <Spinner size={48} />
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

  const isDownloaded = manifestFile.exists && bookFile?.exists;

  return (
    <View className="flex-1">
      <Stack.Screen options={{ title: '' }} />
      <ScrollView className="flex-1" contentContainerClassName="flex-1">
        <View className="px-4 py-4">
          {/* Header - Thumbnail and Info */}
          <View className="mb-6 flex-row gap-4">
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
              <Text className="pr-2 text-xl font-bold">{book.metadata.title}</Text>

              {/* Authors */}
              {!!book.metadata.authors.length && (
                <Text className="text-sm text-muted-foreground">
                  {book.metadata.authors.map((author) => author.name).join(', ')}
                </Text>
              )}

              {/* Release Date */}
              {book.metadata.releaseDate && (
                <Text className="text-xs text-muted-foreground">
                  {new Date(book.metadata.releaseDate).toLocaleDateString()}
                </Text>
              )}

              {/* Read Button */}
              {isDownloaded ? (
                <View className="flex-row gap-2">
                  <Link href={`/read/${id}`} asChild>
                    <Button className="mt-auto self-start">
                      <Icon as={BookOpenIcon} className="text-black" size={20} />
                      <Text>Read</Text>
                    </Button>
                  </Link>
                  <Button onPress={() => remove.mutate()} className="mt-auto self-start">
                    <Icon as={Trash2Icon} className="text-black" size={20} />
                    <Text>Delete</Text>
                  </Button>
                </View>
              ) : (
                <Button onPress={() => download.mutate()} className="mt-auto self-start">
                  <Icon as={DownloadIcon} className="text-black" size={20} />
                  <Text>Download</Text>
                </Button>
              )}
            </View>
          </View>

          {/* Synopsis/Description */}
          {synopsis && (
            <View className="mb-6">
              <Text className="mb-2 text-sm font-semibold">Description</Text>
              <Text className="text-sm leading-5 text-muted-foreground">
                {isExpanded ? synopsis : truncatedSynopsis}
              </Text>
              {synopsis.length > 300 && (
                <Button
                  variant="link"
                  onPress={() => setIsExpanded(!isExpanded)}
                  className="mt-2 self-start">
                  <Text className="text-primary">{isExpanded ? 'Show Less' : 'Show More'}</Text>
                </Button>
              )}
            </View>
          )}

          {/* Metadata */}
          <View>
            <Text className="mb-3 text-sm font-semibold">Information</Text>
            <View className="gap-2">
              {book.size && (
                <View className="flex-row gap-2">
                  <Text className="w-20 flex-shrink-0 text-xs text-muted-foreground">Size:</Text>
                  <Text className="text-xs text-foreground">{book.size}</Text>
                </View>
              )}

              {book.media?.mediaType && (
                <View className="flex-row gap-2">
                  <Text className="w-20 flex-shrink-0 text-xs text-muted-foreground">Format:</Text>
                  <Text className="text-xs text-foreground">{book.media.mediaType}</Text>
                </View>
              )}

              {book.metadata.isbn && (
                <View className="flex-row gap-2">
                  <Text className="w-20 flex-shrink-0 text-xs text-muted-foreground">ISBN:</Text>
                  <Text className="text-xs text-foreground">{book.metadata.isbn}</Text>
                </View>
              )}

              {book.metadata.tags && book.metadata.tags.length > 0 && (
                <View className="flex-row gap-2">
                  <Text className="w-20 flex-shrink-0 text-xs text-muted-foreground">Tags:</Text>
                  <Text className="flex-wrap text-xs text-foreground">
                    {book.metadata.tags.join(', ')}
                  </Text>
                </View>
              )}

              {book.media?.pagesCount && (
                <View className="flex-row gap-2">
                  <Text className="w-20 flex-shrink-0 text-xs text-muted-foreground">Pages:</Text>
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
