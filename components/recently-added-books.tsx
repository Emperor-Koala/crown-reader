import { Text } from "@/components/ui/text";
import { fetch, useApiInfiniteQuery } from "@/lib/api";
import { Book } from "@/lib/types/book";
import { paginatedResponse } from "@/lib/types/paginatedResponse";
import { ScrollView, View } from "react-native";
import { BookCard } from "./book-card";
import { FlashList } from "@shopify/flash-list";
import { Spinner } from "./ui/spinner";

const PaginatedBookList = paginatedResponse(Book);

export function RecentlyAddedBooks() {
  const { data, isLoading, error } = useApiInfiniteQuery({
    queryKey: ["books", "latest"],
    queryFn: async ({ pageParam }) => {
      const response = await fetch(
        `/api/v1/books/list?page=${pageParam}&sort=createdDate,desc`,
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      );
      if (!response.ok) {
        throw new Error("Failed to fetch books");
      }
      const json = await response.json();
      return PaginatedBookList.parse(json);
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
          Recently Added Books
        </Text>
        <Spinner className="mx-4" size={24} />
      </View>
    );
  }

  if (error || !data?.pages) {
    return null;
  }

  const allBooks = data.pages.flatMap((page) => page.content);

  if (allBooks.length === 0) {
    return null;
  }

  return (
    <View className="mb-6">
      <Text className="font-semibold text-base mb-3 px-4">Recently Added Books</Text>
      <FlashList 
        horizontal
        data={allBooks}
        keyExtractor={(item) => `recently-added-book-${item.id}`}
        renderItem={({item}) => (<BookCard book={item} className="mx-1" />)}
        contentContainerClassName="px-4"
      />
    </View>
  );
}
