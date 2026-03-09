import Header from '@/components/ui/nav-header';
import { Stack } from 'expo-router';

export default function BookLayout() {
  return (
    <Stack>
      <Stack.Screen name="[id]" options={{ header: Header }} />
      <Stack.Screen name="[id]/read" options={{ title: 'Read', header: Header }} />
    </Stack>
  );
}
