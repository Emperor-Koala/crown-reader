import { Paths } from 'expo-file-system';
import { Stack, useLocalSearchParams } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Link, Locator, ReadiumView, ReadiumViewRef } from 'react-native-readium';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { BookmarkIcon, ListIcon, MoonIcon, SunIcon, Trash2Icon } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { BookmarksStore, useBookmarks, useBookProgress, useReaderSettings } from '@/lib/store';
import { View } from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { FlashList } from '@shopify/flash-list';

export default function BookReadScreen() {
  const { id } = useLocalSearchParams<{ id: string; }>();

  const { top } = useSafeAreaInsets();
  const [showHeader, setShowHeader] = useState(true);
  const { colorScheme, toggleColorScheme } = useColorScheme();

  const reader = useRef<ReadiumViewRef>(null);
  const tocPanel = useRef<TrueSheet>(null);
  const bookmarksPanel = useRef<TrueSheet>(null);

  const [toc, setToC] = useState<Link[]>([]);
  const {books: {[id]: bookmarks}, addBookmark, removeBookmark} = useBookmarks();

  const tapGesture = Gesture.Tap()
    .onStart(() => {
      setTimeout(() => setStatusBarStyle(!showHeader && colorScheme === 'dark' ? "light" : "dark"), 50);
      setShowHeader((prev) => !prev);
    })
    .maxDistance(10)
    .runOnJS(true);

  const {books: {[id]: progress}, setProgress} = useBookProgress();
  const onLocationChange = useCallback((location: Locator) => {
    setProgress(id, location);
  }, []);

  const { preferences } = useReaderSettings();

  return (
    <GestureHandlerRootView>
      <Stack.Screen
        options={{
          headerShown: showHeader,
          headerRight: () => (
            <View className="flex-row gap-2">
              <Button variant="ghost" onPressOut={toggleColorScheme}>
                <Icon as={colorScheme === 'dark' ? MoonIcon : SunIcon} />
              </Button>
              <Button onPressOut={() => bookmarksPanel.current?.present()} variant="ghost">
                <Icon as={BookmarkIcon} />
              </Button>
              <Button onPressOut={() => tocPanel.current?.present()} variant="ghost">
                <Icon as={ListIcon} />
              </Button>
            </View>
          ),
        }}
      />
      <GestureDetector gesture={Gesture.Exclusive(tapGesture)}>
        <SafeAreaView edges={['bottom']} className="bg-white" style={{ paddingTop: top }}>
          <ReadiumView
            ref={reader}
            file={{
              url: Paths.join(Paths.document, `${id}.epub`),
              initialLocation: progress,
            }}
            onLocationChange={onLocationChange}
            preferences={{ ...preferences, publisherStyles: false }}
            onPublicationReady={(e) => {
              setToC(e.tableOfContents);
            }}
          />
        </SafeAreaView>
      </GestureDetector>

      <TableOfContents ref={tocPanel} reader={reader} toc={toc} />
      <Bookmarks
        ref={bookmarksPanel}
        reader={reader}
        bookmarks={bookmarks}
        removeBookmark={(key) => removeBookmark(id, key)}
      />
    </GestureHandlerRootView>
  );
}

function TableOfContents({
  ref,
  reader,
  toc,
}: {
  ref: RefObject<TrueSheet | null>;
  reader: RefObject<ReadiumViewRef | null>;
  toc: Link[];
}) {
  const { bottom } = useSafeAreaInsets();

  return (
    <TrueSheet
      ref={ref}
      scrollable
      scrollableOptions={{ scrollingExpandsSheet: false }}
      detents={[0.5]}>
      <View className="flex-grow px-4 pt-8">
        <Text className="mb-4 text-xl font-semibold">Table of Contents</Text>
        <FlashList
          data={toc}
          keyExtractor={(item) => item.href}
          renderItem={({ item }) => (
            <Button
              variant="outline"
              className="my-1 w-full justify-start"
              onPress={() => {
                reader.current?.goTo({
                  href: item.href,
                  type: 'application/xhtml+xml',
                  title: item.title || '',
                  locations: {
                    progression: 0,
                  },
                });
                ref.current?.dismiss();
              }}>
              <Text className="italic">{item.title}</Text>
            </Button>
          )}
          contentContainerStyle={{ paddingBottom: bottom / 4 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </TrueSheet>
  );
}

function Bookmarks({
  ref,
  reader,
  bookmarks,
  removeBookmark,
}: {
  ref: RefObject<TrueSheet | null>;
  reader: RefObject<ReadiumViewRef | null>;
  bookmarks: BookmarksStore['books'][string],
  removeBookmark: (key: string) => void,
}) {
  const { bottom } = useSafeAreaInsets();

  const renderItem = useCallback(
    ({ item }: { item: BookmarksStore['books'][string][number] }) => {
      return (
        <View className="flex flex-row items-center">
          <Button
            variant="outline"
            className="native:h-16 native:py-2 my-1 flex flex-1 flex-row items-center justify-start gap-x-4"
            onPress={() => {
              reader.current?.goTo(item);
              ref.current?.dismiss();
            }}>
            {/* <View className="flex flex-col items-center"> */}
            <Icon as={BookmarkIcon} className="fill-white stroke-white" />
            <Text>{item.text?.highlight ?? item.title}</Text>
            {/* </View>
            <View>
              <Text>Chapter:</Text>
              <Text className="italic" numberOfLines={1}>
                {item.text}
              </Text>
            </View> */}
          </Button>
          <Button variant="ghost" onPress={() => removeBookmark(item.key)}>
            <Icon as={Trash2Icon} className="stroke-red-500" />
          </Button>
        </View>
      );
    },
    [removeBookmark]
  );

  const sorted = useMemo(
    () => bookmarks.sort((a, b) => (a.locations?.totalProgression ?? 0) - (b.locations?.totalProgression ?? 0)),
    [bookmarks]
  );

  return (
    <TrueSheet
      ref={ref}
      // className="mt-4 w-full flex-1 px-5 shadow shadow-neutral-800"
    >
      <View className="flex flex-row items-center justify-between">
        <Text className="text-2xl font-semibold">Bookmarks</Text>

        <FlashList
          data={sorted}
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: bottom / 4 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </TrueSheet>
  );
}