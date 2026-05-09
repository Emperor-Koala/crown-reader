import { Paths } from 'expo-file-system';
import { Stack, useLocalSearchParams } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { RefObject, useCallback, useRef, useState } from 'react';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Link, Locator, ReadiumView, ReadiumViewRef } from 'react-native-readium';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ListIcon, MoonIcon, SunIcon } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useBookProgress, useReaderSettings } from '@/lib/store';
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
  const [toc, setToC] = useState<Link[]>([]);

  const tapGesture = Gesture.Tap()
    .onStart(() => {
      setTimeout(() => setStatusBarStyle(!showHeader && colorScheme === 'dark' ? "light" : "dark"), 50);
      setShowHeader((prev) => !prev);
    })
    .maxDistance(10)
    .runOnJS(true);

  const {books, setProgress} = useBookProgress();
  console.log(books[id]);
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
              initialLocation: books[id],
            }}
            onLocationChange={onLocationChange}
            preferences={{ ...preferences, publisherStyles: false, scroll: true }}
            onPublicationReady={(e) => {
              setToC(e.tableOfContents);
            }}
          />
        </SafeAreaView>
      </GestureDetector>

      <TableOfContents ref={tocPanel} reader={reader} toc={toc} />
    </GestureHandlerRootView>
  );
}

function TableOfContents({ ref, reader, toc } : { ref: RefObject<TrueSheet | null>, reader: RefObject<ReadiumViewRef | null>, toc: Link[] }) {
  
  const { bottom } = useSafeAreaInsets();

  return (
    <TrueSheet ref={ref} scrollable scrollableOptions={{ scrollingExpandsSheet: false }} detents={[0.5]}>
      <View className="px-4 pt-8 flex-grow">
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
          contentContainerStyle={{paddingBottom: bottom/4}}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </TrueSheet>
  );
}