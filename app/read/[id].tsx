import { Paths } from 'expo-file-system';
import { Stack, useLocalSearchParams } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { forwardRef, RefObject, useCallback, useRef, useState } from 'react';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Link, Locator, ReadiumView } from 'react-native-readium';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ListIcon, MoonIcon, SettingsIcon, SunIcon, XIcon } from 'lucide-react-native';
import { cssInterop, useColorScheme } from 'nativewind';
import { useReaderSettings } from '@/lib/store';
import { ScrollView, View } from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { FlashList } from '@shopify/flash-list';

export default function BookReadScreen() {
  const { id } = useLocalSearchParams<{ id: string; }>();

  const { top } = useSafeAreaInsets();
  const [showHeader, setShowHeader] = useState(true);
  const { colorScheme, toggleColorScheme } = useColorScheme();

  const tocPanel = useRef<TrueSheet>(null);
  const [toc, setToC] = useState<Link[]>([]);

  const tapGesture = Gesture.Tap()
    .onStart(() => {
      setTimeout(() => setStatusBarStyle(!showHeader && colorScheme === 'dark' ? "light" : "dark"), 50);
      setShowHeader((prev) => !prev);
    })
    .maxDistance(10)
    .runOnJS(true);

  const onLocationChange = useCallback((location: Locator) => {
    // TODO store locator in persistent local storage, load locator on component mount. 
    // Use to show reading progression in-app. Potentially sync reading progression with Komga?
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
            key={id}
            file={{ url: Paths.join(Paths.document, `${id}.epub`) }}
            onLocationChange={onLocationChange}
            preferences={{ ...preferences, publisherStyles: false, scroll: true }}
            onPublicationReady={(e) => {
              console.log('publication ready');
              console.log(e.tableOfContents);
              setToC(e.tableOfContents);
            }}
          />
        </SafeAreaView>
      </GestureDetector>

      
      <TableOfContents ref={tocPanel} toc={toc} />
    </GestureHandlerRootView>
  );
}

function TableOfContents({ 
  ref, 
  toc
} : { 
    ref: RefObject<TrueSheet | null>,
    toc: Link[]
}) {
  
  const { bottom } = useSafeAreaInsets();

  return (
    <TrueSheet ref={ref} scrollable scrollableOptions={{ scrollingExpandsSheet: false }}>
      <View className="px-4 pt-8">
        <Text className="mb-4 text-2xl font-semibold">Table of Contents</Text>
        <ScrollView 
          contentContainerStyle={{paddingBottom: bottom}}
          showsVerticalScrollIndicator={false}
        >
          {toc.map((item) => (
            <Button
              key={item.href}
              variant="outline"
              className="my-1 flex w-full flex-row items-center justify-between"
              onPress={() => {
                // goToLocation(item.href.split('/')[1]);
                ref.current?.dismiss();
              }}>
              <Text className="italic">{item.title}</Text>
            </Button>
          ))}
        </ScrollView>
      </View>
    </TrueSheet>
  );
}