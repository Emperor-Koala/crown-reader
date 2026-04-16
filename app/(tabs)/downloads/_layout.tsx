import ServerSelectorButton from "@/components/serverSelectorButton";
import Header from "@/components/ui/nav-header";
import { Stack } from "expo-router";

export default function DownloadsLayout() {
    return (
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: 'Downloads',
            header: Header,
            headerRight: ServerSelectorButton,
          }}
        />
        <Stack.Screen name="[id]" options={{ header: Header }} />
      </Stack>
    );
}