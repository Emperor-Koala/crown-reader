import { Text } from "@/components/ui/text";
import { fetch, useApiInfiniteQuery } from "@/lib/api";
import { paginatedResponse } from "@/lib/types/paginatedResponse";
import { Series } from "@/lib/types/series";
import { ScrollView, View } from "react-native";
import { SeriesCard } from "./series-card";
import { FlashList } from "@shopify/flash-list";

const PaginatedSeriesList = paginatedResponse(Series);

export function RecentlyUpdatedSeries() {
  const { data, isLoading, error } = useApiInfiniteQuery({
    queryKey: ["series", "updated"],
    queryFn: async ({ pageParam }) => {
      const response = await fetch(
        `/api/v1/series/updated?page=${pageParam}&oneshot=false`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch series");
      }
      const json = await response.json();
      return PaginatedSeriesList.parse(json);
    },
    getNextPageParam: (lastPage) => {
      return lastPage.last ? undefined : lastPage.number + 1;
    },
    initialPageParam: 0,
  });

  if (isLoading) {
    return (
      <View className="mb-6">
        <Text className="font-semibold text-base mb-3 px-4">
          Recently Updated Series
        </Text>
        {/* <Text className="text-muted-foreground">Loading...</Text> */}
      </View>
    );
  }

  if (error || !data?.pages) {
    return null;
  }

  const allSeries = data.pages.flatMap((page) => page.content);

  if (allSeries.length === 0) {
    return null;
  }

  return (
    <View className="mb-6">
      <Text className="mb-3 text-base font-semibold px-4">Recently Updated Series</Text>
      <FlashList
        horizontal
        data={allSeries}
        keyExtractor={(item) => `recently-updated-series-${item.id}`}
        renderItem={({ item }) => <SeriesCard series={item} className="mx-1" />}
        contentContainerClassName="px-4"
      />
    </View>
  );
}
