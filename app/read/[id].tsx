import { Paths, File } from 'expo-file-system';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { ReadiumView } from 'react-native-readium';

export default function BookReadScreen() {
  const { id } = useLocalSearchParams<{ id: string; }>();
  /*
    Ideas for how to render the pages:
    1. Take advantage of scroll position and margins/padding. Use ScrollView:
      - When scroll type is continuous, add veritcal padding to scroll container.
      - when scroll type is discrete, disable scroll, add padding *around* scrollview, 
        detect left/right swipe and move scroll position by width of scrollview, axis horizontal.
      * To handle chapter breaks: The chapters would be held in an array of string[].
        Each string would be one paragraph in the book. Each array of strings
        would be one chapter. The swipe gestures would first check the current position
        in the current chapter array, then if it is at the edge, it would update the 
        current chapter to the next/previous array, then set the current chapter position
        accordingly.
      * When doing this, I should also attempt to construct the new epubcfi to the current
        top-of-page and save that somewhere to enable a "continue reading" function.
        I still need to look into it, but that may also enable me to implement syncronizing
        reading position with the Komga server (when online).
      * From what I can find, the best way to achieve the columns look in the way I want is
        still going to be using a WebView, where I can construct the HTML and pass it to the
        webview directly, then use a ref to trigger JS inside the webview to handle scrolling
        horizontally along column boundaries.
  */

  return (
    <View className="flex-1 items-center justify-center">
      <Stack.Screen options={{ headerShown: true, headerTitle: "" }} />
      <ReadiumView 
        file={{
          url: Paths.join(Paths.document, `${id}.epub`)
        }} 
        preferences={{}}
      />
    </View>
  );
}
