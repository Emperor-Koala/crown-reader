import { Text } from '@/components/ui/text';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

export default function LibraryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View className="flex-1 p-4">
      <Text className="text-lg font-semibold">Library</Text>
      <Text className="mt-2 text-muted-foreground">Library ID: {id}</Text>
    </View>
  );
}
