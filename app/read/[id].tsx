import { Paths } from 'expo-file-system';
import { Stack, useLocalSearchParams } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Link, Locator, Preferences, ReadiumView, ReadiumViewRef } from 'react-native-readium';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { BookmarkIcon, ListIcon, MoonIcon, SettingsIcon, SunIcon, Trash2Icon } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { BookmarksStore, useBookmarks, useBookProgress, useReaderSettings } from '@/lib/store';
import { useWindowDimensions, View } from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { FlashList } from '@shopify/flash-list';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const DEFAULT_FONT_SIZE = 10;
const MAX_FONT_SIZE = 14;
const MIN_FONT_SIZE = 6;

export default function BookReadScreen() {
  const { id } = useLocalSearchParams<{ id: string; }>();

  const { top } = useSafeAreaInsets();
  const [showHeader, setShowHeader] = useState(true);
  const { colorScheme, toggleColorScheme } = useColorScheme();

  const reader = useRef<ReadiumViewRef>(null);
  const tocPanel = useRef<TrueSheet>(null);
  const bookmarksPanel = useRef<TrueSheet>(null);
  const settingsPanel = useRef<TrueSheet>(null);

  const {books: {[id]: progress}, setProgress} = useBookProgress();
  const onLocationChange = useCallback((location: Locator) => {
    setProgress(id, location);
  }, []);

  const [toc, setToC] = useState<Link[]>([]);
  const {books: {[id]: bookmarks}, addBookmark, removeBookmark} = useBookmarks();

  // const toggleBookmark = useCallback(() => {

  // }, []);

  const tapGesture = Gesture.Tap()
    .onStart(() => {
      setTimeout(() => setStatusBarStyle(!showHeader && colorScheme === 'dark' ? "light" : "dark"), 50);
      setShowHeader((prev) => !prev);
    })
    .maxDistance(10)
    .runOnJS(true);

  const { preferences } = useReaderSettings();

  return (
    <GestureHandlerRootView>
      <Stack.Screen
        options={{
          headerShown: showHeader,
          headerRight: () => (
            <View className="flex-row gap-2">
              {/* <Button variant="ghost" onPressOut={toggleColorScheme}>
                <Icon as={colorScheme === 'dark' ? MoonIcon : SunIcon} />
              </Button> */}
              {/* <Button 
                variant="ghost"
                // onPressOut={() => }
                onLongPress={() => bookmarksPanel.current?.present()} 
              >
                <Icon as={BookmarkIcon} />
              </Button> */}
              <Button onPressOut={() => tocPanel.current?.present()} variant="ghost">
                <Icon as={ListIcon} className="w-5"/>
              </Button>
              <Button onPressOut={() => settingsPanel.current?.present()} variant="ghost">
                <Icon as={SettingsIcon} className="w-5" />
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
            preferences={{ ...preferences, publisherStyles: false, fontSize: (preferences.fontSize ?? DEFAULT_FONT_SIZE) / 10 }}
            onPublicationReady={(e) => {
              setToC(e.tableOfContents);
            }}
          />
        </SafeAreaView>
      </GestureDetector>

      <TableOfContents ref={tocPanel} reader={reader} toc={toc} />
      {/* <Bookmarks
        ref={bookmarksPanel}
        reader={reader}
        bookmarks={bookmarks}
        removeBookmark={(key) => removeBookmark(id, key)}
      /> */}
      <ReaderSettings ref={settingsPanel} />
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

// function Bookmarks({
//   ref,
//   reader,
//   bookmarks,
//   removeBookmark,
// }: {
//   ref: RefObject<TrueSheet | null>;
//   reader: RefObject<ReadiumViewRef | null>;
//   bookmarks: BookmarksStore['books'][string],
//   removeBookmark: (key: string) => void,
// }) {
//   const { bottom } = useSafeAreaInsets();

//   const renderItem = useCallback(
//     ({ item }: { item: BookmarksStore['books'][string][number] }) => {
//       return (
//         <View className="flex flex-row items-center">
//           <Button
//             variant="outline"
//             className="py-2 my-1 flex flex-1 flex-row items-center justify-start gap-x-4"
//             onPress={() => {
//               reader.current?.goTo(item);
//               ref.current?.dismiss();
//             }}>
//             <Icon as={BookmarkIcon} className="fill-white stroke-white" />
//             <Text>{item.text?.highlight ?? item.title}</Text>
//           </Button>
//           <Button variant="ghost" onPress={() => removeBookmark(item.key)}>
//             <Icon as={Trash2Icon} className="stroke-red-500" />
//           </Button>
//         </View>
//       );
//     },
//     [removeBookmark]
//   );

//   const sorted = useMemo(
//     () => bookmarks.sort((a, b) => (a.locations?.totalProgression ?? 0) - (b.locations?.totalProgression ?? 0)),
//     [bookmarks]
//   );

//   return (
//     <TrueSheet
//       ref={ref}
//       scrollable
//       scrollableOptions={{ scrollingExpandsSheet: false }}
//       detents={[0.5]}
//     >
//       <View className="flex flex-row items-center justify-between">
//         <Text className="text-2xl font-semibold">Bookmarks</Text>

//         <FlashList
//           data={sorted}
//           keyExtractor={(item) => item.key}
//           renderItem={renderItem}
//           contentContainerStyle={{ paddingBottom: bottom / 4 }}
//           showsVerticalScrollIndicator={false}
//         />
//       </View>
//     </TrueSheet>
//   );
// }

function ReaderSettings({ ref }: { ref: RefObject<TrueSheet | null> }) {
  const { height: windowHeight, scale } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();

  const dedent = (160+bottom)/(windowHeight);

  const {
    preferences,
    setTheme,
    setFontFamily,
    setFontSize,
    setScroll,
  } = useReaderSettings();

  const decreaseFontSize = useCallback(() => {
    const currFontSize = preferences.fontSize ?? DEFAULT_FONT_SIZE;
    if (currFontSize <= MIN_FONT_SIZE) return;
    setFontSize(currFontSize-1);
  }, [preferences.fontSize]);

  const increaseFontSize = useCallback(() => {
    const currFontSize = preferences.fontSize ?? DEFAULT_FONT_SIZE;
    if (currFontSize >= MAX_FONT_SIZE) return;
    setFontSize(currFontSize+1);
  }, [preferences.fontSize]);

  return (
    <TrueSheet
      ref={ref}
      scrollable
      scrollableOptions={{ scrollingExpandsSheet: false }}
      detents={[dedent]}
    >
      <View className="px-4 pt-8">
        <ToggleGroup
          type="single"
          onValueChange={(v) => setTheme(v as Preferences['theme'])}
          value={preferences.theme}
          className="justify-start"
          variant="outline"
        >
          <Text className="mx-4">Theme: </Text>
          <View className="flex-row gap-x-2">
            <ToggleGroupItem value="light" size="lg" className="rounded-sm">
              <View className="h-8 w-8 rounded-full border border-black bg-white dark:border-none"></View>
            </ToggleGroupItem>
            <ToggleGroupItem value="dark" size="lg" className="rounded-sm">
              <View className="h-8 w-8 rounded-full bg-black dark:border dark:border-white"></View>
            </ToggleGroupItem>
            <ToggleGroupItem value="sepia" size="lg" className="rounded-sm">
              <View className="h-8 w-8 rounded-full bg-amber-200 dark:border dark:border-white"></View>
            </ToggleGroupItem>
          </View>
        </ToggleGroup>
        <View className="mt-4 flex flex-row items-center gap-x-2">
          <ToggleGroup
            type="single"
            className="flex-1 gap-2"
            onValueChange={(v) => setFontFamily(v as Preferences['fontFamily'])}
            value={preferences.fontFamily}
            variant="outline"
          >
            <ToggleGroupItem value="sans-serif" size="lg" className="flex-1 rounded-sm">
              <Text className="font-[Helvetica]">Aa</Text>
            </ToggleGroupItem>
            <ToggleGroupItem value="serif" size="lg" className="flex-1 rounded-sm">
              <Text className="font-[Georgia]">Aa</Text>
            </ToggleGroupItem>
          </ToggleGroup>
          <View className="flex flex-1 flex-row items-center justify-center gap-x-2">
            <Button
              variant="secondary"
              onPress={decreaseFontSize}
              disabled={(preferences.fontSize ?? DEFAULT_FONT_SIZE) <= MIN_FONT_SIZE}
              size="icon"
            >
              <Text className="text-2xl">-</Text>
            </Button>
            <Text className="w-12 text-center text-lg">
              {(preferences.fontSize ?? DEFAULT_FONT_SIZE) + 2}
            </Text>
            <Button
              variant="secondary"
              onPress={increaseFontSize}
              disabled={(preferences.fontSize ?? DEFAULT_FONT_SIZE) >= MAX_FONT_SIZE}
              size="icon"
            >
              <Text className="text-2xl">+</Text>
            </Button>
          </View>
        </View>
        <ToggleGroup
          type="single"
          onValueChange={(v) => setScroll(v === 'true')}
          value={`${preferences.scroll}`}
          className="mt-4 justify-center gap-x-2"
          variant="outline"
        >
          <ToggleGroupItem value="false" size="lg" className="flex-1 rounded-sm">
            <Text>Paginated</Text>
          </ToggleGroupItem>
          <ToggleGroupItem value="true" size="lg" className="flex-1 rounded-sm">
            <Text>Scrolled</Text>
          </ToggleGroupItem>
        </ToggleGroup>
      </View>
    </TrueSheet>
  );
}