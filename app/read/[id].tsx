import { Paths } from 'expo-file-system';
import { Stack, useLocalSearchParams } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Locator, ReadiumView } from 'react-native-readium';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function BookReadScreen() {
  const { id } = useLocalSearchParams<{ id: string; }>();

  const { top } = useSafeAreaInsets();
  const [showHeader, setShowHeader] = useState(true);

  const tapGesture = Gesture.Tap()
    .onStart(() => {
      setTimeout(() => setStatusBarStyle(!showHeader ? "auto" : "dark"), 50);
      setShowHeader((prev) => !prev);
    })
    .maxDistance(10)
    .runOnJS(true);

  const onLocationChange = useCallback((location: Locator) => {
    // TODO store locator in persistent local storage, load locator on component mount. 
    // Use to show reading progression in-app. Potentially sync reading progression with Komga?
  }, []);

  return (
    <GestureDetector gesture={Gesture.Exclusive(tapGesture)}>
      <SafeAreaView
        edges={['bottom']}
        className="bg-white"
        style={{ paddingTop: top }}
      >
        <Stack.Screen options={{
          headerShown: showHeader,
          headerTransparent: true,
          title: "",
          headerStyle: { backgroundColor: "#000000" },
        }} />
        <ReadiumView
          key={id}
          file={{ url: Paths.join(Paths.document, `${id}.epub`) }}
          onLocationChange={onLocationChange}
          preferences={{}}
        />
      </SafeAreaView>
    </GestureDetector>
  );
}
