import { Text } from "@/components/ui/text";
import { fetch, useApiInfiniteQuery } from "@/lib/api";
import { paginatedResponse } from "@/lib/types/paginatedResponse";
import { Series } from "@/lib/types/series";
import { ScrollView, View } from "react-native";
import { SeriesCard } from "./series-card";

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
        <Text className="font-semibold text-base mb-3">
          Recently Updated Series
        </Text>
        <Text className="text-muted-foreground">Loading...</Text>
      </View>
    );
  }

  if (error || !data?.pages || data.pages.length === 0) {
    return null;
  }

  const allSeries = data.pages.flatMap((page) => page.content);

  if (allSeries.length === 0) {
    return null;
  }

  return (
    <View className="mb-6">
      <Text className="font-semibold text-base mb-3">
        Recently Updated Series
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingHorizontal: 2 }}
      >
        {allSeries.map((s) => (
          <SeriesCard
            key={s.id}
            id={s.id}
            title={s.metadata.title}
            bookCount={s.booksCount}
          />
        ))}
      </ScrollView>
    </View>
  );
}
