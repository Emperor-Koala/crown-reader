import ServerSelectorButton from "@/components/serverSelectorButton";
import Header from "@/components/ui/nav-header";
import { Stack } from "expo-router";

export default function BrowseLayout() {
    return (
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: 'Browse',
            header: Header,
            headerRight: ServerSelectorButton,
          }}
        />
        <Stack.Screen name="library/[id]" options={{ header: Header }} />
        <Stack.Screen name="series/[id]" options={{ header: Header }} />
        <Stack.Screen name="book/[id]" options={{ header: Header }} />
      </Stack>
    );
}

