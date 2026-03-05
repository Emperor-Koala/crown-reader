import { Text } from '@/components/ui/text';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

export default function LibraryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View className="flex-1 p-4">
      <Stack.Screen options={{ title: id }} />
      <Text className="text-lg font-semibold">Library</Text>
      <Text className="mt-2 text-muted-foreground">Library ID: {id}</Text>
    </View>
  );
}
