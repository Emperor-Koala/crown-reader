import { Text } from '@/components/ui/text';
import { ScrollView, View } from 'react-native';

export default function BrowseScreen() {
  return (
    <View className="flex-1">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 16,
        }}>
        <View className="mb-5">
          <Text>Browse</Text>
          <Text className="mt-2">
            Welcome to the Browse section. Here you can explore available content.
          </Text>
        </View>

        <View className="gap-3">
          <View className="bg- rounded-lg p-4">
            <Text>Book 1</Text>
            <Text className="mt-1">Placeholder content</Text>
          </View>

          <View className="rounded-lg p-4">
            <Text>Book 2</Text>
            <Text className="mt-1">Placeholder content</Text>
          </View>

          <View className="rounded-lg p-4">
            <Text>Book 3</Text>
            <Text className="mt-1">Placeholder content</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
