import { Text } from "@/components/ui/text";
import { useFocusEffect, useNavigation } from "expo-router";
import { ScrollView, View } from 'react-native';

export default function DownloadsScreen() {
  const navigation = useNavigation("/");
  useFocusEffect(() => {
    navigation.setOptions({ headerTitle: "Downloads" });
  });

  return (
    <View className="flex-1">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 16,
        }}>
        <View className="mb-5">
          <Text>Downloads</Text>
          <Text className="mt-2">
            Here you can view and manage all your downloaded content.
          </Text>
        </View>

        <View className="gap-3">
          <View className="rounded-lg bg-secondary p-4 dark:bg-secondary">
            <Text>Downloaded Book 1</Text>
            <Text className="mt-1">100% complete</Text>
          </View>

          <View className="rounded-lg bg-secondary p-4 dark:bg-secondary">
            <Text>Downloaded Book 2</Text>
            <Text className="mt-1">100% complete</Text>
          </View>

          <View className="rounded-lg bg-secondary p-4 dark:bg-secondary">
            <Text>Downloaded Book 3</Text>
            <Text className="mt-1">100% complete</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
