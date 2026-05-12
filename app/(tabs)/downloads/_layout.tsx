import ServerSelectorButton from "@/components/serverSelectorButton";
import ThemeToggleButton from "@/components/theme-toggle";
import Header from "@/components/ui/nav-header";
import { Stack } from "expo-router";
import { View } from "react-native";

export default function DownloadsLayout() {
    return (
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: 'Downloads',
            header: Header,
            headerRight: () => (
              <View className="flex-row gap-x-2">
                <ThemeToggleButton />
                <ServerSelectorButton />
              </View>
            ),
          }}
        />
        <Stack.Screen name="[id]" options={{ header: Header }} />
      </Stack>
    );
}