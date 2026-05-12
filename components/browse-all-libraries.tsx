import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { fetch, useApiQuery } from "@/lib/api";
import { Library } from "@/lib/types/library";
import { useRouter } from "expo-router";
import { View } from "react-native";
import { z } from "zod/v4";

export function BrowseAllLibraries() {
  const router = useRouter();
  const { data, isLoading, error } = useApiQuery({
    queryKey: ["libraries"],
    queryFn: async () => {
      const response = await fetch("/api/v1/libraries");
      if (!response.ok) {
        throw new Error("Failed to fetch libraries");
      }
      const json = await response.json();
      return z.array(Library).parse(json);
    },
  });

  if (isLoading) {
    return (
      <View className="mb-6">
        <Text className="font-semibold text-base mb-3">Browse All</Text>
        <Text className="text-muted-foreground">Loading...</Text>
      </View>
    );
  }

  if (error || !data?.length) {
    return null;
  }

  return (
    <View className="mb-6 px-4">
      <Text className="font-semibold text-base mb-3">Browse All</Text>
      <View className="gap-3">
        {data.map((library) => (
          <Button
            key={library.id}
            onPress={() => router.push(`/library/${library.id}`)}
            className="w-full"
          >
            <Text>{library.name}</Text>
          </Button>
        ))}
      </View>
    </View>
  );
}
