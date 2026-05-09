import { Button } from '@/components/ui/button';
import '@/global.css';
import { queryClient } from '@/lib/queryClient';

import { NAV_THEME } from '@/lib/theme';
import { ThemeProvider } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { Platform, Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const { colorScheme } = useColorScheme();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={NAV_THEME[colorScheme ?? 'light']}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="read/[id]"
            options={{
              headerTransparent: true,
              title: '',
              headerStyle: { backgroundColor: NAV_THEME[colorScheme ?? 'light'].colors.card },
            }}
          />
          <Stack.Screen
            name="server-selector"
            options={{
              presentation: 'modal',
              title: 'Select Server',
              headerRight: CloseModalButton,
            }}
          />
          <Stack.Screen
            name="server-form"
            options={{
              presentation: 'modal',
              title: 'Server Configuration',
              headerRight: CloseModalButton,
            }}
          />
        </Stack>
        <PortalHost />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function CloseModalButton() {
  const router = useRouter();

  if (Platform.OS !== 'ios') return null;

  return (
    <Button variant="ghost" onPress={() => router.back()}>
      <Text>Close</Text>
    </Button>
  );
}